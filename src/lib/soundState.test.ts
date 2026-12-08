import { INITIAL_SOUND, clipFor, parsePref, recordToggled, soundToggled, turntableMoved, type SoundState } from "./soundState";

const base: SoundState = INITIAL_SOUND;
const atRecord: SoundState = turntableMoved(base, true);

describe("clipFor", () => {
  it("is silent by default away from the turntable", () => {
    expect(clipFor(base)).toBeNull();
  });

  it("plays the loop away from the turntable once Sound is on", () => {
    expect(clipFor({ ...base, pref: "on" })).toBe("loop");
  });

  it("plays the record by itself whenever the turntable sheet opens, whatever the Sound setting", () => {
    expect(clipFor({ ...atRecord, pref: "on" })).toBe("record");
    expect(clipFor({ ...atRecord, pref: "off" })).toBe("record");
  });

  it("keeps quiet while the record is paused", () => {
    expect(clipFor({ ...atRecord, pref: "on", paused: true })).toBeNull();
  });
});

describe("soundToggled", () => {
  it("turns Sound on when nothing is playing", () => {
    expect(soundToggled(base, null)).toEqual({ ...base, pref: "on" });
  });

  it("turns the loop off", () => {
    expect(clipFor(soundToggled({ ...base, pref: "on" }, "loop"))).toBeNull();
  });

  it("silences the record too", () => {
    const next = soundToggled(atRecord, "record");
    expect(next).toEqual({ ...atRecord, pref: "off", paused: true });
    expect(clipFor(next)).toBeNull();
  });

  it("brings a paused record back when Sound is turned on at the turntable", () => {
    expect(clipFor(soundToggled({ ...atRecord, paused: true }, null))).toBe("record");
  });

  it("returns a new object rather than changing the old one", () => {
    const before = { ...base };
    soundToggled(before, null);
    expect(before).toEqual(base);
  });
});

describe("recordToggled", () => {
  it("pauses the record while it plays", () => {
    expect(clipFor(recordToggled(atRecord, "record"))).toBeNull();
  });

  it("plays the record when it isn't playing", () => {
    expect(clipFor(recordToggled({ ...atRecord, paused: true }, null))).toBe("record");
  });
});

describe("turntableMoved", () => {
  it("starts the record afresh on every visit, even after it was paused or muted", () => {
    for (const stopped of [recordToggled(atRecord, "record"), soundToggled(atRecord, "record")]) {
      const left = turntableMoved(stopped, false);
      expect(clipFor(left)).toBeNull();
      expect(clipFor(turntableMoved(left, true))).toBe("record");
    }
  });

  it("goes back to the loop on the way out when Sound is on", () => {
    expect(clipFor(turntableMoved({ ...atRecord, pref: "on" }, false))).toBe("loop");
  });
});

describe("parsePref", () => {
  it("reads a remembered choice", () => {
    expect(parsePref("on")).toBe("on");
    expect(parsePref("off")).toBe("off");
  });

  it("treats anything else as off", () => {
    expect(parsePref(null)).toBe("off");
    expect(parsePref("loud")).toBe("off");
  });
});
