/**
 * Where lost mini-me goes on the 404 page, as plain data so it can be tested without a canvas.
 * Positions run from -1 (left edge) to 1 (right edge) of the page.
 */

/** Places he tries when the visitor isn't leading him anywhere. */
const SEARCH_SPOTS = [0.62, -0.1, -0.66, 0.24] as const;
/** Seconds he stands about before he tries somewhere else. */
const PATIENCE = 3.6;
/** Seconds after stopping before he turns his palms up. */
const SHRUG_AFTER = 0.45;

export interface Wander {
  /** Where he's heading. */
  goal: number;
  /** Seconds since he got there; null while he's walking. */
  standing: number | null;
  /** Counts up once per stop. */
  shrugs: number;
  /** Next entry in SEARCH_SPOTS. */
  spot: number;
}

export const INITIAL_WANDER: Wander = { goal: 0, standing: 0, shrugs: 0, spot: 0 };

/** The visitor pointed somewhere: go and look there. */
export function lead(state: Wander, goal: number): Wander {
  return { ...state, goal, standing: null };
}

/** One frame: shrug after arriving, then lose patience and try the next spot. */
export function search(state: Wander, arrived: boolean, delta: number): Wander {
  if (!arrived) return state.standing === null ? state : { ...state, standing: null };
  const before = state.standing ?? 0;
  const standing = before + delta;
  if (standing >= PATIENCE) {
    return { ...state, goal: SEARCH_SPOTS[state.spot], standing: null, spot: (state.spot + 1) % SEARCH_SPOTS.length };
  }
  const shrugsNow = before < SHRUG_AFTER && standing >= SHRUG_AFTER;
  return { ...state, standing, shrugs: state.shrugs + (shrugsNow ? 1 : 0) };
}
