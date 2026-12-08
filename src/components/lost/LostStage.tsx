"use client";

import { Component, useCallback, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { Sprite } from "@/components/minime/Sprite";
import { usePrefersReducedMotion } from "@/lib/hooks";

// The root not-found page ships with every route, so the 3D scene only downloads once it's shown.
const LostScene = dynamic(() => import("./LostScene"), { ssr: false });

/** Without WebGL the still picture simply stays. */
class StillBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * A giant 404 in the dark, and mini-me searching it with a headlamp. The digits light up where
 * the lamp points (--beam). A still of him shrugging stands in until the 3D one is ready, and
 * for anyone who prefers less motion.
 */
export function LostStage() {
  const root = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const onBeam = useCallback((share: number) => {
    root.current?.style.setProperty("--beam", `${(share * 100).toFixed(2)}%`);
  }, []);
  const onReady = useCallback(() => setLive(true), []);
  const moving = live && !reducedMotion;

  return (
    <div
      ref={root}
      data-cursor="NotFound"
      data-cursor-title="404"
      data-cursor-path="/404"
      className="relative -mx-[4vw] [--beam:50%]"
    >
      {/* As tall as the space under the buttons allows, so it all fits on a laptop without scrolling. */}
      <p
        aria-hidden
        className="type-display w-full select-none bg-[radial-gradient(circle_max(24vw,14rem)_at_var(--beam)_46%,#ffd9a8_0%,var(--color-lamp)_22%,#7a4420_52%,var(--color-dusk)_100%)] bg-clip-text text-center text-[72vw] leading-[0.75] text-transparent [--wdth:62] md:text-[clamp(16rem,calc((100svh-24rem)*1.32),38vw)] md:[--wdth:125]"
      >
        404
      </p>
      {/* Taller than the digits: his head clears the top of them. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[150%] md:h-[122%]">
        <div className={`absolute inset-0 flex items-end justify-center transition-opacity duration-300 ${moving ? "opacity-0" : ""}`}>
          <Sprite name="lost" priority sizes="(min-width: 768px) 420px, 60vw" className="!h-[93%] !w-auto" />
        </div>
        {!reducedMotion && (
          <div className={`absolute inset-0 transition-opacity duration-300 ${live ? "" : "opacity-0"}`}>
            <StillBoundary>
              <LostScene onBeam={onBeam} onReady={onReady} />
            </StillBoundary>
          </div>
        )}
      </div>
    </div>
  );
}
