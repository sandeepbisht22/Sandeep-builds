import type { ChapterId } from "@/lib/chapters";
import { ANCHORS, SHEET_GONE_T, SHEET_RISE_T, TRAVEL, smoothstep } from "./layout";

/** Mini-me's walking speed, in world units a second: an easy stroll on legs that short. */
export const WALK_SPEED = 1.2;
/** How fast the rest of a travel may catch up with the scroll, in whole travels a second. */
const CATCH_UP = 0.6;
/** How long the camera stays on him once he arrives, at the least: enough to see him change. */
export const CHANGE_SECONDS = 0.7;
/**
 * The furthest the room may trail the scroll. His pace already gets him to his spot as the next
 * sheet starts to rise (see speedFor); this is the backstop for jumps, when it's a quarter up.
 */
const MAX_LAG = SHEET_RISE_T - TRAVEL.walkEnd + (1 - SHEET_RISE_T) / 4;
/** Longest step in seconds: after a pause (a hidden tab, a sheet over the room) the clock jumps. */
const MAX_DELTA = 0.05;

export interface Pace {
  from: ChapterId;
  to: ChapterId;
  /** Where the room is in the travel. */
  shown: number;
  /** Where the scroll is. */
  goal: number;
  /** How fast the scroll is moving, in travels a second. Negative when scrolling back up. */
  drift: number;
  /** Seconds since the last frame. */
  delta: number;
}

function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value));
}

/** Undoes smoothstep: how far through the walk he is in scroll terms, given the share of the floor covered. */
function unsmooth(share: number): number {
  return 0.5 - Math.sin(Math.asin(1 - 2 * share) / 3);
}

/** A stroll, or as much faster as it takes to finish before a sheet slides over him. */
function speedFor({ goal, drift }: Pace, distanceLeft: number, forward: boolean): number {
  const scrollLeft = forward ? SHEET_RISE_T - goal : goal - SHEET_GONE_T;
  const closing = forward ? drift : -drift;
  if (closing <= 0 || scrollLeft <= 0) return WALK_SPEED;
  return Math.max(WALK_SPEED, (distanceLeft * closing) / scrollLeft);
}

/** One frame of walking: moves him over the floor at a steady speed and returns the progress that puts him there. */
function walk(pace: Pace, shown: number, forward: boolean, delta: number): number {
  const { from, to } = pace;
  const { walkStart, walkEnd } = TRAVEL;
  const distance = Math.hypot(ANCHORS[to][0] - ANCHORS[from][0], ANCHORS[to][2] - ANCHORS[from][2]);
  const share = smoothstep(walkStart, walkEnd, shown);
  const speed = speedFor(pace, distance * (forward ? 1 - share : share), forward);
  const next = share + ((forward ? 1 : -1) * speed * delta) / distance;
  if (next >= 1) return walkEnd;
  if (next <= 0) return walkStart;
  return walkStart + (walkEnd - walkStart) * unsmooth(next);
}

/**
 * Moves the room's progress towards the scroll's. One flick of a trackpad covers the whole walk
 * in an instant; instead of sprinting, mini-me strolls over while the camera stays with him.
 */
export function paceTravel(pace: Pace): number {
  const { goal } = pace;
  const { walkStart, walkEnd, hold } = TRAVEL;
  // However far behind, it never skips past him changing: the sheet comes up over that instead.
  const shown = clamp(pace.shown, Math.min(goal - MAX_LAG, walkEnd), goal + MAX_LAG);
  const delta = Math.min(pace.delta, MAX_DELTA);
  const step = CATCH_UP * delta;
  if (goal > shown) {
    if (shown >= walkStart && shown < walkEnd) return Math.min(goal, walk(pace, shown, true, delta));
    if (shown >= walkEnd && shown < hold) return Math.min(goal, shown + ((hold - walkEnd) / CHANGE_SECONDS) * delta);
    return Math.min(goal, shown + step, shown < walkStart ? walkStart : 1);
  }
  if (shown > walkStart && shown <= walkEnd) return Math.max(goal, walk(pace, shown, false, delta));
  return Math.max(goal, shown - step, shown > walkEnd ? walkEnd : 0);
}

/**
 * Whether he's in the next chapter's outfit. On a slow scroll he changes once the camera has settled
 * on him. If the scroll is already past that when he arrives, he changes on the spot.
 */
export function hasChanged(shown: number, goal: number): boolean {
  const { walkEnd, outfitSwap } = TRAVEL;
  return shown >= outfitSwap || (shown >= walkEnd && goal >= outfitSwap);
}
