import { clipFor, parsePref, recordToggled, soundToggled, type SoundState } from "./soundState";

const base: SoundState = { pref: "auto", record: "auto", atTurntable: false };

describe("clipFor", () => {
  it("is silent by default away from the turntable", () => {
    expect(clipFor(base)).toBeNull();
  });

  it("plays the loop away from the turntable once Sound is on", () => {
    expect(clipFor({ ...base, pref: "on" })).toBe("loop");
  });

  it("plays the record by itself when the turntable sheet opens", () => {
    expect(clipFor({ ...base, atTurntable: true })).toBe("record");
    expect(clipFor({ ...base, pref: "on", atTurntable: true })).toBe("record");
  });

  it("keeps quiet at the turntable for a visitor who turned Sound off", () => {
    expect(clipFor({ ...base, pref: "off", atTurntable: true })).toBeNull();
  });

  it("lets the record's own button override the Sound setting", () => {
    expect(clipFor({ ...base, pref: "off", record: "play", atTurntable: true })).toBe("record");
    expect(clipFor({ ...base, pref: "on", record: "pause", atTurntable: true })).toBeNull();
  });

  it("only applies the record's button at the turntable", () => {
    expect(clipFor({ ...base, record: "play" })).toBeNull();
    expect(clipFor({ ...base, pref: "on", record: "pause" })).toBe("loop");
  });
});

describe("soundToggled", () => {
  it("turns Sound on when nothing is playing", () => {
    expect(soundToggled(base, null)).toEqual({ ...base, pref: "on" });
  });

  it("silences whatever is playing, including a record the visitor started", () => {
    const playingRecord: SoundState = { ...base, pref: "off", record: "play", atTurntable: true };
    const next = soundToggled(playingRecord, "record");
    expect(next).toEqual({ ...playingRecord, pref: "off", record: "auto" });
    expect(clipFor(next)).toBeNull();
  });

  it("brings a paused record back when Sound is turned on at the turntable", () => {
    const paused: SoundState = { ...base, record: "pause", atTurntable: true };
    expect(clipFor(soundToggled(paused, null))).toBe("record");
  });

  it("returns a new object rather than changing the old one", () => {
    const before = { ...base };
    soundToggled(before, null);
    expect(before).toEqual(base);
  });
});

describe("recordToggled", () => {
  it("pauses the record while it plays", () => {
    const state: SoundState = { ...base, atTurntable: true };
    expect(recordToggled(state, "record")).toEqual({ ...state, record: "pause" });
  });

  it("plays the record when it isn't playing", () => {
    const state: SoundState = { ...base, pref: "off", atTurntable: true };
    expect(recordToggled(state, null)).toEqual({ ...state, record: "play" });
  });
});

describe("parsePref", () => {
  it("reads a remembered choice", () => {
    expect(parsePref("on")).toBe("on");
    expect(parsePref("off")).toBe("off");
  });

  it("treats anything else as no choice yet", () => {
    expect(parsePref(null)).toBe("auto");
    expect(parsePref("loud")).toBe("auto");
  });
});
