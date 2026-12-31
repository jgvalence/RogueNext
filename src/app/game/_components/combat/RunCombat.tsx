"use client";

import { useMemo, type ComponentProps } from "react";
import { getCharacterById } from "@/game/data/characters";
import { getUsableItemDefinitionsMap } from "@/game/engine/items";
import type { useCombatTurnFlow } from "../../_hooks/use-combat-turn-flow";
import { useGame } from "../../_providers/game-provider";
import { CombatView } from "./CombatView";

type CombatViewProps = ComponentProps<typeof CombatView>;

interface RunCombatProps extends Pick<
  CombatViewProps,
  | "showFirstCombatTutorial"
  | "onDismissFirstCombatTutorial"
  | "onCheatKillEnemy"
  | "shouldAutoLoseFirstRunElite"
  | "debugEnemySelection"
  | "debugDrawInfo"
> {
  turnFlow: ReturnType<typeof useCombatTurnFlow>;
}

/** The fight of the current run, wired to its actions. */
export function RunCombat({ turnFlow, ...extras }: RunCombatProps) {
  const { state, dispatch, cardDefs, enemyDefs, allyDefs } = useGame();
  const usableItemDefs = useMemo(() => getUsableItemDefinitionsMap(), []);
  const unlockedInkPowers = useMemo(() => {
    const slots = state.metaBonuses?.unlockedPowerSlots ?? [1];
    return getCharacterById(state.characterId ?? "scribe").powers.filter(
      (_, index) => slots.includes(index + 1)
    );
  }, [state.characterId, state.metaBonuses?.unlockedPowerSlots]);
  if (!state.combat) return null;
  return (
    <CombatView
      {...extras}
      combat={state.combat}
      cardDefs={cardDefs}
      enemyDefs={enemyDefs}
      allyDefs={allyDefs}
      onPlayCard={(instanceId, targetId, useInked) =>
        dispatch({
          type: "PLAY_CARD",
          payload: { instanceId, targetId, useInked },
        })
      }
      onEndTurn={turnFlow.handleEndTurn}
      onUseItem={(itemInstanceId, targetId) =>
        dispatch({
          type: "USE_USABLE_ITEM",
          payload: { itemInstanceId, targetId },
        })
      }
      onUseInkPower={(power, targetId) =>
        dispatch({ type: "USE_INK_POWER", payload: { power, targetId } })
      }
      onResolveHandOverflowExhaust={(cardInstanceId) =>
        dispatch({
          type: "RESOLVE_HAND_OVERFLOW_EXHAUST",
          payload: { cardInstanceId },
        })
      }
      onResolveHandDiscard={(cardInstanceId) =>
        dispatch({
          type: "RESOLVE_HAND_DISCARD",
          payload: { cardInstanceId },
        })
      }
      usableItems={state.usableItems ?? []}
      usableItemDefs={usableItemDefs}
      unlockedInkPowers={unlockedInkPowers}
      actingEnemyId={turnFlow.actingEnemyId}
      attackingEnemyId={turnFlow.attackingEnemyId}
      isDiscarding={turnFlow.isDiscarding}
      isResolvingEndTurn={turnFlow.isResolvingEndTurn}
      onPhaseSceneSeen={turnFlow.onPhaseSceneSeen}
      attackBonus={state.metaBonuses?.attackBonus ?? 0}
      biome={state.combat.encounterContext?.biome ?? state.currentBiome}
    />
  );
}
