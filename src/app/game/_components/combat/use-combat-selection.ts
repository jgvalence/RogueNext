"use client";

import {
  useCallback,
  useEffect,
  useState,
  useRef,
  type MouseEvent as ReactMouseEvent,
} from "react";
import type { CombatState } from "@/game/schemas/combat-state";
import type { CardDefinition } from "@/game/schemas/cards";
import type { InkPowerType } from "@/game/schemas/enums";
import { scaleCombatDelay } from "@/lib/combat-speed";
import type {
  UsableItemDefinition,
  UsableItemInstance,
} from "@/game/schemas/items";
import { playSound } from "@/lib/sound";

interface UseCombatSelectionParams {
  combat: CombatState;
  cardDefs: Map<string, CardDefinition>;
  usableItems: UsableItemInstance[];
  usableItemDefs: Map<string, UsableItemDefinition>;
  onPlayCard: (
    instanceId: string,
    targetId: string | null,
    useInked: boolean
  ) => void;
  onUseItem: (itemInstanceId: string, targetId: string | null) => void;
  onUseInkPower: (power: InkPowerType, targetId: string | null) => void;
  onCheatKillEnemy?: (enemyInstanceId: string) => void;
  canAct: boolean;
}

export function useCombatSelection({
  combat,
  cardDefs,
  usableItems,
  usableItemDefs,
  onPlayCard,
  onUseItem,
  onUseInkPower,
  onCheatKillEnemy,
  canAct,
}: UseCombatSelectionParams) {
  const selectionOrigin = useRef<HTMLElement | null>(null);
  const [chosenCardId, setSelectedCardId] = useState<string | null>(null);
  const [selectedUsableItemId, setSelectedUsableItemId] = useState<
    string | null
  >(null);
  const [pendingInked, setPendingInked] = useState(false);
  const [pendingDiscardTargetInkPower, setPendingDiscardTargetInkPower] =
    useState<InkPowerType | null>(null);
  const [pendingEnemyTargetInkPower, setPendingEnemyTargetInkPower] =
    useState<InkPowerType | null>(null);
  const [isSelectingCheatKillTarget, setIsSelectingCheatKillTarget] =
    useState(false);
  const [playingCardId, setPlayingCardId] = useState<string | null>(null);

  const latestCombat = useRef(combat);
  useEffect(() => {
    latestCombat.current = combat;
  }, [combat]);

  const selectedCard = chosenCardId
    ? combat.hand.find((card) => card.instanceId === chosenCardId)
    : null;
  // A card that left the hand is no longer selected.
  const selectedCardId = selectedCard?.instanceId ?? null;
  const selectedDef = selectedCard
    ? (cardDefs.get(selectedCard.definitionId) ?? null)
    : null;
  const selectedTargeting =
    pendingInked && selectedDef?.inkedVariant?.targeting
      ? selectedDef.inkedVariant.targeting
      : selectedDef?.targeting;
  const needsTarget =
    selectedTargeting === "SINGLE_ENEMY" || selectedTargeting === "SINGLE_ALLY";
  const selectedUsableItem = selectedUsableItemId
    ? usableItems.find((item) => item.instanceId === selectedUsableItemId)
    : null;
  const selectedUsableItemDef = selectedUsableItem
    ? usableItemDefs.get(selectedUsableItem.definitionId)
    : null;
  const needsItemEnemyTarget =
    selectedUsableItemDef?.targeting === "SINGLE_ENEMY";
  const selectingEnemyTarget = selectedTargeting === "SINGLE_ENEMY";
  const hitsAllEnemies = selectedTargeting === "ALL_ENEMIES";
  /** Tapping an enemy plays the card: on that enemy, or on all of them. */
  const enemyTapPlaysCard = selectingEnemyTarget || hitsAllEnemies;
  const selectingAllyTarget = selectedTargeting === "SINGLE_ALLY";
  /** The next tap on an enemy uses a card, an item or an ink power on it. */
  const aimingAtEnemy =
    selectingEnemyTarget ||
    Boolean(needsItemEnemyTarget) ||
    pendingEnemyTargetInkPower !== null;
  const selfCanRetargetToAlly =
    selectedTargeting === "SELF" &&
    (pendingInked && selectedDef?.inkedVariant
      ? selectedDef.inkedVariant.effects
      : (selectedDef?.effects ?? [])
    ).some(
      (effect) =>
        effect.type === "HEAL" ||
        effect.type === "BLOCK" ||
        effect.type === "APPLY_BUFF"
    );
  const isSelectingRewriteTarget = pendingDiscardTargetInkPower !== null;
  // A selected card that affects the hero (or the whole party) can be played
  // by tapping the hero, like a targeted card is played by tapping a target.
  const canTargetPlayer =
    Boolean(selectedCardId) &&
    (selectedTargeting === "SELF" || selectedTargeting === "ALL_ALLIES");

  const clearCardSelection = useCallback(() => {
    setSelectedCardId(null);
    setPendingInked(false);
  }, []);
  const clearAllSelections = useCallback(() => {
    setSelectedCardId(null);
    setSelectedUsableItemId(null);
    setPendingInked(false);
    setPendingDiscardTargetInkPower(null);
    setPendingEnemyTargetInkPower(null);
    setIsSelectingCheatKillTarget(false);
  }, []);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "Escape" ||
        (!selectedCardId &&
          !selectedUsableItemId &&
          !pendingDiscardTargetInkPower &&
          !pendingEnemyTargetInkPower)
      )
        return;
      clearAllSelections();
      if (selectionOrigin.current?.isConnected) selectionOrigin.current.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    clearAllSelections,
    selectedCardId,
    selectedUsableItemId,
    pendingDiscardTargetInkPower,
    pendingEnemyTargetInkPower,
  ]);

  const clearInkPowerTargets = useCallback(() => {
    setPendingDiscardTargetInkPower(null);
    setPendingEnemyTargetInkPower(null);
  }, []);
  const disableCheatKillTargeting = useCallback(
    () => setIsSelectingCheatKillTarget(false),
    []
  );
  const toggleCheatKillTargeting = useCallback(
    () => setIsSelectingCheatKillTarget((value) => !value),
    []
  );
  const setDiscardTargetInkPower = useCallback((power: InkPowerType | null) => {
    setPendingDiscardTargetInkPower(power);
  }, []);
  const setEnemyTargetInkPower = useCallback((power: InkPowerType | null) => {
    setPendingEnemyTargetInkPower(power);
  }, []);

  const triggerCardPlay = useCallback(
    (instanceId: string, targetId: string | null, useInked: boolean) => {
      playSound("CARD_PLAY", 0.6);
      setPlayingCardId(instanceId);
      clearCardSelection();
      setTimeout(() => {
        // The card played just before may have killed the target: keep this one.
        const { enemies, allies } = latestCombat.current;
        const target = [...enemies, ...allies].find(
          (entity) => entity.instanceId === targetId
        );
        if (targetId === null || (target && target.currentHp > 0))
          onPlayCard(instanceId, targetId, useInked);
        setPlayingCardId(null);
      }, scaleCombatDelay(280));
    },
    [clearCardSelection, onPlayCard]
  );

  /** Once Ink is chosen, the whole card keeps it, not only its Ink button. */
  const keepsInk = useCallback(
    (instanceId: string, useInked: boolean) =>
      useInked || (pendingInked && selectedCardId === instanceId),
    [pendingInked, selectedCardId]
  );

  const handleDoublePlayCard = useCallback(
    (instanceId: string, inkButton: boolean) => {
      if (!canAct || instanceId === playingCardId) return;
      const useInked = keepsInk(instanceId, inkButton);
      selectionOrigin.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      const card = combat.hand.find((entry) => entry.instanceId === instanceId);
      if (!card) return;
      const def = cardDefs.get(card.definitionId);
      const targeting = useInked
        ? (def?.inkedVariant?.targeting ?? def?.targeting)
        : def?.targeting;
      if (!def || targeting !== "SINGLE_ENEMY") return;

      const livingEnemies = combat.enemies.filter(
        (enemy) => enemy.currentHp > 0
      );
      if (livingEnemies.length !== 1) return;

      clearInkPowerTargets();
      setSelectedUsableItemId(null);
      triggerCardPlay(instanceId, livingEnemies[0]!.instanceId, useInked);
    },
    [
      canAct,
      combat.enemies,
      combat.hand,
      cardDefs,
      keepsInk,
      playingCardId,
      clearInkPowerTargets,
      triggerCardPlay,
    ]
  );

  const handleEnemyClick = useCallback(
    (enemyInstanceId: string) => {
      const enemy = combat.enemies.find(
        (e) => e.instanceId === enemyInstanceId
      );
      if (enemy && enemy.currentHp <= 0) return;
      if (!canAct && !(isSelectingCheatKillTarget && onCheatKillEnemy)) return;
      if (isSelectingCheatKillTarget && onCheatKillEnemy) {
        onCheatKillEnemy(enemyInstanceId);
        setIsSelectingCheatKillTarget(false);
        return;
      }
      if (pendingEnemyTargetInkPower) {
        onUseInkPower(pendingEnemyTargetInkPower, enemyInstanceId);
        setPendingEnemyTargetInkPower(null);
        return;
      }

      if (selectedCardId && enemyTapPlaysCard) {
        triggerCardPlay(
          selectedCardId,
          hitsAllEnemies ? null : enemyInstanceId,
          pendingInked
        );
        return;
      }

      if (selectedUsableItemId && needsItemEnemyTarget) {
        onUseItem(selectedUsableItemId, enemyInstanceId);
        setSelectedUsableItemId(null);
      }
    },
    [
      combat.enemies,
      canAct,
      isSelectingCheatKillTarget,
      onCheatKillEnemy,
      pendingEnemyTargetInkPower,
      onUseInkPower,
      selectedCardId,
      enemyTapPlaysCard,
      hitsAllEnemies,
      triggerCardPlay,
      pendingInked,
      selectedUsableItemId,
      needsItemEnemyTarget,
      onUseItem,
    ]
  );

  const handleAllyClick = useCallback(
    (allyInstanceId: string) => {
      if (!canAct) return;
      selectionOrigin.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      if (!selectedCardId || (!selectingAllyTarget && !selfCanRetargetToAlly))
        return;
      triggerCardPlay(selectedCardId, allyInstanceId, pendingInked);
    },
    [
      canAct,
      selectedCardId,
      selectingAllyTarget,
      selfCanRetargetToAlly,
      triggerCardPlay,
      pendingInked,
    ]
  );

  /** Returns true when the tap was consumed to play the selected card. */
  const handlePlayerClick = useCallback((): boolean => {
    if (!canAct || !selectedCardId || !canTargetPlayer) return false;
    selectionOrigin.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    triggerCardPlay(selectedCardId, null, pendingInked);
    return true;
  }, [canAct, selectedCardId, canTargetPlayer, triggerCardPlay, pendingInked]);

  const handlePlayCard = useCallback(
    (instanceId: string, inkButton: boolean) => {
      // Already on its way to the table: a third tap must not select it again.
      if (!canAct || instanceId === playingCardId) return;
      selectionOrigin.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      const card = combat.hand.find((entry) => entry.instanceId === instanceId);
      if (!card) return;
      const def = cardDefs.get(card.definitionId);
      if (!def) return;
      const useInked = keepsInk(instanceId, inkButton);
      const targeting = useInked
        ? (def.inkedVariant?.targeting ?? def.targeting)
        : def.targeting;

      // Mobile-friendly flow: first tap selects, second tap confirms.
      if (selectedCardId !== instanceId || pendingInked !== useInked) {
        setSelectedCardId(instanceId);
        setSelectedUsableItemId(null);
        setPendingInked(useInked);
        clearInkPowerTargets();
        return;
      }

      if (targeting === "SINGLE_ENEMY" || targeting === "SINGLE_ALLY") {
        return;
      }

      triggerCardPlay(instanceId, null, useInked);
    },
    [
      canAct,
      combat.hand,
      cardDefs,
      keepsInk,
      selectedCardId,
      pendingInked,
      playingCardId,
      triggerCardPlay,
      clearInkPowerTargets,
    ]
  );

  const handleUseItemClick = useCallback(
    (itemInstanceId: string) => {
      if (!canAct) return;
      selectionOrigin.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      const item = usableItems.find(
        (entry) => entry.instanceId === itemInstanceId
      );
      if (!item) return;
      const def = usableItemDefs.get(item.definitionId);
      if (!def) return;

      setSelectedCardId(null);
      setPendingInked(false);
      clearInkPowerTargets();

      if (def.targeting === "SINGLE_ENEMY") {
        setSelectedUsableItemId(itemInstanceId);
        return;
      }

      onUseItem(itemInstanceId, null);
      setSelectedUsableItemId(null);
    },
    [canAct, usableItems, usableItemDefs, clearInkPowerTargets, onUseItem]
  );

  const handleGlobalClick = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (
        !selectedCardId &&
        !selectedUsableItemId &&
        !pendingEnemyTargetInkPower
      ) {
        return;
      }
      const target = event.target as HTMLElement;
      if (target.closest('[data-keep-selection="true"]')) return;
      setSelectedCardId(null);
      setSelectedUsableItemId(null);
      setPendingInked(false);
      setPendingEnemyTargetInkPower(null);
    },
    [selectedCardId, selectedUsableItemId, pendingEnemyTargetInkPower]
  );

  return {
    selectedCardId,
    selectedUsableItemId,
    pendingInked,
    pendingDiscardTargetInkPower,
    pendingEnemyTargetInkPower,
    isSelectingCheatKillTarget,
    playingCardId,
    selectedDef,
    selectedUsableItemDef,
    needsTarget,
    needsItemEnemyTarget,
    selectingEnemyTarget,
    hitsAllEnemies,
    enemyTapPlaysCard,
    aimingAtEnemy,
    selectingAllyTarget,
    selfCanRetargetToAlly,
    canTargetPlayer,
    isSelectingRewriteTarget,
    handleEnemyClick,
    handleAllyClick,
    handlePlayerClick,
    handlePlayCard,
    handleDoublePlayCard,
    handleUseItemClick,
    handleGlobalClick,
    clearCardSelection,
    clearAllSelections,
    clearInkPowerTargets,
    disableCheatKillTargeting,
    toggleCheatKillTargeting,
    setDiscardTargetInkPower,
    setEnemyTargetInkPower,
  };
}
