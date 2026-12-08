"use client";

import type { Clip } from "./soundState";

/**
 * Everything the page plays goes through one Web Audio graph, so the turntable's visualizer
 * reads whatever is actually playing: the two recorded clips of Do Guna (see soundState) and a
 * few synthesised one-shot effects for the games.
 *
 * Browsers only start audio once the visitor has clicked, tapped or pressed a key. A clip
 * asked for before that waits, and starts on their first gesture.
 */

const CLIP_URLS: Record<Clip, string> = {
  loop: "/audio/do-guna-loop.mp3",
  record: "/audio/do-guna.mp3",
};
/** The loop sits under the browsing; the record is the main event. */
const VOLUME: Record<Clip, number> = { loop: 0.5, record: 0.9 };
/** Time constants for setTargetAtTime, in seconds (a fade is ~99% done after five of them). */
const FADE_IN = 0.25;
const FADE_OUT = 0.18;
/** Suspend the audio hardware once nothing has played for this long. */
const IDLE_MS = 4000;
/** Events that count as a user gesture for the browser's autoplay rules. */
const GESTURES = ["pointerdown", "pointerup", "keydown", "touchend"] as const;

export type Sfx = "tick" | "kick" | "cheer" | "bat" | "stumps";

/** Told what's audible, and whether a clip is being held back until the visitor clicks, taps or presses a key. */
type PlayingListener = (clip: Clip | null, held: boolean) => void;

interface Graph {
  ctx: AudioContext;
  master: GainNode;
  analyser: AnalyserNode;
  noise: AudioBuffer;
}

interface Voice {
  clip: Clip;
  source: AudioBufferSourceNode;
  gain: GainNode;
}

let graph: Graph | null = null;
let voice: Voice | null = null;
let wanted: Clip | null = null;
let reported: Clip | null = null;
let reportedHeld = false;
let listener: PlayingListener | null = null;
let gesturesArmed = false;
let idleTimer: number | null = null;
const downloads = new Map<Clip, Promise<ArrayBuffer | null>>();
const buffers = new Map<Clip, Promise<AudioBuffer | null>>();

