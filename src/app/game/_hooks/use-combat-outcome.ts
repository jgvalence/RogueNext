import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from "react";
import {
  canRetryEndRun,
  END_RUN_RETRY_MS,
  endRunAction,
} from "../_services/run-save-client";
import { useCombatFeedbackSettled } from "./use-combat-feedback-settled";
import {
  generateCombatRewards,
  getOfferedCardIds,
  getRecentRewardCardIds,
  type CombatRewards,
} from "@/game/engine/rewards";
import { getRunConditionById } from "@/game/engine/run-conditions";
import {
  getFloorFormat,
  guardianHoldsRelic,
  isLastGuardian,
} from "@/game/engine/floor-format";
import { getCombatUnlocks } from "@/game/engine/combat-unlocks";
import { addEncounteredEnemies, isFinalBossRoom } from "@/game/engine/run";
import { resolveItemDrop } from "@/game/engine/items";
import { createRNG } from "@/game/engine/rng";
import { playSound } from "@/lib/sound";
import type { CardDefinition } from "@/game/schemas/cards";
import type { RunState } from "@/game/schemas/run-state";
import {
  FIRST_RUN_GUIDED_STORY_TUTORIAL_OUTCOME,
  getFirstRunScriptedEndResources,
  isFirstRunScriptedEliteRoom,
} from "@/game/engine/first-run-script";
import type { GameAction } from "../_providers/game-reducer";
import type { GamePhase } from "../_services/run-phase";

interface UseCombatOutcomeParams {
  state: RunState;
  stateRef: MutableRefObject<RunState>;
  runEndedRef: MutableRefObject<boolean>;
  cardDefs: Map<string, CardDefinition>;
  isInfiniteMode: boolean;
  buildEndRunPayload: () => {
    runDurationMs?: number;
    earnedResources?: Record<string, number>;
    startMerchantSpentResources?: Record<string, number>;
    encounteredEnemies?: Record<string, "NORMAL" | "ELITE" | "BOSS">;
    enemyKillCounts?: Record<string, number>;
  };
  dispatch: Dispatch<GameAction>;
  setRewards: Dispatch<SetStateAction<CombatRewards | null>>;
  setIsBossRewards: Dispatch<SetStateAction<boolean>>;
  setIsEliteRewards: Dispatch<SetStateAction<boolean>>;
  setPhase: Dispatch<SetStateAction<GamePhase>>;
  setNewBestiaryEntries: Dispatch<SetStateAction<string[]>>;
  setRerollGenerator: Dispatch<
    SetStateAction<((rerollIndex: number) => CardDefinition[]) | null>
  >;
  /** Ends the run as won: its last boss gives nothing left to choose. */
  queueVictoryRunEnd: () => void;
  onCombatLost: () => void;
  onScriptedFirstRunDefeat: () => void;
}

