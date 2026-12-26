"use client";

import { CombatFeedbackLayer } from "./combat-feedback-layer";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CombatState } from "@/game/schemas/combat-state";
import type { CardDefinition } from "@/game/schemas/cards";
import type { EnemyDefinition, AllyDefinition } from "@/game/schemas/entities";
import type { InkPowerType, BiomeType } from "@/game/schemas/enums";
import type {
  UsableItemDefinition,
  UsableItemInstance,
} from "@/game/schemas/items";
import { CombatPlayerZone } from "./combat-player-zone";
import { FirstCombatTutorialOverlay } from "./first-combat-tutorial";
import { localizeCardName } from "@/lib/i18n/card-text";
import { CombatBattlefield } from "./combat-battlefield";
import { CombatTargetPrompts } from "./combat-target-prompts";
import { RewriteGuide } from "./RewriteGuide";
import { RewritePanel } from "./RewritePanel";
import { useRewriteGuide } from "./use-rewrite-guide";
import { useCombatVisualEffects } from "./use-combat-visual-effects";
import { useFirstCombatTutorial } from "./use-first-combat-tutorial";
import { useCombatInteractions } from "./use-combat-interactions";
import { shouldHideEnemyIntent } from "@/game/engine/difficulty";
import { buildCardDamagePreview } from "@/game/engine/card-damage-preview";
import { getCardPlayDetails } from "@/game/engine/cards";
import {
  MobileInkPanelOverlay,
  MobileInventoryPanelOverlay,
} from "./combat-mobile-drawers";
import { CombatMobileInfoPanel } from "./combat-mobile-info-panel";
import { CombatOverlays } from "./combat-overlays";
import { forecastEnemyTurn } from "@/game/engine/enemy-turn-forecast";
import { applyRelicsOnTurnEnd, MARGIN_TABS_ID } from "@/game/engine/relics";
import {
  getArchivistEffectiveCardDefinition,
  getArchivistEffectiveUpgradeState,
} from "@/game/engine/archivist";
import { useTranslation } from "react-i18next";
import { localizeEnemyName } from "@/lib/i18n/entity-text";
import { useGame } from "@/app/game/_providers/game-provider";
import { GAME_CONSTANTS } from "@/game/constants";
import { useWakeLock } from "@/app/game/_hooks/use-wake-lock";
import {
  getFirstInkedCardInHand,
  getInkedCardTotalInkCost,
} from "@/game/engine/first-combat-tutorial";
import { canRewriteAnAttack } from "@/game/engine/intent-rewrite";
import { scaleCombatDelay } from "@/lib/combat-speed";
import { useForecastVisible } from "@/lib/forecast-preference";

function getAoeHitColor(def: CardDefinition): string {
  const tags = def.archetypeTags ?? [];
  if (tags.includes("BLEED")) return "rgba(244,63,94,0.60)";
  if (tags.includes("POISON")) return "rgba(132,204,22,0.55)";
  const hasVulnerable = def.effects.some(
    (e) => e.type === "APPLY_DEBUFF" && e.buff === "VULNERABLE"
  );
  if (hasVulnerable) return "rgba(245,158,11,0.52)";
  return "rgba(251,146,60,0.55)";
}

