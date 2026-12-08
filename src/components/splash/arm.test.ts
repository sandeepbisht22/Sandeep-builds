import { DROP_FROM, PLAY, REST, armAngle } from "./arm";

describe("armAngle", () => {
  const pivot = [500, 100] as const;
  const needle = [540, 400] as const;

  it("stays parked until it's moved", () => {
    expect(armAngle(pivot, needle, needle)).toBe(REST);
  });

  it("swings in over the record as the needle is dragged left", () => {
    const part = armAngle(pivot, needle, [480, 400]);
    const far = armAngle(pivot, needle, [420, 400]);
    expect(part).toBeGreaterThan(REST);
    expect(far).toBeGreaterThan(part);
    expect(far).toBeGreaterThan(DROP_FROM);
  });

  it("stops at the middle of the record and at its rest", () => {
    expect(armAngle(pivot, needle, [100, 150])).toBe(26);
    expect(armAngle(pivot, needle, [900, 300])).toBe(REST);
  });

  it("drops on the record, not beside it", () => {
    expect(DROP_FROM).toBeGreaterThan(REST);
    expect(DROP_FROM).toBeLessThan(PLAY);
  });
});
