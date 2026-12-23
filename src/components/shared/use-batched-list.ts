"use client";
import { useState } from "react";

export const LIST_BATCH = 24;

/** Shows a long list in batches. A new `resetKey` goes back to the first one. */
export function useBatchedList<T>(items: T[], resetKey: string) {
  const [shown, setShown] = useState({ key: resetKey, count: LIST_BATCH });
  const count = shown.key === resetKey ? shown.count : LIST_BATCH;
  return {
    visible: items.slice(0, count),
    remaining: Math.max(0, items.length - count),
    showMore: () => setShown({ key: resetKey, count: count + LIST_BATCH }),
  };
}
