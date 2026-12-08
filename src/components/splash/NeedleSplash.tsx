"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { warmUp } from "@/lib/sound";
import { playFromHere } from "@/lib/soundControls";
import { useExperience } from "@/lib/store";
import { ARM_PLACE, RecordFace, ToneArm } from "@/components/music/Record";
import { site } from "@/content/site";
import { PLAY, REST } from "./arm";
import { closeOntoRecord, landRecord } from "./handover";
import { useNeedle } from "./useNeedle";
import { useSplash, type SplashPhase } from "./useSplash";

/** Seconds for the record to get up to speed. */
const SPIN_UP = 1.5;
/** How long the music plays before the record leaves for the room, and the trip there. */
const LISTEN = 1.1;
const FLIGHT = { duration: 1.3, ease: "power3.inOut" } as const;
/** The speeds the readout rolls through; 33⅓ is where it stops. */
const SPEEDS = ["0", "5", "11", "16", "21", "26", "31", "33⅓"];

function Words({ phase }: { phase: SplashPhase }) {
  const [first, second] = phase === "loading" ? ["Warming", "up"] : ["Drop the", "needle"];
  return (
    <div data-words className="absolute inset-x-[4vw] bottom-[7svh] text-ink">
      <div aria-live="polite">
        <p key={first} className="type-display animate-[splash-rise_0.6s_var(--ease-out-expo)_both] text-[15vw] [--wdth:82] landscape:text-[min(9vw,17svh)]">
          {first}
          <br />
          {second}
        </p>
      </div>
      <p className="mt-6 h-[1.5em] overflow-hidden text-xl font-semibold leading-[1.5] md:text-2xl">
        <span className="block animate-[splash-rpm_1.5s_steps(7)_both] motion-reduce:[animation-duration:1ms]">
          {SPEEDS.map((speed) => (
            <span key={speed} aria-hidden={speed !== SPEEDS[SPEEDS.length - 1]} className="block">
              {speed} rpm
            </span>
          ))}
        </span>
      </p>
    </div>
  );
}

interface RecordSplashProps {
  /** The splash has left the screen and can be removed. */
  onGone: () => void;
}

/**
 * A record gets up to speed while the room loads. Put the needle on it (or click anywhere) and the
 * music starts; then the record lands on the turntable in the room and everything orange closes after it.
 */
function RecordSplash({ onGone }: RecordSplashProps) {
  const root = useRef<HTMLDivElement>(null);
  const { phase, enter, open } = useSplash(root, SPIN_UP);
  const sheet = useRef<HTMLDivElement>(null);
  const record = useRef<HTMLDivElement>(null);
  const { arm, pivot, handle } = useNeedle(phase === "ready", enter);

  useEffect(() => warmUp("loop"), []);

  useGSAP(
    () => {
      if (phase !== "entering" || !sheet.current || !record.current) return;
      const tl = gsap.timeline({ onComplete: onGone });
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        tl.set(arm.current, { rotate: PLAY }).call(playFromHere).call(open).to(root.current, { autoAlpha: 0, duration: 0.4 }, "+=0.5");
        return;
      }
      // Dropped by hand, the needle has less far to go.
      const reach = Math.abs(PLAY - Number(gsap.getProperty(arm.current, "rotate"))) / (PLAY - REST);
      tl.to(arm.current, { rotate: PLAY, duration: 0.2 + 0.35 * reach, ease: "power3.inOut", overwrite: true })
        .addLabel("drop")
        .call(playFromHere, [], "drop")
        .fromTo(arm.current, { scale: 1.03 }, { scale: 1, duration: 0.35, ease: "power3.out" }, "drop")
        .fromTo("[data-ring]", { scale: 1, opacity: 0.55 }, { scale: 1.7, opacity: 0, duration: 1.5, ease: "power2.out", stagger: 0.28 }, "drop")
        .addLabel("go", `drop+=${LISTEN}`)
        .to("[data-words], [data-arm]", { autoAlpha: 0, duration: 0.25 }, "go-=0.1")
        .call(open, [], "go")
        .add(closeOntoRecord(sheet.current, record.current, FLIGHT), "go")
        .add(landRecord(record.current, FLIGHT), "go")
        .to([sheet.current, record.current], { autoAlpha: 0, duration: 0.3, ease: "power1.inOut" }, `go+=${FLIGHT.duration}`);
    },
    { scope: root, dependencies: [phase], revertOnUpdate: false },
  );

  return (
    <div
      ref={root}
      onClick={enter}
      data-cursor="Needle"
      data-cursor-tip="none"
      className={`fixed inset-0 z-[80] overflow-hidden ${phase === "entering" ? "pointer-events-none" : ""}`}
    >
      <div ref={sheet} className="absolute inset-0 bg-lamp" />
      <p data-words className="absolute left-[4vw] top-7 text-sm font-semibold text-ink">
        {site.name}
      </p>
      <Words phase={phase} />
      {/* Centred with margins: a transform here would stop the record's own flight from being relative to the screen. */}
      <div className="absolute right-[17vw] top-[9svh] aspect-square w-[min(74vw,52svh)] landscape:inset-y-0 landscape:right-[12vw] landscape:my-auto landscape:h-fit landscape:w-[min(46vw,82svh)]">
        {[0, 1, 2].map((ring) => (
          <span key={ring} data-ring className="absolute inset-[4%] rounded-full border-2 border-ink opacity-0" />
        ))}
        <div ref={record} className="absolute inset-[4%] will-change-transform">
          <div className="absolute inset-0 animate-[splash-spin-up_1.5s_cubic-bezier(0.33,0,0.67,0.33)_both,splash-spin_1.8s_linear_1.5s_infinite] motion-reduce:animate-none">
            <RecordFace />
          </div>
        </div>
        <div data-arm className="pointer-events-none absolute inset-0">
          {/* starts at REST (see arm.ts) */}
          <div ref={arm} className={`${ARM_PLACE} [transform:rotate(-16deg)]`}>
            <ToneArm light />
            <span ref={pivot} className="absolute left-1/2 top-[8%]" />
            <button type="button" aria-label="Drop the needle" {...handle} className="pointer-events-auto absolute -inset-x-[60%] -bottom-[10%] top-[30%] touch-none">
              <span
                className={`absolute bottom-[4%] left-[56%] -z-10 aspect-square w-[64%] -translate-x-1/2 rounded-full bg-paper/80 transition-opacity duration-500 ${phase === "ready" ? "opacity-100 motion-safe:animate-[splash-glow_1.4s_ease-in-out_infinite]" : "opacity-0"}`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Only the first visit gets the splash; coming back from a project page goes straight in. */
export function NeedleSplash() {
  const [gone, setGone] = useState(() => useExperience.getState().ready);
  const leave = useCallback(() => setGone(true), []);
  return gone ? null : <RecordSplash onGone={leave} />;
}
