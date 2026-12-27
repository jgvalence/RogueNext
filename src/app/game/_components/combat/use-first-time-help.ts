"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { CombatState } from "@/game/schemas/combat-state";
import type { EnemyDefinition } from "@/game/schemas/entities";
import { canRewriteAnAttack } from "@/game/engine/intent-rewrite";

const EVENT = "game:help-seen";
/** Closed here although the browser refused to write it down. */
const closedWithoutStorage = new Set<string>();

function wasSeen(key: string): boolean {
  try {
    return (
      closedWithoutStorage.has(key) ||
      window.localStorage.getItem(key) === "true"
    );
  } catch {
    // Without storage the help would come back at every fight.
    return true;
  }
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

/** Whether this browser already showed a help, and how to remember that it did. */
function useSeen(name: string): [seen: boolean, markSeen: () => void] {
  const key = `panlibrarium:${name}-seen`;
  const seen = useSyncExternalStore(
    subscribe,
    () => wasSeen(key),
    () => true
  );
  const markSeen = useCallback(() => {
    try {
      window.localStorage.setItem(key, "true");
    } catch {
      closedWithoutStorage.add(key);
    }
    window.dispatchEvent(new Event(EVENT));
  }, [key]);
  return [seen, markSeen];
}

interface UseFirstTimeHelpParams {
  combat: CombatState;
  enemyDefs: Map<string, EnemyDefinition>;
  hasItems: boolean;
  /** Nothing is taught while the player cannot act, or during the first guide. */
  canPlayFreely: boolean;
}

/**
 * The mechanic to present now, at most one at a time and once per browser:
 * "Rewrite" when its button first appears, then when the player can pay for it,
 * and items when the player first carries one into a fight.
 */
export function useFirstTimeHelp({
  combat,
  enemyDefs,
  hasItems,
  canPlayFreely,
}: UseFirstTimeHelpParams) {
  const [introSeen, markIntroSeen] = useSeen("rewrite-intro");
  const [guideSeen, markRewriteSeen] = useSeen("rewrite-guide");
  const [itemsSeen, markItemsSeen] = useSeen("items-guide");

  let help: "rewrite.intro" | "rewrite.guide" | "combat.itemsGuide" | null =
    null;
  if (canPlayFreely) {
    if (!guideSeen && canRewriteAnAttack(combat, enemyDefs))
      help = "rewrite.guide";
    else if (!guideSeen && !introSeen && combat.rewritingEnabled)
      help = "rewrite.intro";
    else if (!itemsSeen && hasItems) help = "combat.itemsGuide";
  }
  return {
    help,
    closeHelp:
      help === "rewrite.intro"
        ? markIntroSeen
        : help === "rewrite.guide"
          ? markRewriteSeen
          : markItemsSeen,
    markRewriteSeen,
    markItemsSeen,
  };
}
