"use client";

import { useRef, type KeyboardEvent } from "react";
import { recordToggled, soundToggled, turntableMoved, type Clip, type SoundPref } from "./soundState";
import { useExperience } from "./store";

const KEY = "sb-sound";

/** Remembers the visitor's Sound choice for their next visit. */
function rememberPref(pref: SoundPref): void {
  try {
    window.localStorage.setItem(KEY, pref);
  } catch {
    // Storage unavailable (private mode): the toggle still works for this visit.
  }
}

/** The Sound choice from a previous visit, if any. */
export function recalledPref(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** The top-bar Sound toggle. `heard` is what was audible when the press began. */
export function toggleSound(heard: Clip | null): void {
  const { sound, setSound } = useExperience.getState();
  const next = soundToggled(sound, heard);
  setSound(next);
  rememberPref(next.pref);
}

/** Turns Sound on for this visit only. For when the visitor started the music some other way than the toggle. */
export function playFromHere(): void {
  const { sound, setSound } = useExperience.getState();
  setSound({ ...sound, pref: "on", paused: false });
}

/** The record's own play/pause button. `heard` is what was audible when the press began. */
export function toggleRecord(heard: Clip | null): void {
  const { sound, setSound } = useExperience.getState();
  setSound(recordToggled(sound, heard));
}

/** The "On repeat" sheet opening or closing. */
export function setAtTurntable(atTurntable: boolean): void {
  const { sound, setSound } = useExperience.getState();
  if (sound.atTurntable !== atTurntable) setSound(turntableMoved(sound, atTurntable));
}

interface SoundButtonProps {
  onPointerDown: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
  onClick: () => void;
}

/**
 * Handlers for a button that starts or stops sound. A visitor's first press is also what lets
 * the browser play audio, so a waiting clip starts on the way down, before the click arrives.
 * Going by what was audible when the press began stops that click from pausing it again.
 */
export function useSoundButton(toggle: (heard: Clip | null) => void): SoundButtonProps {
  const heard = useRef<Clip | null | undefined>(undefined);
  const listen = (): void => {
    heard.current = useExperience.getState().playing;
  };
  return {
    onPointerDown: listen,
    onKeyDown: (event) => {
      if (!event.repeat) listen();
    },
    onClick: () => {
      // Screen readers can click without a press first: then what's audible now is the answer.
      const before = heard.current === undefined ? useExperience.getState().playing : heard.current;
      heard.current = undefined;
      toggle(before);
    },
  };
}
