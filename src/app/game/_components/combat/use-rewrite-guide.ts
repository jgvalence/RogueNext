"use client";

import { useCallback, useState } from "react";

const STORAGE_KEY = "panlibrarium:rewrite-guide-seen";

function wasSeen(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    // Without storage the help would come back at every fight.
    return true;
  }
}

/**
 * The help on rewriting, shown once per browser. It waits for a turn where the
 * player can really pay for it, and never returns after being opened or closed.
 */
export function useRewriteGuide(canShow: boolean) {
  const [seen, setSeen] = useState(true);
  const [checked, setChecked] = useState(false);
  if (canShow && !checked) {
    setChecked(true);
    setSeen(wasSeen());
  }
  const markSeen = useCallback(() => {
    setSeen(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      /* Private browsing can deny storage. */
    }
  }, []);
  return { isVisible: canShow && !seen, markSeen };
}
