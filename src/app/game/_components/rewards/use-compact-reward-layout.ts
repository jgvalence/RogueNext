"use client";

import { useMediaQuery } from "../../_hooks/use-media-query";

/**
 * Phones and short landscape screens cannot show three reading cards at once
 * (VIS-04a: at 390 × 844 only two names and no inked variant were visible).
 * There, rewards are compared as compact rows and read in detail on demand.
 */
export const COMPACT_REWARD_QUERY = "(max-width: 1023px), (max-height: 540px)";

export function useCompactRewardLayout(): boolean {
  return useMediaQuery(COMPACT_REWARD_QUERY);
}
