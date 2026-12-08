"use client";

import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { useExperience } from "@/lib/store";
import { lights, travel } from "@/lib/travel";
import { CameraRig } from "./CameraRig";
import { CANVAS_RESIZE } from "./canvasResize";
import { paceTravel } from "./pace";
import { QUALITY_TIERS, fpsBounds, stepDown } from "./quality";
import { RoomScene } from "./RoomScene";
import { SteadyClock } from "./SteadyClock";
import { useFontsReady } from "./usePainted";

/** Frames until everything new has been drawn at least once, so its shaders are compiled and its textures uploaded. */
const SETTLE_FRAMES = 3;

/**
 * Tells the splash the room has actually drawn. `onSettled` comes once it has also drawn with the
 * web fonts: they repaint every texture with lettering on it, the hidden outfits' included.
 */
function ReadySignal({ onSettled }: { onSettled: () => void }) {
  const fonts = useFontsReady();
  const frames = useRef({ all: 0, withFonts: 0 });
  useFrame(() => {
    const { all, withFonts } = frames.current;
    frames.current = { all: all + 1, withFonts: withFonts + (fonts ? 1 : 0) };
    if (frames.current.all === SETTLE_FRAMES) useExperience.getState().setSceneReady(true);
    if (fonts && frames.current.withFonts === SETTLE_FRAMES) onSettled();
  });
  return null;
}

/** Seconds over which the scroll's speed is averaged, so one jumpy frame doesn't change mini-me's pace. */
const DRIFT_SMOOTHING = 0.2;

/** Moves the room along behind the scroll. Priority -1: before the camera and mini-me read where it is. */
function Pacer({ reducedMotion }: { reducedMotion: boolean }) {
  const scroll = useRef({ to: travel.to, t: travel.t, drift: 0 });
  useFrame((_, delta) => {
    const { from, to, t } = travel;
    const last = scroll.current;
    const speed = to === last.to && delta > 0 ? (t - last.t) / delta : 0;
    const drift = last.drift + (speed - last.drift) * (1 - Math.exp(-delta / DRIFT_SMOOTHING));
    scroll.current = { to, t, drift };
    travel.shown = reducedMotion ? t : paceTravel({ from, to, shown: travel.shown, goal: t, drift, delta });
  }, -1);
  return null;
}

/** "Lights on": ambient, lamp, screens, fairy lights, then the neon flickers awake. */
function LightsDirector({ reducedMotion }: { reducedMotion: boolean }) {
  const ready = useExperience((state) => state.ready);
  useEffect(() => {
    if (!ready) return;
    if (reducedMotion) {
      Object.assign(lights, { ambient: 1, lamp: 1, screens: 1, fairy: 1, neon: 1 });
      return;
    }
    const tl = gsap.timeline({ delay: 0.2 });
    tl.to(lights, { ambient: 1, duration: 1.8, ease: "power2.out" }, 0)
      .to(lights, { keyframes: { lamp: [0, 0.7, 0.15, 1] }, duration: 0.45, ease: "none" }, 0.3)
      .to(lights, { screens: 1, duration: 0.7, ease: "power2.out" }, 0.7)
      .to(lights, { fairy: 1, duration: 1, ease: "power1.inOut" }, 1.0)
      .to(lights, { keyframes: { neon: [0, 1, 0.1, 0.9, 0.3, 1] }, duration: 0.8, ease: "none" }, 1.3);
    return () => {
      tl.kill();
    };
  }, [ready, reducedMotion]);
  return null;
}

interface BoundaryState {
  failed: boolean;
}

/** If WebGL isn't available the page still works — the room just stays empty. */
class RoomBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  componentDidCatch(): void {
    useExperience.getState().setSceneReady(true);
  }

  render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

export default function RoomCanvas() {
  const visible = useExperience((state) => state.roomVisible);
  const sceneReady = useExperience((state) => state.sceneReady);
  const ready = useExperience((state) => state.ready);
  const reducedMotion = usePrefersReducedMotion();
  const [tier, setTier] = useState(0);
  const [settled, setSettled] = useState(false);
  const quality = QUALITY_TIERS[tier];
  // Behind the splash, draw until there's nothing left to prepare, then rest. (`sceneReady` can't say
  // when: it's also set when the splash gives up waiting.) After that, draw while the room is on screen.
  const running = ready ? visible || !sceneReady : !settled;

  return (
    <RoomBoundary>
      <Canvas
        shadows="percentage"
        resize={CANVAS_RESIZE}
        dpr={[1, quality.dpr]}
        gl={{ alpha: true, antialias: false, powerPreference: "high-performance", stencil: false }}
        camera={{ fov: 28, near: 0.1, far: 60, position: [12, 9, 12] }}
        frameloop={running ? "always" : "never"}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <Suspense fallback={null}>
          <RoomScene multisampling={quality.msaa} />
          <ReadySignal onSettled={() => setSettled(true)} />
        </Suspense>
        {/* Judged only once the splash is gone, so loading work never counts against the GPU. Steps down only. */}
        {ready && <PerformanceMonitor bounds={fpsBounds} onDecline={() => setTier(stepDown)} />}
        <SteadyClock />
        <Pacer reducedMotion={reducedMotion} />
        <CameraRig reducedMotion={reducedMotion} />
        <LightsDirector reducedMotion={reducedMotion} />
      </Canvas>
    </RoomBoundary>
  );
}
