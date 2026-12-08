/** Four-corner warps: how a flat element is laid exactly onto something in the 3D room. */

export type Point = readonly [x: number, y: number];
/** Corners in the order top left, top right, bottom right, bottom left. */
export type Quad = readonly [Point, Point, Point, Point];

export function rectQuad(x: number, y: number, width: number, height: number): Quad {
  return [
    [x, y],
    [x + width, y],
    [x + width, y + height],
    [x, y + height],
  ];
}

export function lerpQuad(a: Quad, b: Quad, t: number): Quad {
  const mix = (i: number): Point => [a[i][0] + (b[i][0] - a[i][0]) * t, a[i][1] + (b[i][1] - a[i][1]) * t];
  return [mix(0), mix(1), mix(2), mix(3)];
}

/**
 * The 16 numbers of a CSS matrix3d that stretches a width × height box (transform-origin at its
 * top left) onto the four corners. This is the usual square-to-quadrilateral perspective map.
 */
export function quadMatrix(width: number, height: number, [p0, p1, p2, p3]: Quad): number[] {
  const dx1 = p1[0] - p2[0];
  const dy1 = p1[1] - p2[1];
  const dx2 = p3[0] - p2[0];
  const dy2 = p3[1] - p2[1];
  const dx3 = p0[0] - p1[0] + p2[0] - p3[0];
  const dy3 = p0[1] - p1[1] + p2[1] - p3[1];
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const h = (dx1 * dy3 - dx3 * dy1) / det;
  return [
    (p1[0] - p0[0] + g * p1[0]) / width,
    (p1[1] - p0[1] + g * p1[1]) / width,
    0,
    g / width,
    (p3[0] - p0[0] + h * p3[0]) / height,
    (p3[1] - p0[1] + h * p3[1]) / height,
    0,
    h / height,
    0,
    0,
    1,
    0,
    p0[0],
    p0[1],
    0,
    1,
  ];
}
