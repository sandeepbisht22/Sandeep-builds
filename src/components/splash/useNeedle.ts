"use client";

import { useRef, type MouseEvent, type PointerEvent, type RefObject } from "react";
import { gsap } from "@/lib/gsap";
import { DROP_FROM, REST, armAngle } from "./arm";

/** Pixels of movement that make it a drag and not a click. */
const DRAG_FROM = 5;

interface Drag {
  pivot: readonly [number, number];
  from: readonly [number, number];
}

interface Needle {
  arm: RefObject<HTMLDivElement | null>;
  /** The point the arm swings around. */
  pivot: RefObject<HTMLSpanElement | null>;
  /** For the button that covers the needle's end of the arm. */
  handle: {
    onPointerDown: (event: PointerEvent) => void;
    onPointerMove: (event: PointerEvent) => void;
    onPointerUp: () => void;
    onPointerCancel: () => void;
    onClick: (event: MouseEvent) => void;
  };
}

/** Lets the visitor swing the arm by hand. Let go over the record and it drops; anywhere else it goes back to its rest. */
export function useNeedle(enabled: boolean, onDrop: () => void): Needle {
  const arm = useRef<HTMLDivElement>(null);
  const pivot = useRef<HTMLSpanElement>(null);
  const drag = useRef<Drag | null>(null);
  const dragged = useRef(false);

  const park = (): void => {
    drag.current = null;
    gsap.to(arm.current, { rotate: REST, duration: 0.6, ease: "power3.out", overwrite: true });
  };

  return {
    arm,
    pivot,
    handle: {
      onPointerDown: (event) => {
        dragged.current = false;
        if (!enabled || !pivot.current) return;
        const { left, top } = pivot.current.getBoundingClientRect();
        drag.current = { pivot: [left, top], from: [event.clientX, event.clientY] };
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      onPointerMove: (event) => {
        const held = drag.current;
        if (!held || !enabled) return;
        if (!dragged.current && Math.hypot(event.clientX - held.from[0], event.clientY - held.from[1]) < DRAG_FROM) return;
        dragged.current = true;
        gsap.set(arm.current, { rotate: armAngle(held.pivot, held.from, [event.clientX, event.clientY]), overwrite: true });
      },
      onPointerUp: () => {
        if (!drag.current) return;
        if (!enabled) {
          // They pressed Enter mid-drag: the needle is already dropping by itself.
          drag.current = null;
          return;
        }
        if (!dragged.current || Number(gsap.getProperty(arm.current, "rotate")) <= DROP_FROM) {
          park();
          return;
        }
        drag.current = null;
        onDrop();
      },
      onPointerCancel: () => {
        dragged.current = false;
        if (drag.current && enabled) park();
        drag.current = null;
      },
      // A drag ends in a click too; that one has already had its answer.
      onClick: (event) => {
        if (!dragged.current) return;
        dragged.current = false;
        event.stopPropagation();
      },
    },
  };
}
