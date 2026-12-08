import { chapters, type ChapterId } from "@/lib/chapters";
import { ANCHORS, SHEET_RISE_T, TRAVEL, anchorAt } from "./layout";
import { CHANGE_SECONDS, WALK_SPEED, hasChanged, paceTravel } from "./pace";

const FRAME = 1 / 60;
const PAIRS: [ChapterId, ChapterId][] = chapters.slice(1).map((c, i) => [chapters[i].id, c.id]);
/** A little slack for rounding. */
const STROLL = WALK_SPEED * 1.01;

/** Plays a travel frame by frame; returns his top speed (units a second) and where the room ended up. */
function play(from: ChapterId, to: ChapterId, start: number, goalAt: (seconds: number) => number, seconds: number): { top: number; shown: number } {
  let shown = start;
  let goal = goalAt(0);
  let top = 0;
  let spot = anchorAt(from, to, shown);
  for (let s = FRAME; s < seconds; s += FRAME) {
    const drift = (goalAt(s) - goal) / FRAME;
    goal = goalAt(s);
    shown = paceTravel({ from, to, shown, goal, drift, delta: FRAME });
    const next = anchorAt(from, to, shown);
    top = Math.max(top, Math.hypot(next[0] - spot[0], next[2] - spot[2]) / FRAME);
    spot = next;
  }
  return { top, shown };
}

describe("paceTravel", () => {
  it("strolls across when the scroll has already gone past the walk", () => {
    for (const [from, to] of PAIRS) {
      const { top, shown } = play(from, to, TRAVEL.walkStart + 0.01, () => TRAVEL.walkEnd, 12);
      expect(top).toBeLessThanOrEqual(STROLL);
      expect(shown).toBeCloseTo(TRAVEL.walkEnd);
    }
  });

  it("walks back at the same pace", () => {
    const { top, shown } = play("room", "desk", TRAVEL.walkEnd - 0.01, () => TRAVEL.walkStart, 12);
    expect(top).toBeLessThanOrEqual(STROLL);
    expect(shown).toBeCloseTo(TRAVEL.walkStart);
  });

  it("goes the whole way there and back without getting stuck at either end of the walk", () => {
    for (const [from, to] of PAIRS) {
      expect(play(from, to, 0, () => 1, 12).shown).toBeCloseTo(1);
      expect(play(from, to, 1, () => 0, 12).shown).toBeCloseTo(0);
    }
  });

  it("follows a slow scroll exactly", () => {
    const goalAt = (s: number): number => 0.3 + s * 0.01;
    expect(play("room", "desk", 0.3, goalAt, 2).shown).toBeCloseTo(goalAt(2), 2);
  });

  it("picks up the pace evenly, instead of lurching, when a sheet is about to cover him", () => {
    const perSecond = 1 / 3; // a brisk scroll: the whole travel in three seconds
    for (const [from, to] of PAIRS) {
      const distance = Math.hypot(ANCHORS[to][0] - ANCHORS[from][0], ANCHORS[to][2] - ANCHORS[from][2]);
      const average = distance / ((SHEET_RISE_T - TRAVEL.walkStart) / perSecond);
      const { top, shown } = play(from, to, 0, (s) => Math.min(SHEET_RISE_T, s * perSecond), SHEET_RISE_T / perSecond + FRAME);
      expect(top).toBeLessThanOrEqual(Math.max(WALK_SPEED, average) * 1.3);
      expect(shown).toBeGreaterThanOrEqual(TRAVEL.walkEnd - 0.01);
    }
  });

  it("always has him at his spot before the next sheet covers the room, however far the scroll jumped", () => {
    const halfCovered = (1 + SHEET_RISE_T) / 2;
    expect(paceTravel({ from: "wall", to: "kit", shown: 0, goal: halfCovered, drift: 9, delta: FRAME })).toBeGreaterThanOrEqual(TRAVEL.walkEnd);
  });

  it("keeps the camera on him while he changes, even with the sheet coming up", () => {
    for (const goal of [SHEET_RISE_T, (1 + SHEET_RISE_T) / 2, 1]) {
      const { shown } = play("room", "desk", TRAVEL.walkEnd, () => goal, CHANGE_SECONDS * 0.95);
      expect(shown).toBeLessThanOrEqual(TRAVEL.hold);
    }
  });

  it("never overshoots the scroll", () => {
    expect(paceTravel({ from: "room", to: "desk", shown: 0.1, goal: 0.1001, drift: 0, delta: 1 })).toBeCloseTo(0.1001);
    expect(paceTravel({ from: "room", to: "desk", shown: 0.9, goal: 0.8999, drift: 0, delta: 1 })).toBeCloseTo(0.8999);
  });
});

describe("hasChanged", () => {
  it("waits for the close-up of him when the scroll is slow", () => {
    expect(hasChanged(TRAVEL.walkEnd, TRAVEL.walkEnd)).toBe(false);
    expect(hasChanged(TRAVEL.outfitSwap, TRAVEL.outfitSwap)).toBe(true);
  });

  it("changes the moment he arrives when the scroll is already ahead", () => {
    expect(hasChanged(TRAVEL.walkEnd, SHEET_RISE_T)).toBe(true);
  });

  it("never changes while he's still walking", () => {
    expect(hasChanged(TRAVEL.walkEnd - 0.01, 1)).toBe(false);
  });

  it("changes back once, on the way back up", () => {
    expect(hasChanged(TRAVEL.outfitSwap, TRAVEL.walkStart)).toBe(true);
    expect(hasChanged(TRAVEL.outfitSwap - 0.01, TRAVEL.walkStart)).toBe(false);
  });
});
