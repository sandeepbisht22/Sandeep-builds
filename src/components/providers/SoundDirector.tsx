"use client";

import { useEffect } from "react";
import { onPlayingChange, playClip, primeAudio } from "@/lib/sound";
import { recalledPref } from "@/lib/soundControls";
import { clipFor, parsePref } from "@/lib/soundState";
import { useExperience } from "@/lib/store";

/**
 * Keeps the audio in step with the store: whenever the visitor's Sound choice or their place
 * on the page changes, the right clip crossfades in. Lives in the root layout, so music
 * carries on between the room and the project pages.
 */
export function SoundDirector(): null {
  useEffect(() => {
    primeAudio();
    const stopReporting = onPlayingChange((clip, held) => useExperience.getState().setPlaying(clip, held));
    const unsubscribe = useExperience.subscribe((state, previous) => {
      if (state.sound !== previous.sound) playClip(clipFor(state.sound));
    });
    // A visitor who turned Sound on last time hears the loop again from their first click or key.
    const { sound, setSound } = useExperience.getState();
    setSound({ ...sound, pref: parsePref(recalledPref()) });
    return () => {
      unsubscribe();
      stopReporting();
      playClip(null);
    };
  }, []);

  return null;
}
