"use client";

import { useLayoutEffect, type RefObject } from "react";

/**
 * The game scrolls inside one container that outlives its screens: without
 * this, a screen opened from a scrolled one starts with its top cut off.
 */
export function useOpenAtTop(
  ref: RefObject<HTMLElement | null>,
  screenKey: string | number
): void {
  useLayoutEffect(() => {
    const scroller = ref.current?.closest<HTMLElement>("[data-game-scroll]");
    if (scroller) scroller.scrollTop = 0;
  }, [ref, screenKey]);
}
