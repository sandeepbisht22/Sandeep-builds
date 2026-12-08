"use client";

import { gsap } from "@/lib/gsap";
import { travel } from "@/lib/travel";
import { RECORD, project, sway, travelPose, type Vec3 } from "@/components/room/layout";
import { lerpQuad, quadMatrix, rectQuad, type Point, type Quad } from "./quad";

/** The splash ends by handing its record over to the turntable in the 3D room. This is how it gets there. */

/** A point in the resting room, in CSS pixels, including the lean towards the pointer. */
function onScreen(point: Vec3): Point {
  const { innerWidth: width, innerHeight: height } = window;
  const aspect = width / height;
  const pose = sway(travelPose("room", "desk", 0, aspect), travel.pointerX, travel.pointerY);
  const [x, y] = project(point, pose, aspect);
  return [x * width, y * height];
}

/** The square around the record. It lies flat and the camera looks in along the diagonal, so screen-right is +x -z. */
function recordOnScreen(): Quad {
  const [x, y, z] = RECORD.position;
  const d = RECORD.radius * Math.SQRT2;
  return [onScreen([x - d, y, z]), onScreen([x, y, z - d]), onScreen([x + d, y, z]), onScreen([x, y, z + d])];
}

/**
 * Lays the big record onto the real one. Where that is gets read again on every frame, because the
 * room keeps leaning towards the pointer while the record is in the air.
 */
export function landRecord(record: HTMLElement, vars: gsap.TweenVars): gsap.core.Tween {
  const flight = { t: 0 };
  let box: DOMRect | null = null;
  return gsap.to(flight, {
    ...vars,
    t: 1,
    onStart: () => {
      box = record.getBoundingClientRect();
      gsap.set(record, { position: "fixed", left: 0, top: 0, width: box.width, height: box.height, margin: 0, transform: "none", transformOrigin: "0 0" });
    },
    onUpdate: () => {
      if (!box) return;
      const quad = lerpQuad(rectQuad(box.left, box.top, box.width, box.height), recordOnScreen(), flight.t);
      record.style.transform = `matrix3d(${quadMatrix(box.width, box.height, quad).join(",")})`;
    },
  });
}

/** Closes a full-screen sheet to a circle around the record, following it down onto the turntable. */
export function closeOntoRecord(sheet: HTMLElement, record: HTMLElement, vars: gsap.TweenVars): gsap.core.Tween {
  const way = { t: 0 };
  let start = { x: 0, y: 0, r: 0 };
  return gsap.to(way, {
    ...vars,
    t: 1,
    onStart: () => {
      const box = record.getBoundingClientRect();
      const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
      start = { x, y, r: Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) };
    },
    onUpdate: () => {
      const [a, , c] = recordOnScreen();
      const end = { x: (a[0] + c[0]) / 2, y: (a[1] + c[1]) / 2, r: (c[0] - a[0]) / 2 };
      const mix = (key: "x" | "y" | "r"): number => start[key] + (end[key] - start[key]) * way.t;
      sheet.style.clipPath = `circle(${mix("r")}px at ${mix("x")}px ${mix("y")}px)`;
    },
  });
}