interface CombatViewProps {
  combat: CombatState;
  cardDefs: Map<string, CardDefinition>;
  enemyDefs: Map<string, EnemyDefinition>;
  allyDefs: Map<string, AllyDefinition>;
  onPlayCard: (
    instanceId: string,
    targetId: string | null,
    useInked: boolean
  ) => void;
  onEndTurn: () => void;
  onUseItem: (itemInstanceId: string, targetId: string | null) => void;
  onUseInkPower: (power: InkPowerType, targetId: string | null) => void;
  onResolveHandOverflowExhaust: (cardInstanceId: string) => void;
  usableItems: UsableItemInstance[];
  usableItemDefs: Map<string, UsableItemDefinition>;
  onCheatKillEnemy?: (enemyInstanceId: string) => void;
  actingEnemyId?: string | null;
  attackingEnemyId?: string | null;
  unlockedInkPowers?: InkPowerType[];
  isDiscarding?: boolean;
  isResolvingEndTurn?: boolean;
  attackBonus?: number;
  biome?: BiomeType;
  showFirstCombatTutorial?: boolean;
  onDismissFirstCombatTutorial?: () => void;
  shouldAutoLoseFirstRunElite?: boolean;
  debugEnemySelection?: {
    floor: number;
    room: number;
    biome: string;
    plannedEnemyIds: string[];
    activeEnemies: Array<{
      instanceId: string;
      definitionId: string;
      biome: string;
      role: string;
      hasDisruption: boolean;
    }>;
    hasThematicUnit: boolean;
  };
  debugDrawInfo?: {
    drawCount: number;
    handSize: number;
    maxHandSize: number;
    pendingOverflow: number;
    history: Array<{
      turnNumber: number;
      phase:
        | "PLAYER_TURN"
        | "ALLIES_ENEMIES_TURN"
        | "COMBAT_WON"
        | "COMBAT_LOST";
      source: "PLAYER" | "ENEMY" | "SYSTEM";
      reason: string;
      requested: number;
      movedToHand: number;
      movedToDiscard: number;
      exhaustedOverflow: number;
      handBefore: number;
      handAfter: number;
      pendingOverflowAfter: number;
    }>;
  };
}

