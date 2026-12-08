"use client";

import { create } from "zustand";
import type Lenis from "lenis";
import { chapterIndex, type ChapterId } from "./chapters";
import type { CursorTarget } from "./cursor";
import { INITIAL_SOUND, type Clip, type SoundState } from "./soundState";

interface ExperienceState {
  /** The splash has let the visitor in and the page is interactive. */
  ready: boolean;
  /** The 3D scene has rendered its first frame. */
  sceneReady: boolean;
  /** Room object under the pointer (hero only). */
  hovered: ChapterId | null;
  /** What the custom cursor names and shows in its browser header (room objects only; DOM targets use data-cursor). */
  cursorTarget: CursorTarget | null;
  /** True while any part of the room is on screen; the canvas pauses otherwise. */
  roomVisible: boolean;
  lenis: Lenis | null;
  /** What the visitor has asked to hear, and where they are (see soundState). */
  sound: SoundState;
  /** The clip that's actually audible right now. */
  playing: Clip | null;
  /** A clip should be playing, but the browser is waiting for the visitor's first click, tap or key. */
  held: boolean;
  setSound: (sound: SoundState) => void;
  setPlaying: (playing: Clip | null, held: boolean) => void;
  setReady: (ready: boolean) => void;
  setSceneReady: (ready: boolean) => void;
  setHovered: (id: ChapterId | null) => void;
  setCursorTarget: (target: CursorTarget | null) => void;
  setRoomVisible: (visible: boolean) => void;
  setLenis: (lenis: Lenis | null) => void;
}

export const useExperience = create<ExperienceState>((set) => ({
  ready: false,
  sceneReady: false,
  hovered: null,
  cursorTarget: null,
  roomVisible: true,
  lenis: null,
  sound: INITIAL_SOUND,
  playing: null,
  held: false,
  setSound: (sound) => set({ sound }),
  setPlaying: (playing, held) => set({ playing, held }),
  setReady: (ready) => set({ ready }),
  setSceneReady: (sceneReady) => set({ sceneReady }),
  setHovered: (hovered) => set({ hovered }),
  setCursorTarget: (cursorTarget) => set({ cursorTarget }),
  setRoomVisible: (roomVisible) => set({ roomVisible }),
  setLenis: (lenis) => set({ lenis }),
}));

// Expose the store in development so browser tests can drive the scroll precisely.
if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
  (window as unknown as { __experience: typeof useExperience }).__experience = useExperience;
}

/** The desk is one walk from the room, so that ride is slow enough to watch mini-me go. Anywhere further is a quick trip. */
const RIDES = {
  nextDoor: { duration: 5, easing: (t: number): number => (1 - Math.cos(Math.PI * t)) / 2 },
  far: { duration: 2.4, easing: (t: number): number => 1 - Math.pow(1 - t, 4) },
} as const;

/** Scroll smoothly to a chapter's section (or the top for the room). */
export function scrollToChapter(id: ChapterId): void {
  const { lenis } = useExperience.getState();
  const target = id === "room" ? 0 : document.getElementById(`chapter-${id}`);
  if (target === null) return;
  if (lenis) {
    lenis.scrollTo(target, chapterIndex(id) === 1 ? RIDES.nextDoor : RIDES.far);
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target });
  else target.scrollIntoView();
}
