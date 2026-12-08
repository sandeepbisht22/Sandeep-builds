"use client";

import { useCallback, useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useOnScreen } from "@/lib/hooks";
import { getAnalyser } from "@/lib/sound";
import { toggleRecord, useSoundButton } from "@/lib/soundControls";
import { useExperience } from "@/lib/store";
import { ARM_PLACE, RecordFace, ToneArm } from "./Record";

/** A big record that spins slowly, then properly while the track plays; the arm drops onto it. */
export function Vinyl() {
  const disc = useRef<HTMLDivElement>(null);
  const arm = useRef<HTMLDivElement>(null);
  const spin = useRef<gsap.core.Tween | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const on = useExperience((state) => state.playing === "record");

  useEffect(() => {
    const tween = gsap.to(disc.current, { rotate: 360, duration: 1.8, ease: "none", repeat: -1, paused: true });
    tween.timeScale(0.15);
    spin.current = tween;
    return () => {
      tween.kill();
      spin.current = null;
    };
  }, []);

  // The record only spins while it's on screen.
  useOnScreen(
    root,
    useCallback((visible: boolean) => {
      spin.current?.paused(!visible);
    }, []),
  );

  // The record speeds up and the arm drops while the track plays.
  useEffect(() => {
    if (spin.current) gsap.to(spin.current, { timeScale: on ? 1 : 0.15, duration: 1.2, ease: "power2.inOut" });
    gsap.to(arm.current, { rotate: on ? 24 : 0, duration: 0.9, ease: "power3.inOut" });
  }, [on]);

  return (
    <div ref={root} className="relative mx-auto aspect-square w-full max-w-[520px]">
      {/* the outer layer turns with the scroll (scratching); the record itself keeps spinning inside it */}
      <div data-scratch className="absolute inset-[4%]">
        <div ref={disc} className="absolute inset-0">
          <RecordFace />
        </div>
      </div>
      <div ref={arm} className={ARM_PLACE}>
        <ToneArm />
      </div>
    </div>
  );
}

const BARS = 28;

/** Frequency bars: real ones from whatever's playing, a slow idle wave in silence. Paused off screen. */
export function Visualizer() {
  const bars = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = bars.current;
    if (!el) return;
    let frame = 0;
    let data: Uint8Array<ArrayBuffer> | null = null;
    const draw = (time: number): void => {
      const analyser = getAnalyser();
      if (analyser) {
        data ??= new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
      }
      const levels = analyser ? data : null;
      for (let i = 0; i < el.children.length; i++) {
        const level = levels ? levels[Math.floor((i / BARS) * levels.length * 0.75)] / 255 : 0.12 + Math.sin(time / 500 + i * 0.5) * 0.08;
        (el.children[i] as HTMLElement).style.transform = `scaleY(${Math.max(0.06, level)})`;
      }
      frame = requestAnimationFrame(draw);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={bars} aria-hidden className="flex h-24 items-end gap-[3px]">
      {Array.from({ length: BARS }, (_, i) => (
        <span key={i} className="h-full flex-1 origin-bottom rounded-full bg-ink will-change-transform" />
      ))}
    </div>
  );
}

interface RecordButtonProps {
  track: string;
}

/** Plays or pauses the record, whatever the Sound setting says. */
export function RecordButton({ track }: RecordButtonProps) {
  const on = useExperience((state) => state.playing === "record");
  const press = useSoundButton(toggleRecord);
  return (
    <button
      type="button"
      {...press}
      aria-pressed={on}
      className="rounded-full bg-ink px-7 py-4 text-base font-bold text-paper shadow-[0_0_0_4px_var(--color-paper)] transition-transform hover:scale-105"
    >
      {on ? `Pause ${track}` : `Play ${track}`}
    </button>
  );
}

/** Says why the record is quiet when the browser is holding the sound back, which only a click can fix. */
export function RecordNote() {
  const held = useExperience((state) => state.held);
  return (
    <p aria-live="polite" className="mt-6 min-h-[2lh] max-w-sm text-sm text-ink/65">
      {held ? "Your browser keeps sound off until you click. Click anywhere and it starts." : "A cut of the track plays while this sheet is on screen."}
    </p>
  );
}
