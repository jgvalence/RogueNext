"use client";

import { useCallback, useMemo, useState } from "react";
import type { CardDefinition } from "@/game/schemas/cards";
import type { CombatState } from "@/game/schemas/combat-state";
import type { InkPowerType } from "@/game/schemas/enums";
import { getFirstCombatTutorialStep } from "@/game/engine/first-combat-tutorial";

interface UseFirstCombatTutorialParams {
  combat: CombatState;
  cardDefs: Map<string, CardDefinition>;
  inkPower: InkPowerType | null;
  show: boolean;
  onDismiss?: () => void;
}

/**
 * The gesture the guide asks for, null once it is over. The fight itself says
 * how far the player went: nothing to keep in step, and a reload resumes there.
 */
export function useFirstCombatTutorial({
  combat,
  cardDefs,
  inkPower,
  show,
  onDismiss,
}: UseFirstCombatTutorialParams) {
  const [dismissed, setDismissed] = useState(false);
  const isActive = show && !dismissed && combat.phase === "PLAYER_TURN";
  const tutorial = useMemo(
    () =>
      isActive ? getFirstCombatTutorialStep(combat, cardDefs, inkPower) : null,
    [isActive, combat, cardDefs, inkPower]
  );
  const dismissTutorial = useCallback(() => {
    setDismissed(true);
    onDismiss?.();
  }, [onDismiss]);
  return { tutorial, dismissTutorial };
}
