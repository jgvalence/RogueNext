"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from "react";

export const LONG_PRESS_MS = 420;
const MOVE_TOLERANCE_PX = 12;
/** Browsers send the click right after the finger lifts. */
const CLICK_GRACE_MS = 80;

/** Drops the click that ends a long press, wherever it lands. */
function swallowReleaseClick() {
  const swallow = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };
  const release = () => {
    window.removeEventListener("pointerup", release, true);
    window.removeEventListener("pointercancel", release, true);
    window.setTimeout(
      () => window.removeEventListener("click", swallow, true),
      CLICK_GRACE_MS
    );
  };
  window.addEventListener("click", swallow, true);
  window.addEventListener("pointerup", release, true);
  window.addEventListener("pointercancel", release, true);
}

/**
 * Touch and hold to read, without ever triggering what a tap would do.
 * Sliding the finger cancels it, and so does the browser taking over to scroll.
 * Mouse users have hover and the buttons on screen instead.
 */
export function useLongPress(
  onLongPress: () => void,
  { ignore }: { ignore?: string } = {}
) {
  const timer = useRef<number | null>(null);
  const origin = useRef({ x: 0, y: 0 });

  const cancel = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  }, []);
  useEffect(() => cancel, [cancel]);

  return {
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
      if (event.pointerType === "mouse") return;
      if (ignore && (event.target as Element).closest(ignore)) return;
      cancel();
      origin.current = { x: event.clientX, y: event.clientY };
      timer.current = window.setTimeout(() => {
        timer.current = null;
        swallowReleaseClick();
        onLongPress();
      }, LONG_PRESS_MS);
    },
    onPointerMove: (event: ReactPointerEvent<HTMLElement>) => {
      if (
        Math.abs(event.clientX - origin.current.x) > MOVE_TOLERANCE_PX ||
        Math.abs(event.clientY - origin.current.y) > MOVE_TOLERANCE_PX
      )
        cancel();
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onPointerLeave: cancel,
  };
}
