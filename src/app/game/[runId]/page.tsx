"use client";

import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
  useAllyDefinitions,
  useCardDefsMap,
  useEnemyDefinitions,
} from "@/lib/query/hooks/use-game-data";
import { GameProvider, useGame } from "../_providers/game-provider";
import {
  getPendingRewards,
  restoreCombatRewards,
  checkpointRewards,
} from "../_services/reward-checkpoint";
import { useAutoSave } from "../_hooks/use-auto-save";
import { useSavedRun } from "../_hooks/use-saved-run";
import { useActiveRunDuration } from "../_hooks/use-active-run-duration";
import { useCombatTurnFlow } from "../_hooks/use-combat-turn-flow";
import { useCombatOutcome } from "../_hooks/use-combat-outcome";
import { useCombatDebugInfo } from "../_hooks/use-combat-debug-info";
import { useRewardPhaseHandlers } from "../_hooks/use-reward-phase-handlers";
import { useCensorFight } from "../_hooks/use-censor-fight";
import { useRunRoomActions } from "../_hooks/use-run-room-actions";
import { useRunPhaseViewHandlers } from "../_hooks/use-run-phase-view-handlers";
import { useStableSpecialRoomType } from "../_hooks/use-stable-special-room-type";
import { GameLayout } from "../_components/shared/GameLayout";
import { FreeUpgradeModal } from "../_components/shared/FreeUpgradeModal";
import { StartingCardRemovalModal } from "../_components/shared/StartingCardRemovalModal";
import { RunCombat } from "../_components/combat/RunCombat";
import { BossRoomSelector } from "../_components/map/BossRoomSelector";
import { FloorMap } from "../_components/map/FloorMap";
import { RewardScreen } from "../_components/rewards/RewardScreen";
import { useRunOutcomeSummary } from "../_hooks/use-run-outcome-summary";
import {
  type GamePhase,
  canOfferFreeUpgradeAtRunStart,
  getOpeningChoicePhase,
  deriveInitialPhase,
  isRunStartState,
} from "../_services/run-phase";
import type { AllyDefinition, EnemyDefinition } from "@/game/schemas/entities";
import { GAME_CONSTANTS } from "@/game/constants";
import { getCensorDoor, getCensorEnding } from "@/game/engine/censor-fight";
import { getRunBossIds } from "@/game/engine/elite-rules/the-misbound";
import {
  getKeysAfterVictory,
  getKeysDuringRun,
} from "@/game/engine/library-keys";
import { RogueButton } from "@/components/ui/rogue";
import { cn } from "@/lib/utils/cn";
import {
  canRetryEndRun,
  END_RUN_RETRY_MS,
  endRunAction,
} from "../_services/run-save-client";
import type { MerchantVisit } from "@/game/schemas/merchant-checkpoint";
import type { CombatRewards } from "@/game/engine/rewards";
import {
  ATLAS_OF_REALMS_RELIC_ID,
  HUNTERS_SIGNET_RELIC_ID,
  HUNTERS_SIGNET_USED_FLAG,
  hasRunRelicFlag,
} from "@/game/engine/relics";
import {
  getRunConditionById,
  isInfiniteRunConditionId,
} from "@/game/engine/run-conditions";
import { getRunAllies } from "@/game/engine/ally-actions";
import { BIOME_RESOURCE } from "@/game/engine/meta";
import { getEnergyPerTurn } from "@/game/engine/energy-per-turn";
import { isVisitRelicSold } from "@/game/engine/merchant";
import { getFloorFormat, isLastGuardian } from "@/game/engine/floor-format";
import { formatResourceAmount } from "@/lib/i18n/resource-text";
import {
  getCombatBiomeResources,
  getCombatGoldRange,
} from "@/game/engine/rewards";
import type { CardDefinition } from "@/game/schemas/cards";
import { startMusic, stopMusic } from "@/lib/music";
import {
  addEncounteredEnemies,
  getBossRoomIndexForMap,
  getHpAfterHealRoom,
  getHpOnNextFloor,
  isFinalBossRoom,
  isGuaranteedRelicRoom,
  getCardRefusalGold,
} from "@/game/engine/run";
import { localizeAllyName, localizeEnemyName } from "@/lib/i18n/entity-text";
import {
  getFirstRunForcedMapChoiceIndex,
  isFirstRewardOfRun,
  isFirstRunScriptedEliteRoom,
  shouldShowFirstRunMapTutorial,
} from "@/game/engine/first-run-script";
import type { BiomeType } from "@/game/schemas/enums";

const ShopView = dynamic(() =>
  import("../_components/merchant/ShopView").then((m) => m.ShopView)
);
const SpecialRoomView = dynamic(() =>
  import("../_components/special/SpecialRoomView").then(
    (m) => m.SpecialRoomView
  )
);
const BiomeSelectScreen = dynamic(() =>
  import("../_components/biome/BiomeSelectScreen").then(
    (m) => m.BiomeSelectScreen
  )
);
const RunSetupScreen = dynamic(() =>
  import("../_components/run-setup/RunSetupScreen").then(
    (m) => m.RunSetupScreen
  )
);
const PreBossRoomView = dynamic(() =>
  import("../_components/preboss/PreBossRoomView").then(
    (m) => m.PreBossRoomView
  )
);
const RunOutcomeScreen = dynamic(() =>
  import("../_components/run-end/RunOutcomeScreen").then(
    (m) => m.RunOutcomeScreen
  )
);

