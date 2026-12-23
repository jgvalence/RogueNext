"use client";

import { useEffect, useRef } from "react";

/**
 * Put first inside a modal: takes the focus as soon as it opens. Ant Design
 * waits for the end of its animation, and until then Escape does nothing.
 */
export function ModalAutoFocus() {
  const target = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    // The modal joins the page only after its content is ready: wait a frame.
    const frame = requestAnimationFrame(() =>
      target.current?.focus({ preventScroll: true })
    );
    return () => cancelAnimationFrame(frame);
  }, []);
  return <span ref={target} tabIndex={-1} className="sr-only !outline-none" />;
}
