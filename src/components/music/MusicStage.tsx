"use client";

import { useCallback, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useOnScreen } from "@/lib/hooks";
import { preloadClip } from "@/lib/sound";
import { setAtTurntable } from "@/lib/soundControls";

/** How close the record has to get before its audio starts downloading. */
const PRELOAD_MARGIN = "300% 0px";

/**
 * Holds the record on screen for a while: the section pins, scrolling scratches the
 * vinyl round, and the track name stretches out. Nobody scrolls past it by accident.
 * The track plays for as long as any part of the sheet is on screen.
 */
export function MusicStage({ children }: { children: ReactNode }) {
  // The sound is keyed to the sheet around `root`, not the pinned `stage`: ScrollTrigger un-pins
  // an element while measuring a trigger on it, which would leave the pin's scroll length out.
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  // Fetch the record while the camera is still travelling to the turntable.
  useOnScreen(
    root,
    useCallback((near: boolean) => {
      if (near) preloadClip("record");
    }, []),
    PRELOAD_MARGIN,
  );

  useGSAP(
    () => {
      const scratch = stage.current?.querySelector<HTMLElement>("[data-scratch]");
      const track = stage.current?.querySelector<HTMLElement>("[data-track]");
      const mm = gsap.matchMedia();
      const pin = (start: string): void => {
        // One reusable tween for the scratch, instead of a new one on every scroll event.
        const turn = scratch ? gsap.quickTo(scratch, "rotation", { duration: 0.5, ease: "power3.out" }) : null;
        ScrollTrigger.create({
          trigger: stage.current,
          start,
          end: "+=130%",
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            turn?.(self.progress * 900);
            track?.style.setProperty("--wdth", String(62 + self.progress * 43));
          },
        });
      };
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => pin("center center"));
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => pin("top 9%"));

      // From the sheet's top edge peeking in at the bottom of the screen until its bottom edge
      // leaves the top. Created after the pin (and refreshed last) so it includes the pin's length.
      ScrollTrigger.create({
        trigger: root.current?.closest("section") ?? root.current,
        start: "top bottom",
        end: "bottom top",
        refreshPriority: -1,
        onToggle: (self) => setAtTurntable(self.isActive),
      });

      return () => {
        mm.revert();
        setAtTurntable(false);
      };
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <div ref={stage} className="grid items-center gap-14 md:grid-cols-2">
        {children}
      </div>
    </div>
  );
}