const CensorFightScreen = dynamic(() =>
  import("../_components/censor/CensorFightScreen").then(
    (m) => m.CensorFightScreen
  )
);
const CensorEpilogue = dynamic(() =>
  import("../_components/censor/CensorEpilogue").then((m) => m.CensorEpilogue)
);
const CensorDoorPanel = dynamic(() =>
  import("../_components/censor/CensorDoor").then((m) => m.CensorDoorPanel)
);

export default function RunPage() {
  const { t } = useTranslation();
  const params = useParams<{ runId: string }>();
  const { data: cardDefsMap, isLoading: cardsLoading } = useCardDefsMap();
  const { data: enemyList, isLoading: enemiesLoading } = useEnemyDefinitions();
  const { data: allyList, isLoading: alliesLoading } = useAllyDefinitions();

  const { data: runData, isLoading: runLoading } = useSavedRun(params.runId);

  const enemyDefs = useMemo(() => {
    if (!enemyList) return new Map<string, EnemyDefinition>();
    return new Map(enemyList.map((e) => [e.id, e]));
  }, [enemyList]);

  const allyDefs = useMemo(() => {
    if (!allyList) return new Map<string, AllyDefinition>();
    return new Map(allyList.map((a) => [a.id, a]));
  }, [allyList]);

  if (cardsLoading || enemiesLoading || alliesLoading || runLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white">
        <p>{t("run.loading")}</p>
      </div>
    );
  }

  if (!runData?.run || !cardDefsMap || cardDefsMap.size === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white">
        <p>{t("run.notFound")}</p>
      </div>
    );
  }

  return (
    <GameProvider
      initialState={runData.run.state}
      cardDefs={cardDefsMap}
      enemyDefs={enemyDefs}
      allyDefs={allyDefs}
    >
      <GameContent
        cardDefs={cardDefsMap}
        enemyDefs={enemyDefs}
        allyDefs={allyDefs}
        isFirstRun={runData.isFirstRun ?? false}
      />
    </GameProvider>
  );
}

