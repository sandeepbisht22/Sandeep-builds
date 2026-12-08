import { INITIAL_WANDER, lead, search, type Wander } from "./wander";

const FRAME = 1 / 60;

function stand(state: Wander, seconds: number): Wander {
  let next = state;
  for (let s = 0; s < seconds; s += FRAME) next = search(next, true, FRAME);
  return next;
}

describe("wander", () => {
  it("shrugs once after each stop", () => {
    const stopped = stand(INITIAL_WANDER, 2);
    expect(stopped.shrugs).toBe(1);
    const walking = search(lead(stopped, 0.5), false, FRAME);
    expect(walking.shrugs).toBe(1);
    expect(stand(walking, 2).shrugs).toBe(2);
  });

  it("goes where the visitor points", () => {
    const led = lead(stand(INITIAL_WANDER, 1), -0.4);
    expect(led.goal).toBe(-0.4);
    expect(led.standing).toBeNull();
  });

  it("gets impatient and keeps trying new places, all of them on the page", () => {
    const goals = new Set<number>();
    let state = INITIAL_WANDER;
    for (let i = 0; i < 8; i++) {
      state = stand(state, 3.65);
      goals.add(state.goal);
      expect(Math.abs(state.goal)).toBeLessThan(1);
    }
    expect(goals.size).toBeGreaterThanOrEqual(4);
  });

  it("doesn't change the state it was given", () => {
    const before = { ...INITIAL_WANDER };
    search(before, true, 10);
    lead(before, 1);
    expect(before).toEqual(INITIAL_WANDER);
  });
});
