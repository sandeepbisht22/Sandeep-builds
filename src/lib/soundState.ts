/**
 * What the page should be playing, as plain data, so the rules can be tested without audio.
 * There are two clips of Do Guna:
 *  - "loop": a short cut that repeats anywhere on the site while Sound is on;
 *  - "record": a longer cut that plays by itself every time the "On repeat" sheet opens,
 *    whatever the Sound setting says.
 */

export type Clip = "loop" | "record";

/** The visitor's Sound setting, which covers everywhere except the turntable. */
export type SoundPref = "on" | "off";

export interface SoundState {
  pref: SoundPref;
  /** The visitor stopped the record. Lasts until they leave the sheet. */
  paused: boolean;
  /** The "On repeat" sheet (vinyl and track name) is on screen. */
  atTurntable: boolean;
}

export const INITIAL_SOUND: SoundState = { pref: "off", paused: false, atTurntable: false };

/** The clip that should be audible right now, or null for silence. */
export function clipFor({ pref, paused, atTurntable }: SoundState): Clip | null {
  if (atTurntable) return paused ? null : "record";
  return pref === "on" ? "loop" : null;
}

/**
 * The top-bar toggle acts on what the visitor could hear when they pressed it: if anything was
 * playing it silences everything, the record included; otherwise it turns Sound on.
 */
export function soundToggled(state: SoundState, heard: Clip | null): SoundState {
  return heard ? { ...state, pref: "off", paused: state.atTurntable } : { ...state, pref: "on", paused: false };
}

/** The record's play/pause button, also going by what the visitor could hear. */
export function recordToggled(state: SoundState, heard: Clip | null): SoundState {
  return { ...state, paused: heard === "record" };
}

/** The "On repeat" sheet opening or closing. Every visit starts with the record playing. */
export function turntableMoved(state: SoundState, atTurntable: boolean): SoundState {
  return { ...state, atTurntable, paused: false };
}

/** A remembered Sound setting from storage; anything unexpected counts as off. */
export function parsePref(stored: string | null): SoundPref {
  return stored === "on" ? "on" : "off";
}
