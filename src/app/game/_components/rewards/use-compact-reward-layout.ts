"use client";

import { useSyncExternalStore } from "react";

/**
 * Phones and short landscape screens cannot show three reading cards at once
 * (VIS-04a: at 390 × 844 only two names and no inked variant were visible).
 * There, rewards are compared as compact rows and read in detail on demand.
 */
export const COMPACT_REWARD_QUERY = "(max-width: 1023px), (max-height: 600px)";

function subscribe(onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function")
    return () => {};
  const query = window.matchMedia(COMPACT_REWARD_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSnapshot() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(COMPACT_REWARD_QUERY).matches
  );
}

export function useCompactRewardLayout(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
