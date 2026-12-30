"use client";

import { useCallback, type Dispatch, type SetStateAction } from "react";
import { hasBossBonus, type CombatRewards } from "@/game/engine/rewards";
import type { GameAction } from "../_providers/game-reducer";
import type { GamePhase } from "../_services/run-phase";

interface UseRewardPhaseHandlersParams {
  dispatch: (action: GameAction) => void;
  isBossRewards: boolean;
  rewards: CombatRewards | null;
  hasPendingBiomeChoices: boolean;
  queueVictoryRunEnd: () => void;
  setPhase: Dispatch<SetStateAction<GamePhase>>;
  setRewards: Dispatch<SetStateAction<CombatRewards | null>>;
}

export function useRewardPhaseHandlers({
  dispatch,
  isBossRewards,
  rewards,
  hasPendingBiomeChoices,
  queueVictoryRunEnd,
  setPhase,
  setRewards,
}: UseRewardPhaseHandlersParams) {
  const isBossCardStep =
    isBossRewards &&
    rewards !== null &&
    rewards.cardChoices.length > 0 &&
    hasBossBonus(rewards);

  const transitionAfterReward = useCallback(() => {
    setRewards(null);
    if (!isBossRewards) {
      setPhase("MAP");
      return;
    }
    if (hasPendingBiomeChoices) {
      setPhase("BIOME_SELECT");
      return;
    }
    queueVictoryRunEnd();
    setPhase("VICTORY");
  }, [
    isBossRewards,
    hasPendingBiomeChoices,
    queueVictoryRunEnd,
    setPhase,
    setRewards,
  ]);

  // Taken or not, the rare card of a boss leaves its bonus to choose.
  const finishCardStep = useCallback(() => {
    if (isBossCardStep) {
      setRewards((prev) => (prev ? { ...prev, cardChoices: [] } : null));
      return;
    }
    transitionAfterReward();
  }, [isBossCardStep, setRewards, transitionAfterReward]);

  const handlePickCard = useCallback(
    (definitionId: string) => {
      dispatch({
        type: "PICK_CARD_REWARD",
        payload: { definitionId, combatReward: true },
      });
      finishCardStep();
    },
    [dispatch, finishCardStep]
  );

  const handleSkipReward = useCallback(() => {
    dispatch({
      type: "SKIP_CARD_REWARD",
      payload: { refusedCards: (rewards?.cardChoices.length ?? 0) > 0 },
    });
    finishCardStep();
  }, [dispatch, finishCardStep, rewards]);

  const handlePickRelic = useCallback(
    (relicId: string) => {
      dispatch({
        type: "PICK_RELIC_REWARD",
        payload: { relicId, combatReward: true },
      });
      transitionAfterReward();
    },
    [dispatch, transitionAfterReward]
  );

  const handlePickAlly = useCallback(
    (allyId: string) => {
      dispatch({ type: "PICK_ALLY_REWARD", payload: { allyId } });
      transitionAfterReward();
    },
    [dispatch, transitionAfterReward]
  );

  const handlePickMaxHp = useCallback(
    (amount: number) => {
      dispatch({ type: "GAIN_MAX_HP", payload: { amount } });
      transitionAfterReward();
    },
    [dispatch, transitionAfterReward]
  );

  return {
    handlePickCard,
    handleSkipReward,
    handlePickRelic,
    handlePickAlly,
    handlePickMaxHp,
  };
}
