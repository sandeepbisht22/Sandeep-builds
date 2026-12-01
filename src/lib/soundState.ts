/**
 * What the page should be playing, as plain data, so the rules can be tested without audio.
 * There are two clips of Do Guna:
 *  - "loop": a short cut that repeats anywhere on the site while Sound is on;
 *  - "record": a longer cut that plays by itself while the "On repeat" sheet is open.
 */

export type Clip = "loop" | "record";

/** The visitor's Sound setting: "on" or "off" once they've used the toggle, "auto" until then. */
export type SoundPref = "auto" | "on" | "off";

/** The record's own play/pause button, which outranks the Sound setting at the turntable. */
export type RecordControl = "auto" | "play" | "pause";

export interface SoundState {
  pref: SoundPref;
  record: RecordControl;
  /** The "On repeat" sheet (vinyl and track name) is on screen. */
  atTurntable: boolean;
}

export const INITIAL_SOUND: SoundState = { pref: "auto", record: "auto", atTurntable: false };

/** The clip that should be audible right now, or null for silence. */
export function clipFor({ pref, record, atTurntable }: SoundState): Clip | null {
  if (!atTurntable) return pref === "on" ? "loop" : null;
  if (record === "play") return "record";
  if (record === "pause" || pref === "off") return null;
  return "record";
}

/**
 * The top-bar toggle acts on what the visitor can hear: if anything is playing it silences
 * everything (and stops the record starting by itself), otherwise it turns Sound on.
 */
export function soundToggled(state: SoundState, playing: Clip | null): SoundState {
  return { ...state, pref: playing ? "off" : "on", record: "auto" };
}

/** The record's play/pause button. */
export function recordToggled(state: SoundState, playing: Clip | null): SoundState {
  return { ...state, record: playing === "record" ? "pause" : "play" };
}

/** A remembered Sound setting from storage; anything unexpected counts as no choice yet. */
export function parsePref(stored: string | null): SoundPref {
  return stored === "on" || stored === "off" ? stored : "auto";
}