function GameContent({
  cardDefs,
  enemyDefs,
  allyDefs,
  isFirstRun,
}: {
  cardDefs: Map<string, CardDefinition>;
  enemyDefs: Map<string, EnemyDefinition>;
  allyDefs: Map<string, AllyDefinition>;
  isFirstRun: boolean;
}) {
  const { t } = useTranslation();
  const { state, dispatch, rng } = useGame();
  const router = useRouter();
  const hasOpeningBiomeChoice =
    isRunStartState(state) && state.pendingBiomeChoices !== null;
  const [phase, setPhase] = useState<GamePhase>(() =>
    deriveInitialPhase(state)
  );
  // Captured at room-entry time so it doesn't flip to false mid-outcome when
  // the event's apply() increments currentRoom (which would cause SpecialRoomView
  // to switch room types while showing the outcome screen).
  const [forceEventWithRelicStable, setForceEventWithRelicStable] = useState(
    () => isGuaranteedRelicRoom(state)
  );
  const initialRewardCheckpoint = useRef(getPendingRewards(state)).current;
  const [rewards, setRewards] = useState<CombatRewards | null>(() =>
    restoreCombatRewards(initialRewardCheckpoint, cardDefs)
  );
  const [isBossRewards, setIsBossRewards] = useState(
    initialRewardCheckpoint?.isBoss ?? false
  );
  const [isEliteRewards, setIsEliteRewards] = useState(
    initialRewardCheckpoint?.isElite ?? false
  );
  const rerollsTotal = (state.metaBonuses?.rewardRerolls ?? 0) + 1;
  const [rerollsRemaining, setRerollsRemaining] = useState(
    initialRewardCheckpoint?.rerollsRemaining ?? rerollsTotal
  );
  const [rerollCounter, setRerollCounter] = useState(
    initialRewardCheckpoint?.rerollCounter ?? 0
  );
  const [rerollGenerator, setRerollGenerator] = useState<
    | ((rerollIndex: number) => import("@/game/schemas/cards").CardDefinition[])
    | null
  >(() =>
    initialRewardCheckpoint
      ? (index: number) =>
          (initialRewardCheckpoint.rerollCardIds[index] ?? []).flatMap((id) =>
            cardDefs.has(id) ? [cardDefs.get(id)!] : []
          )
      : null
  );
  const [firstCombatTutorialDismissed, setFirstCombatTutorialDismissed] =
    useState(false);
  const [firstRewardTutorialDismissed, setFirstRewardTutorialDismissed] =
    useState(false);
  const [bossEncounterOverride, setBossEncounterOverride] = useState<{
    biome: BiomeType;
    bossId: string;
  } | null>(null);
  const [isBossRelicSelectorArmed, setIsBossRelicSelectorArmed] =
    useState(false);
  const [newBestiaryEntries, setNewBestiaryEntries] = useState<string[]>([]);
  const runEndedRef = useRef(false);
  // Always-current ref to avoid stale closures in callbacks
  const stateRef = useRef(state);
  stateRef.current = state;
  const turnFlow = useCombatTurnFlow({ dispatch, stateRef });
  const { cancelEnemyTurnFlow } = turnFlow;
  const isInfiniteMode = isInfiniteRunConditionId(state.selectedRunConditionId);
  const isDevBuild = process.env.NODE_ENV !== "production";
  const isDevToolsEnabled = isDevBuild;
  const showGuidedFirstRunMapTutorial = shouldShowFirstRunMapTutorial(state);
  const forcedFirstRunMapChoiceIndex = getFirstRunForcedMapChoiceIndex(state);
  const isRunOver =
    phase === "VICTORY" || phase === "DEFEAT" || phase === "ABANDONED";
  const { elapsedMs, getCurrentDurationMs, buildStateSnapshot } =
    useActiveRunDuration(state.activePlayMs, isRunOver);
  const buildEndRunPayload = useCallback(() => {
    const known = stateRef.current.encounteredEnemies ?? {};
    const fight = stateRef.current.combat;
    return {
      finalState: buildStateSnapshot({
        ...stateRef.current,
        pendingRewards: undefined,
        merchantCheckpoint: undefined,
      }),
      runDurationMs: getCurrentDurationMs(),
      earnedResources: isInfiniteMode ? {} : stateRef.current.earnedResources,
      startMerchantSpentResources:
        stateRef.current.startMerchantSpentResources ?? {},
      // The fight that ends the run was met too.
      encounteredEnemies: fight ? addEncounteredEnemies(known, fight) : known,
      enemyKillCounts: stateRef.current.enemyKillCounts ?? {},
      deckSnapshot: {
        characterId: stateRef.current.characterId ?? "scribe",
        floor: stateRef.current.floor,
        difficultyLevel: stateRef.current.selectedDifficultyLevel ?? 0,
        biome: stateRef.current.currentBiome,
        deck: stateRef.current.deck,
        relicIds: stateRef.current.relicIds,
        hp: stateRef.current.playerCurrentHp,
        maxHp: stateRef.current.playerMaxHp,
        gold: stateRef.current.gold,
      },
    };
  }, [buildStateSnapshot, getCurrentDurationMs, isInfiniteMode]);

  const newBestiaryEntryNames = useMemo(
    () =>
      newBestiaryEntries.map((enemyId) =>
        localizeEnemyName(enemyId, enemyDefs.get(enemyId)?.name ?? enemyId)
      ),
    [newBestiaryEntries, enemyDefs]
  );

  const initialMerchantCheckpoint = useRef(state.merchantCheckpoint).current;
  const [merchantCheckpoint, setMerchantCheckpoint] = useState(
    state.merchantCheckpoint
  );
  const handleMerchantCheckpoint = useCallback(
    (snapshot: MerchantVisit) => {
      setMerchantCheckpoint({
        ...snapshot,
        floor: state.floor,
        room: state.currentRoom,
      });
    },
    [state.floor, state.currentRoom]
  );
  const autosaveState = useMemo(
    () => ({
      ...state,
      merchantCheckpoint:
        phase === "MERCHANT" &&
        merchantCheckpoint?.floor === state.floor &&
        merchantCheckpoint.room === state.currentRoom
          ? merchantCheckpoint
          : undefined,
      pendingRewards:
        phase === "REWARDS" && rewards
          ? checkpointRewards(
              state,
              rewards,
              isBossRewards,
              isEliteRewards,
              rerollsRemaining,
              rerollCounter,
              rerollGenerator
            )
          : undefined,
    }),
    [
      state,
      phase,
      rewards,
      isBossRewards,
      isEliteRewards,
      rerollsRemaining,
      rerollCounter,
      rerollGenerator,
      merchantCheckpoint,
    ]
  );
  const { saveError, retrySave, saveNow, isSaved } = useAutoSave(
    autosaveState,
    buildStateSnapshot
  );
  /** Leaves only once the run is saved; otherwise the save alert says why. */
  const handleSaveAndQuit = useCallback(async () => {
    if (!(await saveNow())) return false;
    toast.success(t("run.savedAndLeft"));
    router.push("/");
    return true;
  }, [saveNow, router, t]);

  // Music — start/stop based on phase, clean up on unmount
  useEffect(() => {
    if (phase === "COMBAT") {
      const enemies = state.combat?.enemies ?? [];
      const hasBoss = enemies.some((enemy) => enemy.isBoss);
      const hasElite = enemies.some((enemy) => enemy.isElite);
      startMusic(hasBoss ? "boss" : hasElite ? "elite" : "combat");
    } else if (
      phase === "MAP" ||
      phase === "REWARDS" ||
      phase === "MERCHANT" ||
      phase === "SPECIAL" ||
      phase === "PRE_BOSS" ||
      phase === "BIOME_SELECT" ||
      phase === "RUN_SETUP"
    )
      startMusic("map");
    else stopMusic(); // VICTORY or DEFEAT
  }, [phase, state.combat?.enemies]);

  // Determine current room info
  const currentRoomChoices = state.map[state.currentRoom];
  const selectedCurrentRoom =
    currentRoomChoices?.find((room) => room.completed) ?? null;
  const bossRoomIndex = getBossRoomIndexForMap(state.map);
  const plannedBossId = currentRoomChoices?.[0]?.enemyIds?.[0];
  const plannedBossDefinition = plannedBossId
    ? enemyDefs.get(plannedBossId)
    : undefined;
  const bossDefinitionsByBiome = useMemo(() => {
    const grouped = new Map<BiomeType, EnemyDefinition[]>();
    const biomeOrder: BiomeType[] = [
      "LIBRARY",
      "VIKING",
      "GREEK",
      "EGYPTIAN",
      "LOVECRAFTIAN",
      "AZTEC",
      "CELTIC",
      "RUSSIAN",
      "AFRICAN",
    ];

    for (const biome of biomeOrder) {
      grouped.set(biome, []);
    }

    for (const enemy of enemyDefs.values()) {
      if (!enemy.isBoss || enemy.isScriptedOnly) continue;
      grouped.set(enemy.biome, [...(grouped.get(enemy.biome) ?? []), enemy]);
    }

    for (const [biome, bosses] of grouped.entries()) {
      grouped.set(
        biome,
        [...bosses].sort((left, right) => left.name.localeCompare(right.name))
      );
    }

    return grouped;
  }, [enemyDefs]);
  const hasAtlasOfRealms = state.relicIds.includes(ATLAS_OF_REALMS_RELIC_ID);
  const hasExpandedBiomeSelection = hasAtlasOfRealms || isDevToolsEnabled;
  const canUseHuntersSignet =
    state.relicIds.includes(HUNTERS_SIGNET_RELIC_ID) &&
    !hasRunRelicFlag(state, HUNTERS_SIGNET_USED_FLAG);
  const showBossRoomMap =
    phase === "MAP" && state.currentRoom === bossRoomIndex;
  const activeBossRoomSelectorMode: "DEV" | "RELIC" | null =
    showBossRoomMap && isDevToolsEnabled
      ? "DEV"
      : showBossRoomMap && canUseHuntersSignet && isBossRelicSelectorArmed
        ? "RELIC"
        : null;
  const showBossRelicSelectorTrigger =
    showBossRoomMap &&
    !isDevToolsEnabled &&
    canUseHuntersSignet &&
    !isBossRelicSelectorArmed;
  const bossSelectorChoicesByBiome = useMemo(() => {
    if (activeBossRoomSelectorMode === "DEV") return bossDefinitionsByBiome;

    const currentBiomeBosses =
      bossDefinitionsByBiome.get(state.currentBiome) ?? [];
    return new Map<BiomeType, EnemyDefinition[]>([
      [state.currentBiome, currentBiomeBosses],
    ]);
  }, [activeBossRoomSelectorMode, bossDefinitionsByBiome, state.currentBiome]);
  const stableSpecialRoomType = useStableSpecialRoomType(phase, state);

  useEffect(() => {
    if (showBossRoomMap) return;
    setIsBossRelicSelectorArmed(false);
  }, [showBossRoomMap]);

  useEffect(() => {
    if (!activeBossRoomSelectorMode) return;

    setBossEncounterOverride((current) => {
      const preferredBiome =
        activeBossRoomSelectorMode === "RELIC"
          ? state.currentBiome
          : (current?.biome ?? state.currentBiome);
      const normalizedBiome =
        (bossSelectorChoicesByBiome.get(preferredBiome)?.length ?? 0) > 0
          ? preferredBiome
          : state.currentBiome;
      const bossOptions = bossSelectorChoicesByBiome.get(normalizedBiome) ?? [];
      const normalizedBossId =
        bossOptions.find((boss) => boss.id === current?.bossId)?.id ??
        bossOptions.find((boss) => boss.id === plannedBossId)?.id ??
        bossOptions[0]?.id;

      if (!normalizedBossId) return current;
      if (
        current?.biome === normalizedBiome &&
        current?.bossId === normalizedBossId
      ) {
        return current;
      }

      return {
        biome: normalizedBiome,
        bossId: normalizedBossId,
      };
    });
  }, [
    activeBossRoomSelectorMode,
    bossSelectorChoicesByBiome,
    plannedBossId,
    state.currentBiome,
  ]);

  const handleBossBiomeChange = useCallback(
    (biome: BiomeType) => {
      const bossOptions = bossSelectorChoicesByBiome.get(biome) ?? [];
      if (bossOptions.length === 0) return;

      setBossEncounterOverride((current) => ({
        biome,
        bossId:
          bossOptions.find((boss) => boss.id === current?.bossId)?.id ??
          bossOptions[0]!.id,
      }));
    },
    [bossSelectorChoicesByBiome]
  );

  const handleBossChange = useCallback(
    (bossId: string) => {
      setBossEncounterOverride((current) => {
        if (current) return { ...current, bossId };
        return {
          biome: state.currentBiome,
          bossId,
        };
      });
    },
    [state.currentBiome]
  );

  const handleArmBossRelicSelector = useCallback(() => {
    setIsBossRelicSelectorArmed(true);
  }, []);

  const handleCancelBossRelicSelector = useCallback(() => {
    setIsBossRelicSelectorArmed(false);
    setBossEncounterOverride(null);
  }, []);

  const {
    handleSelectRoom,
    handleContinueSetup,
    handlePickBiome,
    handleHeal,
    handleDevSkipToBossRoom,
  } = useRunRoomActions({
    state,
    stateRef,
    currentRoomChoices,
    dispatch,
    setPhase,
    setForceEventWithRelicStable,
    openingChoicePhase: getOpeningChoicePhase(state),
    hasOpeningBiomeChoice,
    bossEncounterOverride:
      activeBossRoomSelectorMode && bossEncounterOverride
        ? {
            ...bossEncounterOverride,
            consumeRunFlag:
              activeBossRoomSelectorMode === "RELIC"
                ? HUNTERS_SIGNET_USED_FLAG
                : undefined,
          }
        : null,
  });

  const [victoryEndPending, setVictoryEndPending] = useState(false);
  const queueVictoryRunEnd = useCallback(() => setVictoryEndPending(true), []);

  useCombatOutcome({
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
    onCombatLost: cancelEnemyTurnFlow,
    onScriptedFirstRunDefeat: () => setPhase("DEFEAT"),
  });

  useEffect(() => {
    if (!victoryEndPending || runEndedRef.current) return;
    runEndedRef.current = true;
    void endRunAction({
      runId: state.runId,
      status: "VICTORY",
      ...buildEndRunPayload(),
    }).then((result) => {
      if (!result.success) runEndedRef.current = false;
      setVictoryEndPending(false);
      if (canRetryEndRun(result))
        window.setTimeout(queueVictoryRunEnd, END_RUN_RETRY_MS);
    });
  }, [victoryEndPending, state, buildEndRunPayload, queueVictoryRunEnd]);

  const saveVictory = useCallback(async () => {
    const result = await endRunAction({
      runId: stateRef.current.runId,
      status: "VICTORY",
      ...buildEndRunPayload(),
    });
    if (result.success) runEndedRef.current = true;
    return result.success;
  }, [buildEndRunPayload]);
  const censor = useCensorFight(state, saveVictory);
  const censorDoor = getCensorDoor(state);
  const isKeyFound = getKeysAfterVictory(state) > getKeysDuringRun(state);

  // After rewards, go back to map — or biome select — or victory
  const {
    handlePickCard,
    handleSkipReward,
    handlePickRelic,
    handlePickAlly,
    handlePickMaxHp,
  } = useRewardPhaseHandlers({
    dispatch,
    rewards,
    isBossRewards,
    hasPendingBiomeChoices: state.pendingBiomeChoices !== null,
    queueVictoryRunEnd,
    setPhase,
    setRewards,
  });

  // Reset reroll state each time a new reward screen opens
  const prevRewardsRef = useRef<CombatRewards | null>(rewards);
  if (rewards !== null && prevRewardsRef.current === null) {
    setRerollsRemaining(rerollsTotal);
    setRerollCounter(0);
  }
  prevRewardsRef.current = rewards;

  const handleRerollCards = useCallback(() => {
    if (!rerollGenerator || rerollsRemaining <= 0) return;
    const newIndex = rerollCounter + 1;
    const newChoices = rerollGenerator(newIndex);
    dispatch({
      type: "RECORD_REWARD_OFFER",
      payload: {
        key: `${state.floor}:${state.currentRoom}:reroll-${newIndex}`,
        cards: newChoices.map((card) => card.id),
        relics: rewards?.relicChoices.map((relic) => relic.id) ?? [],
      },
    });
    setRewards((prev) => (prev ? { ...prev, cardChoices: newChoices } : null));
    setRerollCounter(newIndex);
    setRerollsRemaining((r) => r - 1);
  }, [
    rerollGenerator,
    rerollsRemaining,
    rerollCounter,
    dispatch,
    state.floor,
    state.currentRoom,
    rewards,
  ]);

  const {
    handleEndRun,
    handleAbandonRun,
    handleMerchantBuy,
    handleMerchantReroll,
    handleMerchantRemoveCard,
    handleMerchantLeave,
    handleSpecialUpgrade,
    handleSpecialEventChoice,
    handleSpecialEventCardReward,
    handleSpecialEventContinue,
    handleSpecialEventRelicPick,
    handleSpecialHealRoomBloodPurge,
    handleSpecialEventPurge,
    handleRelicExchange,
    handleSpecialSkip,
    handlePreBossHeal,
    handlePreBossUpgrade,
    handlePreBossFight,
  } = useRunPhaseViewHandlers({
    state,
    stateRef,
    runEndedRef,
    dispatch,
    setPhase,
    buildEndRunPayload,
    pushToRoute: router.push,
    cancelEnemyTurnFlow,
  });

  const {
    storyOutlook,
    defeatCause,
    earnedResourcesSummary,
    earnedResourceMultiplier,
    newlyUnlockedCards,
    newlyUnlockedRelics,
  } = useRunOutcomeSummary({
    state,
    isInfiniteMode,
    cardDefs,
  });
  const runTotals = {
    durationMs: elapsedMs,
    fightsWon: state.analytics?.combatsWon ?? 0,
    currentHp: state.playerCurrentHp,
    maxHp: state.playerMaxHp,
  };
  const { debugEnemySelection, debugDrawInfo } = useCombatDebugInfo({
    isDevBuild: isDevToolsEnabled,
    state,
    enemyDefs,
  });

  /** Library resources of a fight of this floor, as its victory pays them. */
  const getFightResources = (
    isElite: boolean,
    isBoss: boolean,
    isGuardian = false
  ) =>
    getCombatBiomeResources(
      state.currentBiome,
      isElite,
      isBoss,
      state.selectedDifficultyLevel ?? 0,
      state.relicIds,
      getRunConditionById(state.selectedRunConditionId)?.effects
        .combatRewardMultiplier,
      state.canopicProgress,
      getFloorFormat(state.map),
      isGuardian
    )[BIOME_RESOURCE[state.currentBiome]] ?? 0;

  if (phase === "VICTORY" && censor.stage === "FIGHT")
    return <CensorFightScreen run={state} onEnd={censor.end} />;

  return (
    <GameLayout
      elapsedMs={elapsedMs}
      screenKey={phase === "VICTORY" ? censor.stage : phase}
      isLeavingRoom={phase === "REWARDS"}
      onSaveAndQuit={isRunOver ? undefined : handleSaveAndQuit}
      onAbandonRun={handleAbandonRun}
    >
      {saveError && (
        <div
          role="alert"
          className="relative z-50 flex flex-wrap items-center gap-3 border border-amber-500 bg-amber-950 p-3 text-sm text-amber-50"
        >
          <span>{t(`run.saveErrors.${saveError}`)}</span>
          <RogueButton
            htmlType="button"
            className="rounded border px-3 py-2 focus-visible:outline focus-visible:outline-2"
            onClick={() =>
              saveError === "conflict"
                ? window.location.reload()
                : void retrySave()
            }
          >
            {t(saveError === "conflict" ? "run.reloadSave" : "run.retrySave")}
          </RogueButton>
        </div>
      )}
      <div
        key={phase}
        className={cn(
          "flex min-h-0 animate-screen-enter flex-col",
          phase === "COMBAT" && "h-full overflow-hidden"
        )}
      >
        {phase === "MAP" && (
          <>
            {isDevToolsEnabled && state.currentRoom < bossRoomIndex && (
              <div className="mx-auto mb-4 flex w-full max-w-5xl items-center justify-between gap-3 rounded-xl border border-sky-500/20 bg-slate-950/85 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-sky-300/70">
                    {t("map.devShortcut.kicker")}
                  </p>
                  <p className="text-sm text-slate-100">
                    {t("map.devShortcut.subtitle")}
                  </p>
                </div>

                <RogueButton
                  onClick={handleDevSkipToBossRoom}
                  className="!shrink-0"
                >
                  {t("map.devShortcut.action")}
                </RogueButton>
              </div>
            )}

            {showBossRelicSelectorTrigger && (
              <div className="mx-auto mb-4 flex w-full max-w-5xl items-center justify-between gap-3 rounded-xl border border-amber-500/20 bg-stone-950/85 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-amber-400/65">
                    {t("map.relicBossSelector.readyKicker")}
                  </p>
                  <p className="text-sm text-amber-50">
                    {t("map.relicBossSelector.readySubtitle")}
                  </p>
                </div>

                <RogueButton
                  onClick={handleArmBossRelicSelector}
                  className="!shrink-0"
                >
                  {t("map.relicBossSelector.useAction")}
                </RogueButton>
              </div>
            )}

            {activeBossRoomSelectorMode && bossEncounterOverride && (
              <BossRoomSelector
                mode={activeBossRoomSelectorMode}
                currentBiome={state.currentBiome}
                selectedBiome={bossEncounterOverride.biome}
                selectedBossId={bossEncounterOverride.bossId}
                plannedBoss={plannedBossDefinition}
                bossesByBiome={bossSelectorChoicesByBiome}
                allowBiomeChange={activeBossRoomSelectorMode === "DEV"}
                onBiomeChange={handleBossBiomeChange}
                onBossChange={handleBossChange}
              />
            )}

            {activeBossRoomSelectorMode === "RELIC" && (
              <div className="mx-auto mb-4 flex w-full max-w-5xl justify-end">
                <RogueButton
                  onClick={handleCancelBossRelicSelector}
                  type="text"
                  className="!px-4"
                >
                  {t("map.relicBossSelector.cancelAction")}
                </RogueButton>
              </div>
            )}

            <FloorMap
              map={state.map}
              currentRoom={state.currentRoom}
              floor={state.floor}
              currentBiome={state.currentBiome}
              enemyDefs={enemyDefs}
              hpAfterRest={getHpAfterHealRoom(state)}
              playerCurrentHp={state.playerCurrentHp}
              playerMaxHp={state.playerMaxHp}
              getResourceReward={isInfiniteMode ? undefined : getFightResources}
              getGoldRange={(room, isBoss) =>
                getCombatGoldRange({
                  floor: state.floor,
                  room: state.currentRoom,
                  isBoss,
                  isElite: room.isElite ?? false,
                  enemyCount: room.enemyIds?.length ?? 1,
                  relicIds: state.relicIds,
                  rewardMultiplier: getRunConditionById(
                    state.selectedRunConditionId
                  )?.effects.combatRewardMultiplier,
                })
              }
              isLastFight={isFinalBossRoom(state)}
              showFirstMapTutorial={showGuidedFirstRunMapTutorial}
              forcedChoiceIndex={forcedFirstRunMapChoiceIndex}
              onSelectRoom={handleSelectRoom}
            />
          </>
        )}

        {phase === "RUN_SETUP" && (
          <RunSetupScreen
            runState={state}
            cardDefs={cardDefs}
            allyDefs={allyDefs}
            showFirstRunTutorial={isFirstRun}
            onContinue={handleContinueSetup}
          />
        )}

        {phase === "RUN_CARD_REMOVAL" && (
          <StartingCardRemovalModal
            deck={state.deck}
            cardDefs={cardDefs}
            onDone={(cardInstanceId) => {
              dispatch({
                type: "APPLY_STARTING_CARD_REMOVAL",
                payload: { cardInstanceId },
              });
              setPhase(
                canOfferFreeUpgradeAtRunStart(state)
                  ? "RUN_FREE_UPGRADE"
                  : hasOpeningBiomeChoice
                    ? "BIOME_SELECT"
                    : "MAP"
              );
            }}
          />
        )}

        {phase === "RUN_FREE_UPGRADE" && (
          <FreeUpgradeModal
            deck={state.deck}
            cardDefs={cardDefs}
            onUpgrade={(cardInstanceId, branch) => {
              dispatch({
                type: "APPLY_FREE_UPGRADE",
                payload: { cardInstanceId, branch },
              });
              setPhase(hasOpeningBiomeChoice ? "BIOME_SELECT" : "MAP");
            }}
            onSkip={() => {
              setPhase(hasOpeningBiomeChoice ? "BIOME_SELECT" : "MAP");
            }}
          />
        )}

        {phase === "COMBAT" && state.combat && (
          <RunCombat
            turnFlow={turnFlow}
            showFirstCombatTutorial={
              isFirstRun &&
              !firstCombatTutorialDismissed &&
              state.floor === 1 &&
              state.currentRoom === 0
            }
            onDismissFirstCombatTutorial={() =>
              setFirstCombatTutorialDismissed(true)
            }
            onCheatKillEnemy={
              isDevToolsEnabled
                ? (enemyInstanceId) =>
                    dispatch({
                      type: "CHEAT_KILL_ENEMY",
                      payload: { enemyInstanceId },
                    })
                : undefined
            }
            shouldAutoLoseFirstRunElite={isFirstRunScriptedEliteRoom(state)}
            debugEnemySelection={debugEnemySelection ?? undefined}
            debugDrawInfo={debugDrawInfo ?? undefined}
          />
        )}

        {phase === "REWARDS" && rewards && (
          <RewardScreen
            gold={rewards.gold}
            energyPerTurn={getEnergyPerTurn(state)}
            cardChoices={rewards.cardChoices}
            biomeResources={rewards.biomeResources}
            relicChoices={rewards.relicChoices}
            allyChoices={rewards.allyChoices}
            bossMaxHpBonus={rewards.bossMaxHpBonus}
            isBoss={isBossRewards}
            isElite={isEliteRewards}
            newBestiaryNames={newBestiaryEntryNames}
            fallenAllyNames={(state.combat ? getRunAllies(state.combat) : [])
              .filter((ally) => ally.currentHp <= 0)
              .map((ally) => localizeAllyName(ally.definitionId, ally.name))}
            foundItemId={rewards.usableItemDropDefinitionId}
            showFirstRewardTutorial={
              isFirstRun &&
              !firstRewardTutorialDismissed &&
              isFirstRewardOfRun(state)
            }
            onDismissFirstRewardTutorial={() =>
              setFirstRewardTutorialDismissed(true)
            }
            onPickCard={handlePickCard}
            onPickRelic={handlePickRelic}
            onPickAlly={handlePickAlly}
            onPickMaxHp={handlePickMaxHp}
            onSkip={handleSkipReward}
            cardRefusalGold={getCardRefusalGold(state)}
            rerollsRemaining={isBossRewards ? undefined : rerollsRemaining}
            onRerollCards={isBossRewards ? undefined : handleRerollCards}
          />
        )}

        {phase === "MERCHANT" && (
          <ShopView
            initialCheckpoint={
              initialMerchantCheckpoint?.floor === state.floor &&
              initialMerchantCheckpoint.room === state.currentRoom
                ? initialMerchantCheckpoint
                : undefined
            }
            onCheckpointChange={handleMerchantCheckpoint}
            energyPerTurn={getEnergyPerTurn(state)}
            floor={state.floor}
            gold={state.gold}
            playerCurrentHp={state.playerCurrentHp}
            relicIds={state.relicIds}
            playerMaxHp={state.playerMaxHp}
            unlockedCardIds={state.unlockedCardIds}
            unlockedRelicIds={state.unlockedRelicIds ?? []}
            unlockedDifficultyLevelSnapshot={
              state.unlockedDifficultyLevelSnapshot ?? 0
            }
            selectedDifficultyLevel={state.selectedDifficultyLevel ?? 0}
            relicDiscount={state.metaBonuses?.relicDiscount ?? 0}
            characterId={state.characterId ?? "scribe"}
            cardDefs={cardDefs}
            rng={rng}
            deck={state.deck}
            usableItems={state.usableItems ?? []}
            usableItemCapacity={
              state.usableItemCapacity ?? GAME_CONSTANTS.MAX_USABLE_ITEMS
            }
            rerollCount={state.merchantRerollCount ?? 0}
            purgesBought={state.merchantPurgesBought ?? 0}
            metaBonuses={state.metaBonuses}
            allyIds={state.allyIds ?? []}
            allySlots={state.metaBonuses?.allySlots ?? 0}
            oneRelicPerVisit={
              getFloorFormat(state.map).oneRelicPerMerchantVisit
            }
            visitRelicSold={isVisitRelicSold(state)}
            onBuy={handleMerchantBuy}
            onReroll={handleMerchantReroll}
            onRemoveCard={handleMerchantRemoveCard}
            onLeave={handleMerchantLeave}
          />
        )}

        {phase === "SPECIAL" && (
          <SpecialRoomView
            playerCurrentHp={state.playerCurrentHp}
            playerMaxHp={state.playerMaxHp}
            gold={state.gold}
            deck={state.deck}
            cardDefs={cardDefs}
            rng={rng}
            difficultyLevel={state.selectedDifficultyLevel ?? 0}
            forceEventWithRelic={forceEventWithRelicStable}
            forcedRoomType={
              stableSpecialRoomType ?? selectedCurrentRoom?.specialType
            }
            runState={state}
            onHeal={handleHeal}
            onUpgrade={handleSpecialUpgrade}
            onHealRoomBloodPurge={handleSpecialHealRoomBloodPurge}
            onPurgeCard={handleSpecialEventPurge}
            onEventChoice={handleSpecialEventChoice}
            onPickCardReward={handleSpecialEventCardReward}
            onEventContinue={handleSpecialEventContinue}
            onEventRelicPick={handleSpecialEventRelicPick}
            onRelicExchange={handleRelicExchange}
            onSkip={handleSpecialSkip}
          />
        )}

        {phase === "PRE_BOSS" && (
          <PreBossRoomView
            playerCurrentHp={state.playerCurrentHp}
            playerMaxHp={state.playerMaxHp}
            relicIds={state.relicIds}
            deck={state.deck}
            cardDefs={cardDefs}
            hasToughGuardians={getFloorFormat(state.map).hasToughGuardians}
            guardianResources={
              !isInfiniteMode && isLastGuardian(state)
                ? formatResourceAmount(
                    t,
                    BIOME_RESOURCE[state.currentBiome],
                    getFightResources(true, false, true)
                  )
                : undefined
            }
            onHeal={handlePreBossHeal}
            onUpgrade={handlePreBossUpgrade}
            onFight={handlePreBossFight}
          />
        )}

        {phase === "BIOME_SELECT" && state.pendingBiomeChoices && (
          <BiomeSelectScreen
            choices={
              hasExpandedBiomeSelection
                ? [...GAME_CONSTANTS.ALL_BIOMES]
                : state.pendingBiomeChoices
            }
            clearedFloor={hasOpeningBiomeChoice ? null : state.floor}
            totalFloors={isInfiniteMode ? null : GAME_CONSTANTS.MAX_FLOORS}
            healedHp={
              hasOpeningBiomeChoice
                ? 0
                : getHpOnNextFloor(state) - state.playerCurrentHp
            }
            isSaved={isSaved}
            onSaveAndQuit={saveError ? undefined : handleSaveAndQuit}
            onChoose={handlePickBiome}
          />
        )}

        {phase === "VICTORY" && censor.stage === "EPILOGUE" && censor.fight && (
          <CensorEpilogue
            won={censor.fight.won}
            ending={getCensorEnding(state)}
            difficulty={state.selectedDifficultyLevel ?? 0}
            bossIds={getRunBossIds(state)}
            onContinue={censor.close}
          />
        )}

        {phase === "VICTORY" && censor.stage !== "EPILOGUE" && (
          <RunOutcomeScreen
            status="VICTORY"
            door={
              censorDoor !== "NONE" && (
                <CensorDoorPanel
                  door={censorDoor}
                  run={state}
                  fight={censor.fight}
                  difficulty={state.selectedDifficultyLevel ?? 0}
                  onEnter={censor.enter}
                />
              )
            }
            hasDoorNews={
              censorDoor !== "NONE" &&
              !censor.fight &&
              (censorDoor === "OPEN" || isKeyFound)
            }
            realm={state.currentBiome}
            floor={state.floor}
            currentRoom={state.currentRoom}
            totalRooms={state.map.length}
            gold={state.gold}
            deckSize={state.deck.length}
            relicCount={state.relicIds.length}
            difficultyLevel={state.selectedDifficultyLevel}
            {...runTotals}
            earnedResourcesSummary={earnedResourcesSummary}
            earnedResourceMultiplier={earnedResourceMultiplier}
            newlyUnlockedCards={newlyUnlockedCards}
            newlyUnlockedRelics={newlyUnlockedRelics}
            storyOutlook={storyOutlook}
            newBestiaryNames={newBestiaryEntryNames}
            onBackToLibrary={() => handleEndRun("VICTORY")}
            onNewRun={() => handleEndRun("VICTORY", "/game")}
          />
        )}

        {phase === "DEFEAT" && (
          <RunOutcomeScreen
            status="DEFEAT"
            realm={state.currentBiome}
            floor={state.floor}
            currentRoom={state.currentRoom}
            totalRooms={state.map.length}
            gold={state.gold}
            deckSize={state.deck.length}
            relicCount={state.relicIds.length}
            difficultyLevel={state.selectedDifficultyLevel}
            {...runTotals}
            earnedResourcesSummary={earnedResourcesSummary}
            earnedResourceMultiplier={earnedResourceMultiplier}
            newlyUnlockedCards={newlyUnlockedCards}
            newlyUnlockedRelics={newlyUnlockedRelics}
            storyOutlook={storyOutlook}
            newBestiaryNames={newBestiaryEntryNames}
            defeatCause={defeatCause}
            defeatEncounterType={
              state.currentRoom === state.map.length - 1
                ? "BOSS"
                : state.map[state.currentRoom]?.some(
                      (room) => room.completed && room.isElite
                    ) || isFirstRunScriptedEliteRoom(state)
                  ? "ELITE"
                  : "NORMAL"
            }
            onBackToLibrary={() => handleEndRun("DEFEAT")}
            onNewRun={() => handleEndRun("DEFEAT", "/game")}
          />
        )}

        {phase === "ABANDONED" && (
          <RunOutcomeScreen
            status="ABANDONED"
            realm={state.currentBiome}
            floor={state.floor}
            currentRoom={state.currentRoom}
            totalRooms={state.map.length}
            gold={state.gold}
            deckSize={state.deck.length}
            relicCount={state.relicIds.length}
            difficultyLevel={state.selectedDifficultyLevel}
            {...runTotals}
            earnedResourcesSummary={earnedResourcesSummary}
            earnedResourceMultiplier={earnedResourceMultiplier}
            newlyUnlockedCards={newlyUnlockedCards}
            newlyUnlockedRelics={newlyUnlockedRelics}
            storyOutlook={storyOutlook}
            onBackToLibrary={() => handleEndRun("ABANDONED", "/library")}
            onNewRun={() => handleEndRun("ABANDONED", "/game")}
          />
        )}
      </div>
    </GameLayout>
  );
}
