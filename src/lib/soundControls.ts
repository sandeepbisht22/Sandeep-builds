"use client";

import { recordToggled, soundToggled, type SoundState } from "./soundState";
import { useExperience } from "./store";

const KEY = "sb-sound";

/** Remembers the visitor's Sound choice for their next visit. */
export function rememberPref(state: SoundState): void {
  if (state.pref === "auto") return;
  try {
    window.localStorage.setItem(KEY, state.pref);
  } catch {
    // Storage unavailable (private mode): the toggle still works for this visit.
  }
}

/** The Sound choice from a previous visit, if any. */
export function recalledPref(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** The top-bar Sound toggle. */
export function toggleSound(): void {
  const { sound, playing, setSound } = useExperience.getState();
  const next = soundToggled(sound, playing);
  setSound(next);
  rememberPref(next);
}

/** The record's own play/pause button. */
export function toggleRecord(): void {
  const { sound, playing, setSound } = useExperience.getState();
  setSound(recordToggled(sound, playing));
}

/** The "On repeat" sheet opening or closing. */
export function setAtTurntable(atTurntable: boolean): void {
  const { sound, setSound } = useExperience.getState();
  if (sound.atTurntable !== atTurntable) setSound({ ...sound, atTurntable });
}
