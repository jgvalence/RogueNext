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
import { FirstTimeHelp } from "./combat-help";
import { useFirstTimeHelp } from "./use-first-time-help";
import { CombatBattlefield } from "./combat-battlefield";
import { CombatTargetPrompts } from "./combat-target-prompts";
import { RewriteButton, RewritePanel } from "./RewritePanel";
import { BossPhaseSceneLayer } from "./BossPhaseSceneLayer";
import { useBossPhaseScene } from "./use-boss-phase-scene";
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
import { CombatOverlays, getHandChoice } from "./combat-overlays";
import { forecastEnemyTurn } from "@/game/engine/enemy-turn-forecast";
import { applyRelicsOnTurnEnd, MARGIN_TABS_ID } from "@/game/engine/relics";
import {
  getArchivistEffectiveCardDefinition,
  getArchivistEffectiveUpgradeState,
} from "@/game/engine/archivist";
import { useTranslation } from "react-i18next";
import {
  localizeEnemyName,
  localizeUsableItemName,
} from "@/lib/i18n/entity-text";
import { useGame } from "@/app/game/_providers/game-provider";
import { useWakeLock } from "@/app/game/_hooks/use-wake-lock";
import { useWideLayout } from "@/app/game/_hooks/use-media-query";
import { REWRITE_COSTS } from "@/game/engine/intent-rewrite";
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
  onResolveHandDiscard: (cardInstanceId: string) => void;
  usableItems: UsableItemInstance[];
  usableItemDefs: Map<string, UsableItemDefinition>;
  onCheatKillEnemy?: (enemyInstanceId: string) => void;
  actingEnemyId?: string | null;
  attackingEnemyId?: string | null;
  unlockedInkPowers?: InkPowerType[];
  isDiscarding?: boolean;
  isResolvingEndTurn?: boolean;
  /** The enemies' turn waits for it when a boss changes phase. */
  onPhaseSceneSeen?: () => void;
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
  onPhaseSceneSeen,
  onUseItem,
  onUseInkPower,
  onResolveHandOverflowExhaust,
  onResolveHandDiscard,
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
  const handChoice = getHandChoice(combat);
  const canAct =
    isPlayerTurn && !isResolvingEndTurn && !isDiscarding && !handChoice;

  const tutorialInkPower = unlockedInkPowers?.[0] ?? null;
  const { tutorial, dismissTutorial } = useFirstCombatTutorial({
    combat,
    cardDefs,
    inkPower: tutorialInkPower,
    show: showFirstCombatTutorial,
    onDismiss: onDismissFirstCombatTutorial,
  });
  const tutorialStep = tutorial?.step ?? null;
  // A card takes a moment to land: what it may do is checked at that moment.
  const latestTutorial = useRef(tutorial);
  useEffect(() => {
    latestTutorial.current = tutorial;
  }, [tutorial]);

  const canPlayFreely = canAct && !tutorial;
  const { help, closeHelp, markRewriteSeen, markItemsSeen } = useFirstTimeHelp({
    combat,
    enemyDefs,
    hasItems: usableItems.length > 0,
    canPlayFreely,
  });
  const isWide = useWideLayout();
  const [rewritePage, setRewritePage] = useState<"closed" | "open" | "guided">(
    "closed"
  );

  const handleTutorialPlayCard = useCallback(
    (instanceId: string, targetId: string | null, useInked: boolean) => {
      const cardInst = combat.hand.find((c) => c.instanceId === instanceId);
      const guided = latestTutorial.current;
      if (
        guided &&
        (guided.card?.definitionId !== cardInst?.definitionId ||
          useInked !== (guided.step === "inkedCard"))
      )
        return;

      // Detect AOE card and trigger staggered hit flash before state update
      const rawDef = cardInst ? cardDefs.get(cardInst.definitionId) : undefined;
      const effectiveDef =
        cardInst && rawDef
          ? getArchivistEffectiveCardDefinition(combat, instanceId, rawDef)
          : rawDef;
      const targeting =
        (useInked && effectiveDef?.inkedVariant?.targeting) ||
        effectiveDef?.targeting;
      if (effectiveDef && targeting === "ALL_ENEMIES") {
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

      onPlayCard(instanceId, targetId, useInked);
    },
    [combat, cardDefs, onPlayCard]
  );

  const handleTutorialUseInkPower = useCallback(
    (power: InkPowerType, targetId: string | null) => {
      if (
        tutorialStep &&
        (tutorialStep !== "inkPowers" || power !== tutorialInkPower)
      )
        return;
      onUseInkPower(power, targetId);
    },
    [tutorialStep, tutorialInkPower, onUseInkPower]
  );

  const handleTutorialEndTurn = useCallback(() => {
    if (tutorialStep && tutorialStep !== "endTurn") return;
    if (tutorialStep) dismissTutorial();
    onEndTurn();
  }, [tutorialStep, dismissTutorial, onEndTurn]);

  const handleUseItem = useCallback(
    (itemInstanceId: string, targetId: string | null) => {
      markItemsSeen();
      onUseItem(itemInstanceId, targetId);
    },
    [markItemsSeen, onUseItem]
  );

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
    hitsAllEnemies,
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
    onUseItem: handleUseItem,
    onUseInkPower: handleTutorialUseInkPower,
    onCheatKillEnemy,
    canAct: canAct && tutorialStep !== "endTurn",
  });

  // Each gesture starts from a clean table, with what it needs in hand.
  useEffect(() => {
    if (!tutorialStep) return;
    dispatch({
      type: "SYNC_FIRST_COMBAT_TUTORIAL_STATE",
      payload: { inkPower: tutorialInkPower },
    });
    resetInteractionState();
  }, [tutorialStep, tutorialInkPower, dispatch, resetInteractionState]);

  useEffect(() => {
    if (mobileInventoryPanelOpen) markItemsSeen();
  }, [mobileInventoryPanelOpen, markItemsSeen]);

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
  const forecastVisible = useForecastVisible() || tutorialStep === "defend";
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
    fallenAllyAnnouncement,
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

  const {
    scene: phaseScene,
    goOn: goOnPhaseScene,
    skip: skipPhaseScene,
  } = useBossPhaseScene(combat, onPhaseSceneSeen);

  const allowedInkPowers = !tutorial
    ? null
    : tutorialStep === "inkPowers" && tutorialInkPower
      ? [tutorialInkPower]
      : [];
  const firstItem = usableItems[0]
    ? usableItemDefs.get(usableItems[0].definitionId)
    : undefined;

  const openRewritePage = () => {
    markRewriteSeen();
    setRewritePage("open");
  };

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
      data-tutorial-step={tutorialStep ?? undefined}
      data-help={help ?? undefined}
      className="combat-view relative flex h-full min-h-0 flex-col overflow-hidden"
      onClick={handleGlobalClick}
    >
      {tutorial && (
        <FirstCombatTutorialOverlay
          step={tutorial.step}
          card={tutorial.card}
          cardDefs={cardDefs}
          inkPower={tutorialInkPower}
          enemyName={
            combat.enemies[0] ? getEnemyDisplayName(combat.enemies[0]) : ""
          }
          announcedDamage={incomingDamage.player.total}
          energyMax={combat.player.energyMax}
          onQuit={dismissTutorial}
        />
      )}
      {help && (
        <FirstTimeHelp
          textKey={help}
          values={{
            cost: Math.min(...Object.values(REWRITE_COSTS)),
            ink: combat.player.inkCurrent,
            item: firstItem
              ? localizeUsableItemName(firstItem.id, firstItem.name)
              : "",
            place: t(isWide ? "combat.inventory" : "layout.items"),
          }}
          onClose={closeHelp}
          onTry={
            help === "rewrite.guide"
              ? () => {
                  closeHelp();
                  setRewritePage("guided");
                }
              : undefined
          }
        />
      )}
      <CombatFeedbackLayer combat={combat} />
      {phaseScene && (
        <BossPhaseSceneLayer
          scene={phaseScene}
          combat={combat}
          enemyDefs={enemyDefs}
          getEnemyDisplayName={getEnemyDisplayName}
          onContinue={goOnPhaseScene}
          onSkip={skipPhaseScene}
        />
      )}
      <CombatBattlefield
        characterId={runState.characterId}
        biome={biome}
        bgFailed={bgFailed}
        onBackgroundError={() => setBgFailed(true)}
        turnNumber={combat.turnNumber}
        turnBadgeClass={turnBadgeClass}
        turnLabel={turnLabel}
        summonAnnouncement={phaseScene ? null : summonAnnouncement}
        phaseChangingEnemyId={
          phaseScene?.step === "PHASE" || phaseScene?.step === "RISE"
            ? phaseScene.enemyId
            : null
        }
        fallenAllyAnnouncement={fallenAllyAnnouncement}
        enemyRowRef={enemyRowRef}
        combat={combat}
        enemyKillCounts={runState.enemyKillCounts}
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
        hitsAllEnemies={hitsAllEnemies}
        canTargetPlayer={canTargetPlayer}
        onPlayerClick={handlePlayerClick}
        getEnemyDisplayName={getEnemyDisplayName}
        markEnemyArtFailure={markEnemyArtFailure}
        isDefendTutorialStep={tutorialStep === "defend"}
        allySlots={allySlots}
        incomingDamage={incomingDamage}
        incomingDamageByEnemyId={incomingDamageByEnemyId}
        onAllyClick={handleAllyClick}
        onEnemyClick={handleEnemyClick}
        aoeFlashMap={aoeFlashMap}
      >
        <RewritePanel
          open={rewritePage !== "closed"}
          guided={rewritePage === "guided"}
          onOpenChange={(open) => {
            if (open) openRewritePage();
            else setRewritePage("closed");
          }}
          combat={combat}
          relicIds={runState.relicIds}
          enemyDefs={enemyDefs}
          canAct={canPlayFreely}
          getEnemyDisplayName={getEnemyDisplayName}
          onRewrite={(enemyInstanceId, word, targetId) => {
            dispatch({
              type: "REWRITE_INTENT",
              payload: { enemyInstanceId, word, targetId },
            });
            // The enemy's card shows the change, marked with a quill.
            setRewritePage("closed");
          }}
        />
        <CombatTargetPrompts
          needsTarget={needsTarget}
          selectedCardId={selectedCardId}
          selectingAllyTarget={selectingAllyTarget}
          selectedDef={selectedDef}
          selfCanRetargetToAlly={selfCanRetargetToAlly}
          canTargetPlayer={canTargetPlayer}
          hitsAllEnemies={hitsAllEnemies}
          needsItemEnemyTarget={needsItemEnemyTarget}
          selectedUsableItemDef={selectedUsableItemDef}
          pendingEnemyTargetInkPower={pendingEnemyTargetInkPower}
          isSelectingCheatKillTarget={isSelectingCheatKillTarget}
        />
      </CombatBattlefield>

      <CombatPlayerZone
        combat={combat}
        rewriteButton={
          <RewriteButton
            combat={combat}
            enemyDefs={enemyDefs}
            canAct={canPlayFreely}
            onOpen={openRewritePage}
            place="ink"
          />
        }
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
        tutorial={tutorial}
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
        canUseItems={canPlayFreely}
        canEndTurn={canPlayFreely || (canAct && tutorialStep === "endTurn")}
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
        incomingDamage={incomingDamage}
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
        canAct={canPlayFreely}
        onUseItem={handleMobileInventoryItemUse}
        onClose={closeMobileInventoryPanel}
      />
      <CombatOverlays
        handChoice={handChoice}
        combat={combat}
        cardDefs={cardDefs}
        onResolveHandChoice={
          handChoice?.kind === "DISCARD"
            ? onResolveHandDiscard
            : onResolveHandOverflowExhaust
        }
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
