"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

/**
 * Keeps a canvas's clock running on from where it paused. R3F sets it back to zero every time a
 * paused canvas starts again, which leaves anything timed from an earlier moment (mini-me's spin
 * into a new outfit, a ball in the air) waiting on a start that's now in the future.
 * Goes in every canvas that pauses. Priority -2: before anything reads the time.
 */
export function SteadyClock(): null {
  const time = useRef(0);
  useFrame((state, delta) => {
    time.current += delta;
    state.clock.elapsedTime = time.current;
  }, -2);
  return null;
}
