/** The tone arm's swing. Angles are CSS degrees: positive swings the needle in over the record. */

/** Parked beside the record. */
export const REST = -16;
/** On the first grooves. */
export const PLAY = 17;
/** Let go past here and the needle drops. */
export const DROP_FROM = 6;
/** As far in as the arm goes. */
const INNER = 26;

/** The arm's angle after dragging the needle from one point to another around the pivot. */
export function armAngle(pivot: readonly [number, number], from: readonly [number, number], to: readonly [number, number]): number {
  const angleOf = ([x, y]: readonly [number, number]): number => (Math.atan2(y - pivot[1], x - pivot[0]) * 180) / Math.PI;
  const turned = REST + angleOf(to) - angleOf(from);
  return Math.min(INNER, Math.max(REST, turned));
}
