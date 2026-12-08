import { lerpQuad, quadMatrix, rectQuad, type Point, type Quad } from "./quad";

/** Applies a matrix3d to a point in the element, as the browser would. */
function apply(m: number[], [x, y]: Point): Point {
  const w = m[3] * x + m[7] * y + m[15];
  return [(m[0] * x + m[4] * y + m[12]) / w, (m[1] * x + m[5] * y + m[13]) / w];
}

const corners = (w: number, h: number): Point[] => [...rectQuad(0, 0, w, h)];

describe("quadMatrix", () => {
  it("lands every corner of the element on its corner of the target, in perspective", () => {
    const target: Quad = [
      [820, 310],
      [905, 340],
      [903, 402],
      [819, 371],
    ];
    const m = quadMatrix(860, 480, target);
    corners(860, 480).forEach((corner, i) => {
      const [x, y] = apply(m, corner);
      expect(x).toBeCloseTo(target[i][0], 6);
      expect(y).toBeCloseTo(target[i][1], 6);
    });
  });

  it("is a plain move for a rectangle of the same size", () => {
    const m = quadMatrix(200, 100, rectQuad(30, 40, 200, 100));
    // + 0 turns -0 into 0
    expect(m.map((value) => value + 0)).toEqual([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 30, 40, 0, 1]);
  });
});

describe("lerpQuad", () => {
  it("starts at one quad and ends at the other", () => {
    const a = rectQuad(0, 0, 10, 10);
    const b = rectQuad(50, 20, 4, 2);
    expect(lerpQuad(a, b, 0)).toEqual(a);
    expect(lerpQuad(a, b, 1)).toEqual(b);
    expect(lerpQuad(a, b, 0.5)[0]).toEqual([25, 10]);
  });
});