export function useCombatOutcome({
  state,
  stateRef,
  runEndedRef,
  cardDefs,
  isInfiniteMode,
  buildEndRunPayload,
  dispatch,
  setRewards,
  setIsBossRewards,
  setIsEliteRewards,
  setPhase,
  setNewBestiaryEntries,
  setRerollGenerator,
  queueVictoryRunEnd,
  onCombatLost,
  onScriptedFirstRunDefeat,
}: UseCombatOutcomeParams) {
  const feedbackSettled = useCombatFeedbackSettled(
    state.combat,
    `${state.runId}:${state.floor}:${state.currentRoom}`
  );
  // The page renders every second (run clock): the defeat sound plays once.
  const defeatSoundPlayedRef = useRef(false);
  // Nothing renders any more once the run is over: a defeat the server did not
  // confirm needs its own timer to be sent again.
  const [defeatRetry, setDefeatRetry] = useState(0);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    },
    []
  );
  useEffect(() => {
    const combat = state.combat;
    if (combat?.phase !== "COMBAT_LOST") defeatSoundPlayedRef.current = false;
    if (!combat || !feedbackSettled) return;

    if (combat.phase === "COMBAT_WON" || combat.phase === "COMBAT_LOST") {
      const known = state.encounteredEnemies ?? {};
      const discovered = Object.keys(
        addEncounteredEnemies(known, combat)
      ).filter((enemyId) => !known[enemyId]);
      // A lost fight stays on screen and runs this again at each render: a new
      // list every time would render forever, and no other page could open.
      setNewBestiaryEntries((current) =>
        current.join() === discovered.join() ? current : discovered
      );
    }

    if (combat.phase === "COMBAT_WON") {
      const isBoss = state.currentRoom === state.map.length - 1;

      const roomChoices = state.map[state.currentRoom];
      const selectedRoom =
        roomChoices?.find((room) => room.completed) ?? roomChoices?.[0];
      const enemyCount = selectedRoom?.enemyIds?.length ?? 1;
      const isElite = selectedRoom?.isElite ?? false;
      const encounterBiome =
        combat.encounterContext?.biome ?? state.currentBiome;

      const defeatedBossId = isBoss
        ? (combat.encounterContext?.bossDefinitionId ??
          selectedRoom?.enemyIds?.[0])
        : undefined;
      const { unlockedCardIds, unlockedRelicIds } = getCombatUnlocks(
        state,
        combat,
        [...cardDefs.values()]
      );

      const combatRng = createRNG(state.seed + "-rewards-" + state.currentRoom);
      const runConditionRewardMultiplier =
        getRunConditionById(state.selectedRunConditionId)?.effects
          .combatRewardMultiplier ?? 1;
      const recentCardIds = getRecentRewardCardIds(
        state.analytics.rewardOffers,
        state.floor,
        state.currentRoom
      );
      const encounterRules = {
        holdsRelic: guardianHoldsRelic(state),
        isLastGuardian: isLastGuardian(state),
        floorFormat: getFloorFormat(state.map),
        usableItems: state.usableItems ?? [],
        metaBonuses: state.metaBonuses ?? {},
        offeredCardIds: getOfferedCardIds(
          state.analytics.rewardOffers,
          state.floor,
          state.currentRoom
        ),
      };
      const generatedRewards = generateCombatRewards(
        state.floor,
        state.currentRoom,
        isBoss,
        isElite,
        enemyCount,
        [...cardDefs.values()],
        combatRng,
        encounterBiome,
        state.relicIds,
        unlockedCardIds,
        state.allyIds,
        state.metaBonuses?.allySlots ?? 0,
        state.unlockedDifficultyLevelSnapshot ?? 0,
        defeatedBossId,
        state.metaBonuses?.extraCardRewardChoices ?? 0,
        state.metaBonuses?.lootLuck ?? 0,
        state.selectedDifficultyLevel ?? 0,
        unlockedRelicIds,
        runConditionRewardMultiplier,
        isInfiniteMode,
        state.characterId ?? "scribe",
        state.deck,
        combat.player.currentHp,
        combat.player.maxHp,
        state.canopicProgress ?? 0,
        recentCardIds,
        encounterRules
      );
      const combatRewards = {
        ...generatedRewards,
        // Settled here so that the reward screen can name what was found.
        usableItemDropDefinitionId: resolveItemDrop(
          state,
          generatedRewards.usableItemDropDefinitionId,
          combatRng
        ),
      };
      const finishCombat = () => {
        playSound("VICTORY", 0.8);
        dispatch({
          type: "COMPLETE_COMBAT",
          payload: {
            goldReward: combatRewards.gold,
            biomeResources: combatRewards.biomeResources,
            usableItemDropDefinitionId:
              combatRewards.usableItemDropDefinitionId,
          },
        });
      };

      if (isFinalBossRoom(state)) {
        // No fight follows: a new card or relic would never be used.
        finishCombat();
        queueVictoryRunEnd();
        setPhase("VICTORY");
        return;
      }

      setRewards(combatRewards);
      setIsBossRewards(isBoss);
      setIsEliteRewards(isElite);

      // Capture params for reroll generation
      const rerollParams = {
        floor: state.floor,
        currentRoom: state.currentRoom,
        isBoss,
        isElite,
        enemyCount,
        allCards: [...cardDefs.values()],
        seed: state.seed,
        encounterBiome,
        relicIds: state.relicIds,
        unlockedCardIds,
        allyIds: state.allyIds,
        allySlots: state.metaBonuses?.allySlots ?? 0,
        unlockedDifficultyLevelSnapshot:
          state.unlockedDifficultyLevelSnapshot ?? 0,
        defeatedBossId,
        extraCardRewardChoices: state.metaBonuses?.extraCardRewardChoices ?? 0,
        lootLuck: state.metaBonuses?.lootLuck ?? 0,
        selectedDifficultyLevel: state.selectedDifficultyLevel ?? 0,
        unlockedRelicIds,
        runConditionRewardMultiplier,
        isInfiniteMode,
        characterId: state.characterId ?? "scribe",
        deck: state.deck,
        playerCurrentHp: combat.player.currentHp,
        playerMaxHp: combat.player.maxHp,
        recentCardIds,
        encounterRules,
      };
      setRerollGenerator(() => (rerollIndex: number) => {
        const rerollRng = createRNG(
          rerollParams.seed +
            "-rewards-" +
            rerollParams.currentRoom +
            "-reroll-" +
            rerollIndex
        );
        return generateCombatRewards(
          rerollParams.floor,
          rerollParams.currentRoom,
          rerollParams.isBoss,
          rerollParams.isElite,
          rerollParams.enemyCount,
          rerollParams.allCards,
          rerollRng,
          rerollParams.encounterBiome,
          rerollParams.relicIds,
          rerollParams.unlockedCardIds,
          rerollParams.allyIds,
          rerollParams.allySlots,
          rerollParams.unlockedDifficultyLevelSnapshot,
          rerollParams.defeatedBossId,
          rerollParams.extraCardRewardChoices,
          rerollParams.lootLuck,
          rerollParams.selectedDifficultyLevel,
          rerollParams.unlockedRelicIds,
          rerollParams.runConditionRewardMultiplier,
          rerollParams.isInfiniteMode,
          rerollParams.characterId,
          rerollParams.deck,
          rerollParams.playerCurrentHp,
          rerollParams.playerMaxHp,
          0,
          rerollParams.recentCardIds,
          rerollParams.encounterRules
        ).cardChoices;
      });

      dispatch({
        type: "RECORD_REWARD_OFFER",
        payload: {
          key: `${state.floor}:${state.currentRoom}:initial`,
          cards: combatRewards.cardChoices.map((card) => card.id),
          relics: combatRewards.relicChoices.map((relic) => relic.id),
        },
      });
      finishCombat();
      setPhase("REWARDS");
    }

    if (combat.phase === "COMBAT_LOST") {
      onCombatLost();
      if (!defeatSoundPlayedRef.current) {
        defeatSoundPlayedRef.current = true;
        playSound("DEFEAT", 0.8);
      }
      const isScriptedFirstRunDefeat = isFirstRunScriptedEliteRoom(state);

      if (!runEndedRef.current) {
        runEndedRef.current = true;
        if (isScriptedFirstRunDefeat) {
          void (async () => {
            const result = await endRunAction({
              runId: stateRef.current.runId,
              status: "DEFEAT",
              ...buildEndRunPayload(),
              earnedResources: getFirstRunScriptedEndResources(),
              scriptedOutcome: FIRST_RUN_GUIDED_STORY_TUTORIAL_OUTCOME,
            });

            if (result.success) {
              onScriptedFirstRunDefeat();
              return;
            }

            runEndedRef.current = false;
            setPhase("DEFEAT");
          })();
          return;
        }

        void endRunAction({
          runId: stateRef.current.runId,
          status: "DEFEAT",
          ...buildEndRunPayload(),
        }).then((result) => {
          if (result.success) return;
          runEndedRef.current = false;
          if (canRetryEndRun(result))
            retryTimerRef.current = setTimeout(
              () => setDefeatRetry((count) => count + 1),
              END_RUN_RETRY_MS
            );
        });
      }
      setPhase("DEFEAT");
    }
  }, [
    defeatRetry,
    feedbackSettled,
    state,
    dispatch,
    setIsBossRewards,
    setIsEliteRewards,
    setNewBestiaryEntries,
    setRerollGenerator,
    setRewards,
    cardDefs,
    isInfiniteMode,
    buildEndRunPayload,
    queueVictoryRunEnd,
    onCombatLost,
    onScriptedFirstRunDefeat,
    runEndedRef,
    setPhase,
    stateRef,
  ]);
}