export function CombatView({
  combat,
  cardDefs,
  enemyDefs,
  allyDefs,
  onPlayCard,
  onEndTurn,
  onUseItem,
  onUseInkPower,
  onResolveHandOverflowExhaust,
  usableItems,
  usableItemDefs,
  onCheatKillEnemy,
  actingEnemyId = null,
  attackingEnemyId = null,
  unlockedInkPowers,
  isDiscarding = false,
  isResolvingEndTurn = false,
  attackBonus = 0,
  biome = "LIBRARY",
  showFirstCombatTutorial = false,
  onDismissFirstCombatTutorial,
  shouldAutoLoseFirstRunElite: _shouldAutoLoseFirstRunElite = false,
  debugEnemySelection: _debugEnemySelection,
  debugDrawInfo: _debugDrawInfo,
}: CombatViewProps) {
  const { t } = useTranslation();
  const { dispatch, state: runState } = useGame();

  const drawBtnRef = useRef<HTMLButtonElement>(null);
  const discardBtnRef = useRef<HTMLButtonElement>(null);
  const enemyRowRef = useRef<HTMLDivElement>(null);
  const [aoeFlashMap, setAoeFlashMap] = useState<
    Map<string, { delay: number; color: string }>
  >(new Map());
  const aoeFlashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (aoeFlashTimerRef.current) clearTimeout(aoeFlashTimerRef.current);
    };
  }, []);

  const getEnemyDisplayName = useCallback(
    (enemy: CombatState["enemies"][number]) => {
      const fallbackName =
        enemyDefs.get(enemy.definitionId)?.name ??
        enemy.name ??
        enemy.definitionId;
      return localizeEnemyName(enemy.definitionId, fallbackName);
    },
    [enemyDefs]
  );

  const isPlayerTurn = combat.phase === "PLAYER_TURN";
  useWakeLock(combat.phase !== "COMBAT_WON" && combat.phase !== "COMBAT_LOST");
  const pendingHandOverflowExhaust = Math.max(
    0,
    combat.pendingHandOverflowExhaust ?? 0
  );
  const isResolvingHandOverflow = pendingHandOverflowExhaust > 0;
  const canAct =
    isPlayerTurn &&
    !isResolvingEndTurn &&
    !isDiscarding &&
    !isResolvingHandOverflow;

  const {
    firstCombatTutorialStepIndex,
    furthestFirstCombatTutorialStepIndex,
    firstCombatTutorialCurrentStep,
    firstCombatTutorialTotalSteps,
    isFirstCombatTutorialVisible,
    isLastFirstCombatTutorialStep,
    isArmorTutorialStep,
    isCardsTutorialStep,
    isEnergyTutorialStep,
    isIncomingDamageTutorialStep,
    isInkTutorialStep,
    isInkPowersTutorialStep,
    isInkedCardTutorialStep,
    isDeckCycleTutorialStep,
    isEndTurnTutorialStep,
    dismissFirstCombatTutorial,
    handleFirstCombatTutorialNext,
    handleFirstCombatTutorialPrevious,
  } = useFirstCombatTutorial({
    showFirstCombatTutorial,
    onDismissFirstCombatTutorial,
    completedPower:
      combat.inkPowerUsedThisTurn ||
      Object.values(combat.analyticsInkPowerUses ?? {}).some(
        (count) => count > 0
      ),
    completedInkedCard: (combat.analyticsInkedCardsPlayed ?? 0) > 0,
    completedTurn: combat.turnNumber > 1,
  });

  const tutorialInkedCard = useMemo(
    () => getFirstInkedCardInHand(combat, cardDefs),
    [combat, cardDefs]
  );
  const tutorialInkedCardId = tutorialInkedCard?.instanceId ?? null;
  const tutorialInkedCardInkCost = useMemo(
    () =>
      tutorialInkedCard
        ? getInkedCardTotalInkCost(tutorialInkedCard, cardDefs)
        : 0,
    [tutorialInkedCard, cardDefs]
  );
  const tutorialPrimaryInkPower = unlockedInkPowers?.[0] ?? null;
  const interactionCanAct =
    canAct &&
    (!isFirstCombatTutorialVisible ||
      isInkPowersTutorialStep ||
      isInkedCardTutorialStep);
  const disableCardInteractions =
    isFirstCombatTutorialVisible && !isInkedCardTutorialStep;
  const allowedInkPowers = !isFirstCombatTutorialVisible
    ? null
    : isInkPowersTutorialStep && tutorialPrimaryInkPower
      ? [tutorialPrimaryInkPower]
      : [];
  const canUseItems = canAct && !isFirstCombatTutorialVisible;
  const canEndTurn =
    canAct && (!isFirstCombatTutorialVisible || isEndTurnTutorialStep);
  const hasAlreadyAdvancedPastCurrentTutorialStep =
    firstCombatTutorialStepIndex < furthestFirstCombatTutorialStepIndex;
  const isFirstCombatTutorialNextDisabled =
    (isInkPowersTutorialStep ||
      isInkedCardTutorialStep ||
      isEndTurnTutorialStep) &&
    !hasAlreadyAdvancedPastCurrentTutorialStep;

  const canPlayFreely = canAct && !isFirstCombatTutorialVisible;
  const rewriteGuide = useRewriteGuide(
    canPlayFreely && canRewriteAnAttack(combat, enemyDefs)
  );
  const [rewritePage, setRewritePage] = useState<"closed" | "open" | "guided">(
    "closed"
  );

  const handleTutorialPlayCard = useCallback(
    (instanceId: string, targetId: string | null, useInked: boolean) => {
      // Detect AOE card and trigger staggered hit flash before state update
      const cardInst = combat.hand.find((c) => c.instanceId === instanceId);
      const rawDef = cardInst ? cardDefs.get(cardInst.definitionId) : undefined;
      const effectiveDef =
        cardInst && rawDef
          ? getArchivistEffectiveCardDefinition(combat, instanceId, rawDef)
          : rawDef;
      if (effectiveDef?.targeting === "ALL_ENEMIES") {
        const liveEnemies = combat.enemies.filter((e) => e.currentHp > 0);
        if (liveEnemies.length >= 2) {
          const hitColor = getAoeHitColor(effectiveDef);
          const newMap = new Map<string, { delay: number; color: string }>();
          liveEnemies.forEach((e, i) =>
            newMap.set(e.instanceId, {
              delay: scaleCombatDelay(i * 80),
              color: hitColor,
            })
          );
          setAoeFlashMap(newMap);
          if (aoeFlashTimerRef.current) clearTimeout(aoeFlashTimerRef.current);
          aoeFlashTimerRef.current = setTimeout(
            () =>
              setAoeFlashMap(
                new Map<string, { delay: number; color: string }>()
              ),
            scaleCombatDelay(liveEnemies.length * 80 + 350)
          );
        }
      }

      if (!isFirstCombatTutorialVisible) {
        onPlayCard(instanceId, targetId, useInked);
        return;
      }

      if (!isInkedCardTutorialStep) return;
      if (!useInked) return;
      if (tutorialInkedCardId && instanceId !== tutorialInkedCardId) return;

      onPlayCard(instanceId, targetId, true);
      handleFirstCombatTutorialNext();
    },
    [
      combat,
      cardDefs,
      isFirstCombatTutorialVisible,
      isInkedCardTutorialStep,
      tutorialInkedCardId,
      onPlayCard,
      handleFirstCombatTutorialNext,
    ]
  );

  const handleTutorialUseInkPower = useCallback(
    (power: InkPowerType, targetId: string | null) => {
      if (!isFirstCombatTutorialVisible) {
        onUseInkPower(power, targetId);
        return;
      }

      if (!isInkPowersTutorialStep) return;
      if (!tutorialPrimaryInkPower || power !== tutorialPrimaryInkPower) return;

      onUseInkPower(power, targetId);
      handleFirstCombatTutorialNext();
    },
    [
      isFirstCombatTutorialVisible,
      isInkPowersTutorialStep,
      tutorialPrimaryInkPower,
      onUseInkPower,
      handleFirstCombatTutorialNext,
    ]
  );

  const handleTutorialEndTurn = useCallback(() => {
    if (isFirstCombatTutorialVisible && !isEndTurnTutorialStep) return;
    if (isFirstCombatTutorialVisible) {
      dismissFirstCombatTutorial();
    }
    onEndTurn();
  }, [
    isFirstCombatTutorialVisible,
    isEndTurnTutorialStep,
    dismissFirstCombatTutorial,
    onEndTurn,
  ]);

  const {
    selectedCardId,
    selectedUsableItemId,
    pendingInked,
    openPile,
    pendingDiscardTargetInkPower,
    isSelectingRewriteTarget,
    pendingEnemyTargetInkPower,
    isSelectingCheatKillTarget,
    mobileInfoPanel,
    mobileInkPanelOpen,
    mobileInventoryPanelOpen,
    playingCardId,
    selectedDef,
    selectedUsableItemDef,
    needsTarget,
    needsItemEnemyTarget,
    aimingAtEnemy,
    selectingAllyTarget,
    selfCanRetargetToAlly,
    pileTitle,
    pileCards,
    handleEnemyClick,
    handleMobileEnemyPress,
    handleAllyClick,
    handleMobileAllyPress,
    handlePlayCard,
    handleDoublePlayCard,
    handleUseItemClick,
    handleOpenDrawPile,
    handleOpenDiscardPile,
    handleOpenExhaustPile,
    handleToggleCheatKill,
    handleUseInkPower,
    closePileOverlay,
    handleGlobalClick,
    closeMobileInfoPanel,
    inspectMobileEntity,
    handleMobilePlayerPress,
    handlePlayerClick,
    canTargetPlayer,
    closeMobileInkPanel,
    closeMobileInventoryPanel,
    handleMobileInkPowerUse,
    handleMobileInventoryItemUse,
    resetInteractionState,
  } = useCombatInteractions({
    combat,
    cardDefs,
    usableItems,
    usableItemDefs,
    onPlayCard: handleTutorialPlayCard,
    onUseItem,
    onUseInkPower: handleTutorialUseInkPower,
    onCheatKillEnemy,
    canAct: interactionCanAct,
  });

  useEffect(() => {
    if (!isFirstCombatTutorialVisible) return;

    dispatch({
      type: "SYNC_FIRST_COMBAT_TUTORIAL_STATE",
      payload: {
        ensureInkedCardInHand: true,
        minimumInkCurrent: isInkPowersTutorialStep
          ? tutorialPrimaryInkPower
            ? GAME_CONSTANTS.INK_POWER_COSTS[tutorialPrimaryInkPower]
            : 0
          : isInkedCardTutorialStep
            ? tutorialInkedCardInkCost
            : undefined,
      },
    });
  }, [
    dispatch,
    isFirstCombatTutorialVisible,
    isInkPowersTutorialStep,
    tutorialPrimaryInkPower,
    isInkedCardTutorialStep,
    tutorialInkedCardInkCost,
  ]);

  useEffect(() => {
    if (!isFirstCombatTutorialVisible) return;
    resetInteractionState();
  }, [
    isFirstCombatTutorialVisible,
    firstCombatTutorialCurrentStep,
    resetInteractionState,
  ]);

  const incomingDamageByEnemyId = useMemo(() => {
    if (!selectedDef || !selectedCardId) return new Map<string, number>();
    const selectedCard =
      combat.hand.find((card) => card.instanceId === selectedCardId) ?? null;
    if (!selectedCard) return new Map<string, number>();

    const effectiveDefinition = getArchivistEffectiveCardDefinition(
      combat,
      selectedCardId,
      selectedDef
    );
    const effectiveUpgraded = getArchivistEffectiveUpgradeState(
      combat,
      selectedCardId,
      selectedCard.upgraded
    );

    const preview = getCardPlayDetails(
      combat,
      effectiveDefinition,
      effectiveUpgraded,
      pendingInked,
      attackBonus,
      selectedCard.upgradeBranch ?? "A"
    );
    return buildCardDamagePreview({
      combat,
      cardInstanceId: selectedCardId,
      targeting: preview.effectiveTargeting,
      useInked: pendingInked,
      attackBonus,
      cardDefs,
    });
  }, [
    selectedDef,
    selectedCardId,
    combat,
    pendingInked,
    attackBonus,
    cardDefs,
  ]);

  const allySlots = useMemo(
    () => Array.from({ length: 3 }, (_, index) => combat.allies[index] ?? null),
    [combat.allies]
  );
  const enemySlots = useMemo(
    () =>
      Array.from({ length: 4 }, (_, index) => combat.enemies[index] ?? null),
    [combat.enemies]
  );
  const hasMarginTabs = runState.relicIds.includes(MARGIN_TABS_ID);
  // Use the same order as the engine for Block from multiple end-turn relics.
  const projectedCombat = useMemo(
    () =>
      isPlayerTurn && hasMarginTabs
        ? applyRelicsOnTurnEnd(combat, runState.relicIds)
        : combat,
    [combat, hasMarginTabs, isPlayerTurn, runState.relicIds]
  );
  // The player may prefer to do the math; the tutorial still points at it.
  const forecastVisible = useForecastVisible() || isIncomingDamageTutorialStep;
  const incomingDamage = useMemo(
    () =>
      combat.phase === "PLAYER_TURN" && forecastVisible
        ? forecastEnemyTurn({
            combat,
            relicIds: runState.relicIds,
            enemyDefs,
            allyDefs,
            isIntentHidden: (enemy) =>
              shouldHideEnemyIntent(
                combat.difficultyLevel ?? 0,
                combat.turnNumber,
                enemy,
                { playerHand: combat.hand }
              ),
          })
        : {
            player: { total: 0, hpLoss: 0 },
            allies: {},
            hasHiddenIntent: false,
          },
    [combat, forecastVisible, runState.relicIds, enemyDefs, allyDefs]
  );

  const {
    newlySummonedIds,
    summonAnnouncement,
    reshuffleFx,
    reshuffleCards,
    playerHit,
    bgFailed,
    setBgFailed,
    avatarFailed,
    setAvatarFailed,
    enemyArtFailures,
    markEnemyArtFailure,
  } = useCombatVisualEffects({
    combat,
    actingEnemyId,
    drawBtnRef,
    discardBtnRef,
    getEnemyDisplayName,
  });

  let turnBadgeClass = "bg-slate-700 text-slate-400";
  if (isPlayerTurn) turnBadgeClass = "bg-emerald-900/80 text-emerald-300";
  else if (combat.phase === "ALLIES_ENEMIES_TURN")
    turnBadgeClass = "bg-red-900/80 text-red-300";
  else if (combat.phase === "COMBAT_WON")
    turnBadgeClass = "bg-yellow-900/80 text-yellow-300";
  else if (combat.phase === "COMBAT_LOST")
    turnBadgeClass = "bg-red-900/80 text-red-300";

  const turnLabel = t(
    {
      PLAYER_TURN: "combat.yourTurn",
      ALLIES_ENEMIES_TURN: "combat.enemyTurn",
      COMBAT_WON: "combat.won",
      COMBAT_LOST: "combat.lost",
    }[combat.phase]
  );

  return (
    <div
      data-tutorial-step={
        isFirstCombatTutorialVisible
          ? firstCombatTutorialCurrentStep
          : undefined
      }
      className="combat-view relative flex h-full min-h-0 flex-col overflow-hidden"
      onClick={handleGlobalClick}
    >
      <FirstCombatTutorialOverlay
        isVisible={isFirstCombatTutorialVisible}
        currentStep={firstCombatTutorialCurrentStep}
        stepIndex={firstCombatTutorialStepIndex}
        totalSteps={firstCombatTutorialTotalSteps}
        isLastStep={isLastFirstCombatTutorialStep}
        isNextDisabled={isFirstCombatTutorialNextDisabled}
        explanationValues={{
          power: tutorialPrimaryInkPower
            ? t(`inkGauge.powers.${tutorialPrimaryInkPower}.label`)
            : "",
          card:
            tutorialInkedCard && cardDefs.get(tutorialInkedCard.definitionId)
              ? localizeCardName(
                  cardDefs.get(tutorialInkedCard.definitionId)!,
                  t
                )
              : "",
        }}
        actionLabel={
          isInkPowersTutorialStep
            ? t("combat.firstCombatTutorial.openPowers")
            : isInkedCardTutorialStep
              ? t("combat.firstCombatTutorial.findCard")
              : isEndTurnTutorialStep
                ? t("combat.endTurn")
                : undefined
        }
        onAction={
          isInkPowersTutorialStep
            ? () => {
                if (window.matchMedia("(max-width: 1023px)").matches)
                  window.dispatchEvent(
                    new CustomEvent("game:mobile-combat-action", {
                      detail: { action: "open-ink" },
                    })
                  );
                else
                  document
                    .querySelector<HTMLElement>("[data-tutorial-power]")
                    ?.focus();
              }
            : isInkedCardTutorialStep
              ? () => {
                  const card = Array.from(
                    document.querySelectorAll<HTMLElement>(
                      '[data-tutorial-ink-card="true"]'
                    )
                  ).find((el) => el.getBoundingClientRect().width > 0);
                  card?.scrollIntoView({
                    block: "nearest",
                    inline: "center",
                    behavior: "instant",
                  });
                  card
                    ?.querySelector<HTMLButtonElement>(
                      ".mobile-card-actions button:last-child"
                    )
                    ?.focus({ preventScroll: true });
                }
              : isEndTurnTutorialStep
                ? handleTutorialEndTurn
                : undefined
        }
        onSkip={dismissFirstCombatTutorial}
        onPrevious={handleFirstCombatTutorialPrevious}
        onNext={handleFirstCombatTutorialNext}
      />
      {rewriteGuide.isVisible && (
        <RewriteGuide
          onLater={rewriteGuide.markSeen}
          onTry={() => {
            rewriteGuide.markSeen();
            setRewritePage("guided");
          }}
        />
      )}
      <CombatFeedbackLayer combat={combat} />
      <CombatBattlefield
        characterId={runState.characterId}
        biome={biome}
        bgFailed={bgFailed}
        onBackgroundError={() => setBgFailed(true)}
        turnNumber={combat.turnNumber}
        turnBadgeClass={turnBadgeClass}
        turnLabel={turnLabel}
        summonAnnouncement={summonAnnouncement}
        enemyRowRef={enemyRowRef}
        combat={combat}
        allyDefs={allyDefs}
        enemyDefs={enemyDefs}
        selectingEnemyTarget={aimingAtEnemy}
        selectingAllyTarget={selectingAllyTarget}
        selfCanRetargetToAlly={selfCanRetargetToAlly}
        actingEnemyId={actingEnemyId}
        attackingEnemyId={attackingEnemyId}
        isSelectingCheatKillTarget={isSelectingCheatKillTarget}
        newlySummonedIds={newlySummonedIds}
        enemyArtFailures={enemyArtFailures}
        attackBonus={attackBonus}
        playerHit={playerHit}
        avatarFailed={avatarFailed}
        onAvatarError={() => setAvatarFailed(true)}
        onMobileAllyPress={handleMobileAllyPress}
        onMobileEnemyPress={handleMobileEnemyPress}
        onOpenPlayerInfo={handleMobilePlayerPress}
        onInspect={inspectMobileEntity}
        tapCardAgain={selectedCardId !== null && !needsTarget}
        canTargetPlayer={canTargetPlayer}
        onPlayerClick={handlePlayerClick}
        getEnemyDisplayName={getEnemyDisplayName}
        markEnemyArtFailure={markEnemyArtFailure}
        isArmorTutorialStep={isArmorTutorialStep}
        allySlots={allySlots}
        enemySlots={enemySlots}
        incomingDamage={incomingDamage}
        incomingDamageByEnemyId={incomingDamageByEnemyId}
        onAllyClick={handleAllyClick}
        onEnemyClick={handleEnemyClick}
        isIncomingDamageTutorialStep={isIncomingDamageTutorialStep}
        aoeFlashMap={aoeFlashMap}
      >
        <RewritePanel
          open={rewritePage !== "closed"}
          guided={rewritePage === "guided"}
          onOpenChange={(open) => {
            if (open) rewriteGuide.markSeen();
            setRewritePage(open ? "open" : "closed");
          }}
          combat={combat}
          enemyDefs={enemyDefs}
          canAct={canPlayFreely}
          getEnemyDisplayName={getEnemyDisplayName}
          onRewrite={(enemyInstanceId, word, targetId) => {
            dispatch({
              type: "REWRITE_INTENT",
              payload: { enemyInstanceId, word, targetId },
            });
            // The first change is made: the help has nothing left to say.
            setRewritePage("open");
          }}
        />
        <CombatTargetPrompts
          needsTarget={needsTarget}
          selectedCardId={selectedCardId}
          selectingAllyTarget={selectingAllyTarget}
          selectedDef={selectedDef}
          selfCanRetargetToAlly={selfCanRetargetToAlly}
          canTargetPlayer={canTargetPlayer}
          needsItemEnemyTarget={needsItemEnemyTarget}
          selectedUsableItemDef={selectedUsableItemDef}
          pendingEnemyTargetInkPower={pendingEnemyTargetInkPower}
          isSelectingCheatKillTarget={isSelectingCheatKillTarget}
        />
      </CombatBattlefield>

      <CombatPlayerZone
        combat={combat}
        marginTabsBlock={hasMarginTabs ? projectedCombat.player.block : null}
        cardDefs={cardDefs}
        biome={biome}
        selectedCardId={selectedCardId}
        pendingInked={pendingInked}
        attackBonus={attackBonus}
        onPlayCard={handlePlayCard}
        onDoublePlayCard={handleDoublePlayCard}
        isDiscarding={isDiscarding}
        playingCardId={playingCardId}
        drawBtnRef={drawBtnRef}
        discardBtnRef={discardBtnRef}
        enemyRowRef={enemyRowRef}
        isInkTutorialStep={isInkTutorialStep}
        isInkPowersTutorialStep={isInkPowersTutorialStep}
        isInkedCardTutorialStep={isInkedCardTutorialStep}
        isEnergyTutorialStep={isEnergyTutorialStep}
        isCardsTutorialStep={isCardsTutorialStep}
        isEndTurnTutorialStep={isEndTurnTutorialStep}
        isDeckCycleTutorialStep={isDeckCycleTutorialStep}
        reshuffleFx={reshuffleFx}
        unlockedInkPowers={unlockedInkPowers}
        allowedInkPowers={allowedInkPowers}
        onUseInkPower={handleUseInkPower}
        onOpenDrawPile={handleOpenDrawPile}
        onOpenDiscardPile={handleOpenDiscardPile}
        onOpenExhaustPile={handleOpenExhaustPile}
        usableItems={usableItems}
        usableItemDefs={usableItemDefs}
        selectedUsableItemId={selectedUsableItemId}
        disableCardInteractions={disableCardInteractions}
        tutorialPlayableInkedCardId={
          isInkedCardTutorialStep ? tutorialInkedCardId : null
        }
        canUseItems={canUseItems}
        canEndTurn={canEndTurn}
        onUseItemClick={handleUseItemClick}
        onEndTurn={handleTutorialEndTurn}
        showCheatKillButton={Boolean(onCheatKillEnemy)}
        isSelectingCheatKillTarget={isSelectingCheatKillTarget}
        onToggleCheatKill={handleToggleCheatKill}
      />

      <CombatMobileInfoPanel
        mobileInfoPanel={mobileInfoPanel}
        characterId={runState.characterId}
        combat={combat}
        enemyDefs={enemyDefs}
        allyDefs={allyDefs}
        selectingEnemyTarget={aimingAtEnemy}
        selectingAllyTarget={selectingAllyTarget}
        selfCanRetargetToAlly={selfCanRetargetToAlly}
        selectedCardId={selectedCardId}
        actingEnemyId={actingEnemyId}
        attackBonus={attackBonus}
        getEnemyDisplayName={getEnemyDisplayName}
        onEnemyTarget={handleEnemyClick}
        onAllyTarget={handleAllyClick}
        onClose={closeMobileInfoPanel}
      />

      <MobileInkPanelOverlay
        isOpen={mobileInkPanelOpen}
        combat={combat}
        biome={biome}
        unlockedInkPowers={unlockedInkPowers}
        allowedInkPowers={allowedInkPowers}
        onUsePower={handleMobileInkPowerUse}
        onClose={closeMobileInkPanel}
      />
      <MobileInventoryPanelOverlay
        isOpen={mobileInventoryPanelOpen}
        biome={biome}
        usableItems={usableItems}
        usableItemDefs={usableItemDefs}
        selectedUsableItemId={selectedUsableItemId}
        canAct={canUseItems}
        onUseItem={handleMobileInventoryItemUse}
        onClose={closeMobileInventoryPanel}
      />
      <CombatOverlays
        isResolvingHandOverflow={isResolvingHandOverflow}
        pendingHandOverflowExhaust={pendingHandOverflowExhaust}
        combat={combat}
        cardDefs={cardDefs}
        onResolveHandOverflowExhaust={onResolveHandOverflowExhaust}
        openPile={openPile}
        closePileOverlay={closePileOverlay}
        pileTitle={pileTitle}
        pileCards={pileCards}
        isSelectingRewriteTarget={isSelectingRewriteTarget}
        pendingDiscardTargetInkPower={pendingDiscardTargetInkPower}
        onUseInkPower={handleTutorialUseInkPower}
        reshuffleCards={reshuffleCards}
      />
    </div>
  );
}
