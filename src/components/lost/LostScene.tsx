"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { easing } from "maath";
import type { Group } from "three";
import { MiniMe3D } from "@/components/minime/MiniMe3D";
import { createControl, type MiniMeControl } from "@/components/minime/rig";
import { CANVAS_RESIZE } from "@/components/room/canvasResize";
import { WALK_SPEED } from "@/components/room/pace";
import { INITIAL_WANDER, lead, search, type Wander } from "./wander";

/** Canvas height in world units; he's about 1.3 tall, feet just above the bottom edge. */
const VIEW_HEIGHT = 1.5;
const FLOOR = 0.03;
const FOV = 14;
const CAMERA_Z = VIEW_HEIGHT / 2 / Math.tan((FOV * Math.PI) / 360);
const EYE_LEVEL = VIEW_HEIGHT / 2 - FLOOR;
/** Keeps his arms on the page when he shrugs at either end. */
const EDGE = 0.45;
/** Three-quarter turn while walking, so his face stays visible. */
const WALK_TURN = 1.15;
/** How far ahead of him the headlamp lights, in world units. */
const BEAM_REACH = 0.4;
const ARRIVED = 0.02;

interface LostSceneProps {
  /** Reports where his headlamp points, from 0 (left edge) to 1 (right edge). */
  onBeam: (share: number) => void;
  onReady: () => void;
}

function Wanderer({ onBeam, onReady }: LostSceneProps) {
  const group = useRef<Group>(null);
  const control = useRef<MiniMeControl>(createControl("lost", 0));
  const wander = useRef<Wander>(INITIAL_WANDER);
  const beam = useRef({ x: 0 });
  const frames = useRef(0);

  // He goes to look wherever the pointer (or a tap) is.
  useEffect(() => {
    const onPointer = (event: PointerEvent): void => {
      wander.current = lead(wander.current, (event.clientX / window.innerWidth) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const half = state.viewport.width / 2;
    const reach = Math.max(0, half - EDGE);
    const goal = Math.min(reach, Math.max(-reach, wander.current.goal * half));
    const gap = goal - g.position.x;
    const arrived = Math.abs(gap) < ARRIVED;
    wander.current = search(wander.current, arrived, delta);

    const step = arrived ? 0 : Math.sign(gap) * Math.min(Math.abs(gap), WALK_SPEED * Math.min(delta, 0.05));
    g.position.x += step;
    const c = control.current;
    c.walking = !arrived;
    c.stride = Math.abs(step);
    c.facing = arrived ? 0 : Math.sign(gap) * WALK_TURN;
    c.shrugs = wander.current.shrugs;

    easing.damp(beam.current, "x", g.position.x + (arrived ? 0 : Math.sign(gap) * BEAM_REACH), 0.18, delta);
    onBeam(0.5 + beam.current.x / state.viewport.width);

    frames.current += 1;
    if (frames.current === 3) onReady();
  });

  return (
    <group ref={group}>
      <MiniMe3D controlRef={control} initialOutfit="lost" />
    </group>
  );
}

/** Mini-me, live, searching the 404 page with a headlamp. Transparent, so the giant digits show behind him. */
export default function LostScene(props: LostSceneProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      resize={CANVAS_RESIZE}
      gl={{ alpha: true }}
      camera={{ position: [0, EYE_LEVEL, CAMERA_Z], fov: FOV, near: 0.1, far: 30 }}
      onCreated={({ camera, gl }) => {
        camera.lookAt(0, EYE_LEVEL, 0);
        gl.setClearColor(0x000000, 0);
      }}
    >
      <hemisphereLight args={["#c9cff5", "#3a2a20", 1.5]} />
      <directionalLight position={[2, 4, 3]} intensity={2.2} />
      <directionalLight position={[-3, 2, -2]} intensity={1.6} color="#ff9c4a" />
      <Wanderer {...props} />
    </Canvas>
  );
}