function noiseBuffer(ctx: AudioContext): AudioBuffer {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function build(): Graph {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 128;
  analyser.smoothingTimeConstant = 0.75;
  // Mastered tracks are loud; give the bars headroom so they move instead of pinning at the top.
  analyser.maxDecibels = -18;
  master.connect(analyser);
  analyser.connect(ctx.destination);
  ctx.addEventListener("statechange", () => {
    if (ctx.state === "running") disarmGestures();
    void reconcile();
  });
  return { ctx, master, analyser, noise: noiseBuffer(ctx) };
}

function ensureGraph(): Graph {
  graph ??= build();
  return graph;
}

// The context has to be resumed inside the gesture handler itself for the browser to allow it.
function onGesture(): void {
  void ensureGraph().ctx.resume();
}

function armGestures(): void {
  if (gesturesArmed) return;
  gesturesArmed = true;
  GESTURES.forEach((type) => window.addEventListener(type, onGesture, { capture: true, passive: true }));
}

function disarmGestures(): void {
  if (!gesturesArmed) return;
  gesturesArmed = false;
  GESTURES.forEach((type) => window.removeEventListener(type, onGesture, { capture: true }));
}

async function download(clip: Clip): Promise<ArrayBuffer | null> {
  try {
    const response = await fetch(CLIP_URLS[clip]);
    if (!response.ok) throw new Error(`${CLIP_URLS[clip]} answered ${response.status}`);
    return await response.arrayBuffer();
  } catch {
    downloads.delete(clip); // let the next attempt try again
    return null;
  }
}

function bytesFor(clip: Clip): Promise<ArrayBuffer | null> {
  let pending = downloads.get(clip);
  if (!pending) {
    pending = download(clip);
    downloads.set(clip, pending);
  }
  return pending;
}

/** Starts downloading a clip ahead of time so it's ready when it's needed. Safe to call repeatedly. */
export function preloadClip(clip: Clip): void {
  if (!buffers.has(clip)) void bytesFor(clip);
}

/**
 * Gets a clip ready to start the instant it's asked for. Opening the audio output for the first
 * time holds the page up for a moment, so do this while nothing is being touched.
 */
export function warmUp(clip: Clip): void {
  void bufferFor(ensureGraph(), clip);
}

async function decode(g: Graph, clip: Clip): Promise<AudioBuffer | null> {
  const data = await bytesFor(clip);
  downloads.delete(clip); // decoding takes ownership of the bytes; they can't be decoded twice
  try {
    if (!data) throw new Error(`${CLIP_URLS[clip]} didn't download`);
    return await g.ctx.decodeAudioData(data);
  } catch {
    buffers.delete(clip); // a later play starts over with a fresh download
    return null;
  }
}

function bufferFor(g: Graph, clip: Clip): Promise<AudioBuffer | null> {
  let pending = buffers.get(clip);
  if (!pending) {
    pending = decode(g, clip);
    buffers.set(clip, pending);
  }
  return pending;
}

function startVoice(g: Graph, clip: Clip, buffer: AudioBuffer): Voice {
  const gain = g.ctx.createGain();
  gain.gain.value = 0;
  gain.connect(g.master);
  const source = g.ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(gain);
  source.addEventListener("ended", () => gain.disconnect(), { once: true });
  source.start();
  gain.gain.setTargetAtTime(VOLUME[clip], g.ctx.currentTime, FADE_IN);
  return { clip, source, gain };
}

function fadeOut(g: Graph, { source, gain }: Voice): void {
  const now = g.ctx.currentTime;
  gain.gain.setTargetAtTime(0, now, FADE_OUT);
  source.stop(now + FADE_OUT * 6);
}

function clearIdle(): void {
  if (idleTimer === null) return;
  window.clearTimeout(idleTimer);
  idleTimer = null;
}

// Let the audio hardware sleep when nothing has played for a while.
function scheduleIdle(g: Graph): void {
  clearIdle();
  idleTimer = window.setTimeout(() => {
    idleTimer = null;
    if (wanted === null && voice === null) void g.ctx.suspend();
  }, IDLE_MS);
}

function report(): void {
  const running = graph?.ctx.state === "running";
  const now = voice && running ? voice.clip : null;
  const held = wanted !== null && !running;
  if (now === reported && held === reportedHeld) return;
  reported = now;
  reportedHeld = held;
  listener?.(now, held);
}

/** Brings what's playing in line with `wanted`. Runs again whenever `wanted` or the context's state changes. */
async function reconcile(): Promise<void> {
  const clip = wanted;
  if (graph && voice && voice.clip !== clip) {
    fadeOut(graph, voice);
    voice = null;
  }
  if (clip === null) {
    if (graph) scheduleIdle(graph);
    report();
    return;
  }
  clearIdle();
  if (voice) {
    report();
    return;
  }
  const g = ensureGraph();
  if (g.ctx.state !== "running") {
    // Ask anyway: some visitors' browsers allow this site to play without a gesture.
    armGestures();
    void g.ctx.resume();
    report();
    return;
  }
  const buffer = await bufferFor(g, clip);
  // Something else may have been asked for while the clip loaded.
  if (buffer && wanted === clip && voice === null && g.ctx.state === "running") voice = startVoice(g, clip, buffer);
  report();
}

/**
 * Starts the audio on the visitor's first click, tap or key, even with nothing to play yet.
 * Safari only lets a context that was first started inside a gesture resume later without
 * one, and the record has to be able to start by itself when its sheet opens.
 */
export function primeAudio(): void {
  if (graph?.ctx.state !== "running") armGestures();
}

/** Crossfades to `clip`, or fades to silence for null. Each clip loops until it's swapped out. */
export function playClip(clip: Clip | null): void {
  if (clip === wanted) return;
  wanted = clip;
  void reconcile();
}

/** Hears about every change in what's audible. Returns a function that stops listening. */
export function onPlayingChange(callback: PlayingListener): () => void {
  listener = callback;
  callback(reported, reportedHeld);
  return () => {
    if (listener === callback) listener = null;
  };
}

/** The live spectrum while a clip is playing (for the visualizer), otherwise null. */
export function getAnalyser(): AnalyserNode | null {
  return reported === null ? null : (graph?.analyser ?? null);
}

function envelope(ctx: AudioContext, target: AudioNode, at: number, peak: number, attack: number, release: number): GainNode {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + release);
  gain.connect(target);
  return gain;
}

function noise(g: Graph, at: number, duration: number, filter: BiquadFilterType, freq: number, peak: number): void {
  const source = g.ctx.createBufferSource();
  source.buffer = g.noise;
  const biquad = g.ctx.createBiquadFilter();
  biquad.type = filter;
  biquad.frequency.value = freq;
  source.connect(biquad);
  biquad.connect(envelope(g.ctx, g.master, at, peak, 0.003, duration));
  source.start(at, Math.random());
  source.stop(at + duration + 0.05);
}

function tone(g: Graph, at: number, type: OscillatorType, from: number, to: number, peak: number, attack: number, release: number): void {
  const osc = g.ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, at + attack + release * 0.6);
  osc.connect(envelope(g.ctx, g.master, at, peak, attack, release));
  osc.start(at);
  osc.stop(at + attack + release + 0.05);
}

/** One-shot effects for the games; silent unless a clip is playing. */
export function playSfx(name: Sfx): void {
  if (!graph || reported === null) return;
  const g = graph;
  const at = g.ctx.currentTime + 0.01;
  if (name === "tick") tone(g, at, "sine", 1800, 1800, 0.05, 0.002, 0.03);
  if (name === "kick") tone(g, at, "sine", 120, 60, 0.6, 0.003, 0.14);
  if (name === "bat") {
    noise(g, at, 0.05, "highpass", 2500, 0.4);
    tone(g, at, "triangle", 900, 700, 0.3, 0.002, 0.08);
  }
  if (name === "stumps") {
    tone(g, at, "square", 520, 380, 0.12, 0.002, 0.1);
    tone(g, at + 0.07, "square", 610, 420, 0.1, 0.002, 0.1);
  }
  if (name === "cheer") noise(g, at, 1.4, "bandpass", 1000, 0.35);
}
