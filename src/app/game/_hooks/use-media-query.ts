"use client";

import { useCallback, useSyncExternalStore } from "react";

const canMatch = () =>
  typeof window !== "undefined" && typeof window.matchMedia === "function";

/** Follows a CSS media query. The server renders as if it did not match. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!canMatch()) return () => {};
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query]
  );
  return useSyncExternalStore(
    subscribe,
    () => canMatch() && window.matchMedia(query).matches,
    () => false
  );
}

/**
 * The i18next `context` of texts that say how to press something: a finger
 * reads `key` (« Touchez »), a mouse reads `key_mouse` (« Cliquez »).
 */
export function usePointerContext(): "mouse" | undefined {
  return useMediaQuery("(hover: hover) and (pointer: fine)")
    ? "mouse"
    : undefined;
}

/** The computer layout of a fight, where every zone stays in view. */
export function useWideLayout(): boolean {
  return useMediaQuery("(min-width: 1024px)");
}
