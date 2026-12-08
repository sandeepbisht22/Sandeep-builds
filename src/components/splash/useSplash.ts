"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";
import { useExperience } from "@/lib/store";

/** loading: the room isn't drawn yet. ready: waiting for the visitor. entering: on the way in. */
export type SplashPhase = "loading" | "ready" | "entering";

interface Splash {
  phase: SplashPhase;
  /** The visitor wants in. Asked too early, it's remembered until the room is ready. */
  enter: () => void;
  /** Switches the room's lights on and brings the name up. Call it partway through the exit. */
  open: () => void;
}

/** If the 3D room can't load, let people in anyway. */
const GIVE_UP_MS = 8000;
const ENTER_KEYS = new Set(["Enter", " ", "ArrowDown", "PageDown"]);

/** Holds the page behind the splash still, at the top and out of reach of Tab and screen readers. Returns a function that lets it go. */
function holdPage(splash: HTMLElement | null): () => void {
  const root = document.documentElement;
  // Lenis is created after the splash mounts, so stop it whenever it turns up.
  const stopLenis = (): void => {
    const { lenis } = useExperience.getState();
    if (lenis && !lenis.isStopped) lenis.stop();
  };
  window.history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  root.classList.add("is-loading");
  stopLenis();
  const unsubscribe = useExperience.subscribe(stopLenis);
  const behind = [...(splash?.parentElement?.children ?? [])].filter((el) => el !== splash && !el.hasAttribute("inert"));
  behind.forEach((el) => el.setAttribute("inert", ""));
  return () => {
    behind.forEach((el) => el.removeAttribute("inert"));
    unsubscribe();
    root.classList.remove("is-loading");
    useExperience.getState().lenis?.start();
  };
}

/**
 * The waiting half of the splash: it covers the page until the room has drawn (and for at least
 * `minSeconds`), then waits for a click, a tap or a key. Scrolling doesn't count: browsers only
 * allow sound after one of those three, and the record has to start by itself further down.
 */
export function useSplash(root: RefObject<HTMLElement | null>, minSeconds: number): Splash {
  const sceneReady = useExperience((state) => state.sceneReady);
  const [rested, setRested] = useState(false);
  const [asked, setAsked] = useState(false);
  const loaded = sceneReady && rested;
  const phase: SplashPhase = !loaded ? "loading" : asked ? "entering" : "ready";

  useEffect(() => holdPage(root.current), [root]);

  useEffect(() => {
    const rest = window.setTimeout(() => setRested(true), minSeconds * 1000);
    const giveUp = window.setTimeout(() => useExperience.getState().setSceneReady(true), GIVE_UP_MS);
    return () => {
      window.clearTimeout(rest);
      window.clearTimeout(giveUp);
    };
  }, [minSeconds]);

  const enter = useCallback(() => setAsked(true), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      // Shortcuts (⌘↓, Alt+Space) aren't for us, and a focused button handles its own keys.
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest("a, button")) return;
      if (ENTER_KEYS.has(event.key)) enter();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enter]);

  const open = useCallback(() => useExperience.getState().setReady(true), []);

  return { phase, enter, open };
}
