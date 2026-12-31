"use client";

import { useRef, useLayoutEffect, useMemo, useState, useEffect } from "react";
import { vibrate } from "@/lib/haptics";
import type { CSSProperties, RefObject } from "react";
import type {
  CardInstance,
  CardDefinition,
  CardUpgradeBranch,
} from "@/game/schemas/cards";
import type {
  CardRedactionType,
  CombatState,
} from "@/game/schemas/combat-state";
import { canPlayCard, canPlayCardInked } from "@/game/engine/cards";
import { getCardEnergyCost } from "@/game/engine/card-cost";
import { getInkCost } from "@/game/engine/creature-effects";
import type { FirstCombatTutorial } from "@/game/engine/first-combat-tutorial";
import {
  getArchivistCardCostModifier,
  getArchivistEffectiveCardDefinition,
  getArchivistEffectiveUpgradeState,
} from "@/game/engine/archivist";
import { isCardWebbed } from "@/game/engine/anansi-weaver";
import { getCardPetrifiedCostBonus } from "@/game/engine/medusa";
import { RogueButton, RogueModal } from "@/components/ui/rogue";
import { CardArtwork } from "../shared/CardArtwork";
import { getCardMarks } from "./card-marks";
import { GameCard } from "./GameCard";
import { useLongPress } from "../shared/use-long-press";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils/cn";
import {
  applyAttackBonusToCardDefinition,
  localizeCardName,
  localizeCardDescription,
} from "@/lib/i18n/card-text";
import { buildUpgradedCardDefinition } from "@/game/engine/card-upgrades";

interface HandAreaProps {
  hand: CardInstance[];
  combatState: CombatState;
  cardDefs: Map<string, CardDefinition>;
  selectedCardId: string | null;
  pendingInked: boolean;
  attackBonus?: number;
  onPlayCard: (instanceId: string, useInked: boolean) => void;
  onDoublePlayCard?: (instanceId: string, useInked: boolean) => void;
  /** While the first guide is open, only the card it asks for can be played. */
  tutorial?: FirstCombatTutorial | null;
  isDiscarding?: boolean;
  discardBtnRef?: RefObject<HTMLButtonElement | null>;
  playingCardId?: string | null;
  enemyRowRef?: RefObject<HTMLDivElement | null>;
}

/** From this size on, the covered cards show their name under their cost. */
const CROWDED_HAND_SIZE = 7;
const DESKTOP_HOVER_LIFT_PX = 42;

const MOBILE_HAND_STYLES: Record<
  CardDefinition["type"],
  {
    border: string;
    shell: string;
    inkButton: string;
    inkButtonDisabled: string;
  }
> = {
  ATTACK: {
    border: "border-red-500/75",
    shell: "from-[#2b0f15] via-[#14090d] to-[#09070a]",
    inkButton:
      "border-cyan-300/40 bg-gradient-to-r from-cyan-900/70 to-red-950/65 text-cyan-50",
    inkButtonDisabled: "border-red-500/20 bg-red-950/35 text-red-100/70",
  },
  SKILL: {
    border: "border-sky-500/75",
    shell: "from-[#0c1b2a] via-[#08111b] to-[#07090d]",
    inkButton:
      "border-cyan-300/40 bg-gradient-to-r from-cyan-900/70 to-sky-950/65 text-cyan-50",
    inkButtonDisabled: "border-sky-500/20 bg-sky-950/35 text-sky-100/70",
  },
  POWER: {
    border: "border-violet-500/75",
    shell: "from-[#231233] via-[#100918] to-[#09070c]",
    inkButton:
      "border-cyan-300/40 bg-gradient-to-r from-cyan-900/70 to-violet-950/65 text-cyan-50",
    inkButtonDisabled:
      "border-violet-500/20 bg-violet-950/35 text-violet-100/70",
  },
  STATUS: {
    border: "border-slate-500/75",
    shell: "from-[#1f2732] via-[#0f141c] to-[#090a0e]",
    inkButton:
      "border-cyan-300/35 bg-gradient-to-r from-cyan-900/70 to-slate-900/65 text-cyan-50",
    inkButtonDisabled: "border-slate-500/20 bg-slate-900/35 text-slate-100/65",
  },
  CURSE: {
    border: "border-rose-600/75",
    shell: "from-[#2a101c] via-[#140911] to-[#09070b]",
    inkButton:
      "border-cyan-300/35 bg-gradient-to-r from-cyan-900/70 to-rose-950/65 text-cyan-50",
    inkButtonDisabled: "border-rose-500/20 bg-rose-950/35 text-rose-100/70",
  },
};

interface MobileHandCardProps {
  combatState: CombatState;
  instanceId: string;
  definition: CardDefinition;
  upgraded: boolean;
  upgradeBranch?: CardUpgradeBranch | null;
  costModifier: number;
  attackBonus: number;
  isSelected: boolean;
  isPendingInked: boolean;
  isFrozen: boolean;
  isRetained?: boolean;
  isPetrified: boolean;
  isWebbed: boolean;
  redactionTypes?: CardRedactionType[];
  canPlay: boolean;
  canPlayInked: boolean;
  onOpenPreview: () => void;
  onPlay: () => void;
  onPlayInked: () => void;
}

function getDisplayedCardState(
  combatState: CombatState,
  card: CardInstance,
  definition: CardDefinition
) {
  return {
    definition: getArchivistEffectiveCardDefinition(
      combatState,
      card.instanceId,
      definition
    ),
    upgraded: getArchivistEffectiveUpgradeState(
      combatState,
      card.instanceId,
      card.upgraded
    ),
    upgradeBranch: card.upgradeBranch ?? "A",
    archivistCostModifier: getArchivistCardCostModifier(
      combatState,
      card.instanceId
    ),
    redactionTypes: (combatState.cardRedactions ?? [])
      .filter((r) => r.cardInstanceId === card.instanceId)
      .map((r) => r.type) as CardRedactionType[],
  };
}

function MobileHandCard({
  combatState,
  instanceId,
  definition,
  upgraded,
  upgradeBranch,
  costModifier,
  attackBonus,
  isSelected,
  isPendingInked,
  isFrozen,
  isRetained,
  isPetrified,
  isWebbed,
  redactionTypes = [],
  canPlay,
  canPlayInked,
  onOpenPreview,
  onPlay,
  onPlayInked,
}: MobileHandCardProps) {
  const { t } = useTranslation();
  const displayDefinition = applyAttackBonusToCardDefinition(
    upgraded
      ? buildUpgradedCardDefinition(definition, upgradeBranch ?? "A")
      : definition,
    attackBonus
  );
  const style = MOBILE_HAND_STYLES[displayDefinition.type];
  const localizedName = localizeCardName(displayDefinition, t);
  const energyCost = getCardEnergyCost(
    combatState,
    displayDefinition,
    displayDefinition.energyCost,
    instanceId
  );
  const displayedEnergyCost = Math.max(0, energyCost + costModifier);
  const hasReducedCost = displayedEnergyCost < displayDefinition.energyCost;
  const hasInkedVariant = Boolean(displayDefinition.inkedVariant);
  const inkMarkCost = getInkCost(
    combatState,
    displayDefinition.inkedVariant?.inkMarkCost ?? 0
  );
  const marks = getCardMarks(combatState, instanceId);
  const hasStatusBadge =
    marks.length > 0 ||
    isFrozen ||
    isRetained ||
    isWebbed ||
    isPetrified ||
    redactionTypes.length > 0;
  const longPress = useLongPress(onOpenPreview, {
    ignore: ".mobile-card-actions",
  });

  const triggerInkedPlay = () => {
    if (canPlayInked) onPlayInked();
  };

  return (
    <div
      data-keep-selection="true"
      data-mobile-hand-card="true"
      data-card-type={displayDefinition.type}
      data-card-rarity={displayDefinition.rarity}
      data-card-selected={isSelected}
      data-card-inked={isPendingInked}
      data-has-ink={hasInkedVariant}
      data-has-status={hasStatusBadge || undefined}
      role="group"
      aria-label={`${localizedName}. ${localizeCardDescription(displayDefinition, t, combatState)}`}
      onClick={() => {
        if (canPlay) onPlay();
      }}
      {...longPress}
      className={cn(
        "relative flex h-[150px] w-[106px] shrink-0 cursor-pointer touch-pan-x select-none flex-col overflow-hidden rounded-[18px] border bg-slate-950/96 p-2 text-left shadow-[0_10px_18px_rgba(2,6,23,0.45)] transition-all duration-200 [-webkit-touch-callout:none] [@media(max-height:400px)]:!h-[108px] [@media(max-height:400px)]:!w-[76px] [@media(max-height:540px)]:h-[132px] [@media(max-height:540px)]:w-[94px]",
        style.border,
        isSelected &&
          (isPendingInked
            ? "shadow-[0_0_18px_rgba(34,211,238,0.24)] ring-2 ring-cyan-300/90 ring-offset-2 ring-offset-slate-950"
            : "ring-2 ring-amber-200/90 ring-offset-2 ring-offset-slate-950"),
        upgraded &&
          "shadow-[0_0_18px_rgba(251,191,36,0.24)] before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-gradient-to-r before:from-amber-400 before:via-yellow-200 before:to-amber-400",
        isFrozen && "ring-2 ring-cyan-300/85",
        isWebbed &&
          "shadow-[0_0_18px_rgba(251,191,36,0.16)] ring-2 ring-amber-200/70",
        isPetrified &&
          "shadow-[0_0_18px_rgba(214,211,209,0.2)] ring-2 ring-stone-300/80"
      )}
    >
      <div
        className={cn(
          "card-binding absolute inset-0 bg-gradient-to-b opacity-95",
          style.shell
        )}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),transparent_18%,transparent_82%,rgba(255,255,255,0.03))]" />

      <CardArtwork
        definition={displayDefinition}
        thumbnail
        className="mobile-card-art pointer-events-none absolute inset-x-0 top-8 h-16 w-full object-cover object-center"
      />
      <RogueButton
        type="text"
        className="mobile-card-play !absolute !inset-0 !z-20 !h-full !w-full !border-0 !bg-transparent !p-0 disabled:!pointer-events-none"
        disabled={!canPlay}
        aria-label={`${localizedName}. ${localizeCardDescription(displayDefinition, t, combatState)}`}
      />
      <div className="relative flex h-full flex-col">
        <div
          className="card-cost pointer-events-none absolute left-1 top-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/30 text-[13px] font-black text-slate-50 shadow-[0_8px_18px_rgba(0,0,0,0.35)]"
          data-cost-reduced={hasReducedCost || undefined}
        >
          {displayedEnergyCost}
        </div>
        {upgraded && (
          <span className="pointer-events-none absolute right-1 top-1 rounded-full border border-amber-200/70 bg-amber-300/24 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[0.14em] text-amber-50 shadow-[0_0_12px_rgba(245,158,11,0.2)]">
            +
          </span>
        )}

        <div className="mobile-card-heading px-0.5 pt-0.5">
          <p
            className={cn(
              "pl-8 pr-2 font-bold leading-[1.06] text-slate-50 [text-wrap:balance]",
              hasInkedVariant ? "text-[12px]" : "text-[13px]"
            )}
            style={{
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              WebkitLineClamp: hasInkedVariant ? 3 : 4,
              overflow: "hidden",
            }}
          >
            {localizedName}
          </p>
          {hasStatusBadge && (
            <div className="mobile-card-badges mt-1 flex flex-wrap gap-1">
              {marks.map(({ id, value }) => (
                <span
                  key={id}
                  className="inline-flex rounded-full border border-rose-300/50 bg-rose-950 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[0.04em] text-rose-100"
                >
                  {t(`gameCard.labels.${id}`, { value })}
                </span>
              ))}
              {isFrozen && (
                <span className="inline-flex rounded-full border border-cyan-200/45 bg-cyan-300/12 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[0.04em] text-cyan-50">
                  {t("gameCard.labels.frozen")}
                </span>
              )}
              {isRetained && (
                <span className="inline-flex rounded border border-emerald-300/60 bg-emerald-950 px-1 text-[9px] text-emerald-100">
                  {t("gameCard.retained")}
                </span>
              )}
              {isWebbed && (
                <span className="inline-flex rounded-full border border-amber-200/35 bg-amber-200/10 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[0.04em] text-amber-100">
                  {t("gameCard.labels.webbed", {
                    defaultValue: "Webbed",
                  })}
                </span>
              )}
              {!isFrozen && isPetrified && (
                <span className="inline-flex rounded-full border border-stone-300/35 bg-stone-200/10 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[0.04em] text-stone-100">
                  {t("gameCard.labels.petrified")}
                </span>
              )}
              {redactionTypes.includes("COST") && (
                <span className="inline-flex rounded-full border border-amber-200/45 bg-amber-300/16 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[0.04em] text-amber-50">
                  {t("gameCard.labels.redaction.COST", {
                    defaultValue: "Cout +1",
                  })}
                </span>
              )}
              {redactionTypes.includes("TEXT") && (
                <span className="inline-flex rounded-full border border-slate-200/30 bg-slate-200/10 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[0.04em] text-slate-100">
                  {t("gameCard.labels.redaction.TEXT", {
                    defaultValue: "Texte censure",
                  })}
                </span>
              )}
            </div>
          )}
          {!isFrozen && upgraded && (
            <div className="mobile-card-upgrade-bar mt-1.5 h-1.5 w-9 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.26)]" />
          )}
          {!isFrozen &&
            !isWebbed &&
            !isPetrified &&
            !upgraded &&
            redactionTypes.length === 0 && <div className="mt-1.5 h-1.5" />}
        </div>

        <p className="mobile-card-effect">
          {localizeCardDescription(displayDefinition, t, combatState)}
        </p>
        <div className="mobile-card-actions relative z-30">
          <RogueButton
            type="text"
            className="mobile-card-inspect"
            aria-label={`${t("visual.inspectCard")}: ${localizedName}`}
            onClick={(event) => {
              event.stopPropagation();
              onOpenPreview();
            }}
          >
            {t("visual.inspectCard")}
          </RogueButton>
          {hasInkedVariant ? (
            <button
              type="button"
              data-keep-selection="true"
              className={cn(
                "mobile-ink-button relative z-20 mt-1 flex h-9 touch-manipulation items-center justify-center gap-1.5 rounded-[11px] border px-2.5 text-[10px] font-black uppercase tracking-[0.08em] shadow-[0_10px_18px_rgba(2,6,23,0.24)]",
                canPlayInked ? style.inkButton : style.inkButtonDisabled,
                isPendingInked && "ring-1 ring-cyan-200/70"
              )}
              disabled={!canPlayInked}
              onClick={(event) => {
                event.stopPropagation();
                triggerInkedPlay();
              }}
            >
              <span>{t("gameCard.labels.ink")}</span>
              <span className="inline-flex min-w-[22px] items-center justify-center rounded-full border border-cyan-100/20 bg-black/20 px-1.5 py-0.5 text-[10px] leading-none text-cyan-50">
                {inkMarkCost}
              </span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function HandArea({
  hand,
  combatState,
  cardDefs,
  selectedCardId,
  pendingInked,
  attackBonus = 0,
  onPlayCard,
  onDoublePlayCard,
  tutorial = null,
  isDiscarding = false,
  discardBtnRef,
  playingCardId = null,
  enemyRowRef,
}: HandAreaProps) {
  const { t } = useTranslation();
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [tilt, setTilt] = useState<{
    instanceId: string;
    rx: number;
    ry: number;
  } | null>(null);
  const [mobilePreviewCardId, setMobilePreviewCardId] = useState<string | null>(
    null
  );
  const hoveredIndex = useMemo(
    () => hand.findIndex((c) => c.instanceId === hoveredCardId),
    [hand, hoveredCardId]
  );
  const globalCostModifier = combatState.playerDisruption?.extraCardCost ?? 0;
  const desktopHoverSpreadPx = hand.length >= 8 ? 38 : 32;
  // The outer cards never lean more than 6°: further, they would cover the
  // panels on both sides of the hand.
  const desktopFanStepDeg = Math.min(3, 12 / Math.max(1, hand.length - 1));
  const mobileOverlapPx = hand.length <= 5 ? 14 : hand.length <= 7 ? 18 : 21;
  const mobileFanRotationDeg =
    hand.length <= 5 ? 1.4 : hand.length <= 7 ? 1.8 : 2.2;

  const wrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobilePreviewCard = useMemo(
    () => hand.find((card) => card.instanceId === mobilePreviewCardId) ?? null,
    [hand, mobilePreviewCardId]
  );
  const mobilePreviewDef = mobilePreviewCard
    ? (cardDefs.get(mobilePreviewCard.definitionId) ?? null)
    : null;
  const mobilePreviewDisplay =
    mobilePreviewCard && mobilePreviewDef
      ? getDisplayedCardState(combatState, mobilePreviewCard, mobilePreviewDef)
      : null;
  const mobilePreviewSelected =
    mobilePreviewCard !== null &&
    selectedCardId === mobilePreviewCard.instanceId;
  // The main button acts on the version already chosen in the hand.
  const mobilePreviewInked = mobilePreviewSelected && pendingInked;
  const mobilePreviewTargeting =
    (mobilePreviewInked && mobilePreviewDef?.inkedVariant?.targeting) ||
    mobilePreviewDef?.targeting;
  const mobilePreviewNeedsTarget =
    mobilePreviewTargeting === "SINGLE_ENEMY" ||
    mobilePreviewTargeting === "SINGLE_ALLY";
  const isTutorialCard = (card: CardInstance) =>
    tutorial?.card?.definitionId === card.definitionId;
  /** What the player may do with a card now: the rules, then the guide. */
  const getPlayability = (card: CardInstance) => {
    const canPlay = canPlayCard(combatState, card.instanceId, cardDefs);
    const canPlayInked = canPlayCardInked(
      combatState,
      card.instanceId,
      cardDefs
    );
    if (!tutorial) return { canPlay, canPlayInked };
    const inked = tutorial.step === "inkedCard";
    // Once "Ink" is chosen, a second press anywhere on the card plays it.
    const inkChosen = pendingInked && selectedCardId === card.instanceId;
    return {
      canPlay: canPlay && isTutorialCard(card) && (!inked || inkChosen),
      canPlayInked: canPlayInked && isTutorialCard(card) && inked,
    };
  };

  // On a phone the card to play may be off screen: bring it to the middle.
  const tutorialCardId = tutorial?.card?.definitionId;
  useEffect(() => {
    const slot = mobileWrapperRefs.current.find(
      (el) => el?.dataset.tutorialCard
    );
    const rail = slot?.closest(".mobile-hand-scroll");
    if (!tutorialCardId || !slot || !rail) return;
    const slotRect = slot.getBoundingClientRect();
    const railRect = rail.getBoundingClientRect();
    rail.scrollLeft +=
      slotRect.left + slotRect.width / 2 - (railRect.left + railRect.width / 2);
  }, [tutorialCardId]);

  useEffect(() => {
    if (
      mobilePreviewCardId &&
      !hand.some((card) => card.instanceId === mobilePreviewCardId)
    ) {
      setMobilePreviewCardId(null);
    }
  }, [hand, mobilePreviewCardId]);

  useLayoutEffect(() => {
    if (!isDiscarding || !discardBtnRef?.current) return;

    const discardRect = discardBtnRef.current.getBoundingClientRect();
    const discardCx = discardRect.left + discardRect.width / 2;
    const discardCy = discardRect.top + discardRect.height / 2;

    wrapperRefs.current.forEach((el) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cardCx = rect.left + rect.width / 2;
      const cardCy = rect.top + rect.height / 2;
      el.style.setProperty("--tx", `${discardCx - cardCx}px`);
      el.style.setProperty("--ty", `${discardCy - cardCy}px`);
    });
  }, [isDiscarding, discardBtnRef]);

  useLayoutEffect(() => {
    if (!isDiscarding || !discardBtnRef?.current) return;
    const discardRect = discardBtnRef.current.getBoundingClientRect();
    const discardCx = discardRect.left + discardRect.width / 2;
    const discardCy = discardRect.top + discardRect.height / 2;
    mobileWrapperRefs.current.forEach((el) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cardCx = rect.left + rect.width / 2;
      const cardCy = rect.top + rect.height / 2;
      el.style.setProperty("--tx", `${discardCx - cardCx}px`);
      el.style.setProperty("--ty", `${discardCy - cardCy}px`);
    });
  }, [isDiscarding, discardBtnRef]);

  useLayoutEffect(() => {
    if (!playingCardId || !enemyRowRef?.current) return;
    const enemyRect = enemyRowRef.current.getBoundingClientRect();
    const enemyCx = enemyRect.left + enemyRect.width / 2;
    const enemyCy = enemyRect.top + enemyRect.height / 2;
    const idx = hand.findIndex((c) => c.instanceId === playingCardId);
    const mobileEl = mobileWrapperRefs.current[idx];
    if (mobileEl) {
      const rect = mobileEl.getBoundingClientRect();
      mobileEl.style.setProperty(
        "--tx",
        `${enemyCx - (rect.left + rect.width / 2)}px`
      );
      mobileEl.style.setProperty(
        "--ty",
        `${enemyCy - (rect.top + rect.height / 2)}px`
      );
    }
  }, [playingCardId, enemyRowRef, hand]);

  useLayoutEffect(() => {
    if (!playingCardId || !enemyRowRef?.current) return;

    const enemyRect = enemyRowRef.current.getBoundingClientRect();
    const enemyCx = enemyRect.left + enemyRect.width / 2;
    const enemyCy = enemyRect.top + enemyRect.height / 2;

    const idx = hand.findIndex((c) => c.instanceId === playingCardId);
    const el = wrapperRefs.current[idx];
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const cardCx = rect.left + rect.width / 2;
    const cardCy = rect.top + rect.height / 2;
    el.style.setProperty("--tx", `${enemyCx - cardCx}px`);
    el.style.setProperty("--ty", `${enemyCy - cardCy}px`);
  }, [playingCardId, enemyRowRef, hand]);

  const mobilePreviewPlayability = mobilePreviewCard
    ? getPlayability(mobilePreviewCard)
    : { canPlay: false, canPlayInked: false };

  // The Scribe's passive waits for an inked card: its button calls for it.
  const inkPrompt = combatState.openingTrait === "SCRIBE_INK" || undefined;

  return (
    <>
      <div
        data-keep-selection="true"
        data-ink-prompt={inkPrompt}
        className="relative z-30 w-full lg:hidden"
      >
        {mobilePreviewCard && mobilePreviewDef && (
          <RogueModal
            open
            centered
            zIndex={1200}
            className="card-action-modal mobile-card-preview"
            title={localizeCardName(
              mobilePreviewDisplay?.definition ?? mobilePreviewDef,
              t
            )}
            width={440}
            onCancel={() => setMobilePreviewCardId(null)}
            modalRender={(node) => (
              <div
                data-keep-selection="true"
                onClick={(event) => event.stopPropagation()}
              >
                {node}
              </div>
            )}
            footer={
              <div className="card-action-footer">
                <RogueButton onClick={() => setMobilePreviewCardId(null)}>
                  {t("common.close")}
                </RogueButton>
                <RogueButton
                  type="primary"
                  disabled={
                    !(mobilePreviewInked
                      ? mobilePreviewPlayability.canPlayInked
                      : mobilePreviewPlayability.canPlay)
                  }
                  onClick={() => {
                    onPlayCard(
                      mobilePreviewCard.instanceId,
                      mobilePreviewInked
                    );
                    setMobilePreviewCardId(null);
                  }}
                >
                  {t(
                    mobilePreviewNeedsTarget
                      ? "combat.chooseTargetCta"
                      : mobilePreviewSelected
                        ? "combat.playCardCta"
                        : "combat.selectCardCta"
                  )}
                </RogueButton>
              </div>
            }
          >
            <GameCard
              instanceId={mobilePreviewCard.instanceId}
              definition={mobilePreviewDisplay?.definition ?? mobilePreviewDef}
              upgraded={
                mobilePreviewDisplay?.upgraded ?? mobilePreviewCard.upgraded
              }
              upgradeBranch={mobilePreviewCard.upgradeBranch ?? "A"}
              costModifier={
                globalCostModifier +
                (mobilePreviewDisplay?.archivistCostModifier ?? 0) +
                getCardPetrifiedCostBonus(
                  combatState,
                  mobilePreviewCard.instanceId
                )
              }
              redactionTypes={mobilePreviewDisplay?.redactionTypes ?? []}
              combatState={combatState}
              attackBonus={attackBonus}
              canPlay
              canPlayInked={mobilePreviewPlayability.canPlayInked}
              isPetrified={
                getCardPetrifiedCostBonus(
                  combatState,
                  mobilePreviewCard.instanceId
                ) > 0
              }
              isWebbed={isCardWebbed(combatState, mobilePreviewCard.instanceId)}
              isSelected={mobilePreviewSelected}
              isPendingInked={mobilePreviewInked}
              onInkedClick={() => {
                onPlayCard(mobilePreviewCard.instanceId, true);
                setMobilePreviewCardId(null);
              }}
              size="lg"
              reading
              className="!h-[288px] !w-[176px] !cursor-default shadow-[0_26px_54px_rgba(2,6,23,0.82)]"
            />
            {mobilePreviewNeedsTarget && (
              <p className="mt-2 text-center text-[11px] font-semibold leading-tight text-slate-100">
                {t("visual.previewHint")}
              </p>
            )}
          </RogueModal>
        )}
        <div className="mobile-hand-scroll flex h-[182px] w-full min-w-0 touch-pan-x items-end gap-0 overflow-x-auto overflow-y-hidden overscroll-x-contain px-1.5 pb-1 pr-1.5 [-webkit-overflow-scrolling:touch] [@media(max-height:400px)]:!h-[124px] [@media(max-height:540px)]:h-[164px]">
          <div className="mx-auto flex h-full w-max min-w-full items-end justify-center">
            {hand.map((card, index) => {
              const def = cardDefs.get(card.definitionId);
              if (!def) return null;
              const display = getDisplayedCardState(combatState, card, def);

              const { canPlay, canPlayInked } = getPlayability(card);
              const isFrozen = (
                combatState.playerDisruption?.frozenHandCardIds ?? []
              ).includes(card.instanceId);
              const isSelected = selectedCardId === card.instanceId;
              const petrifiedCostBonus = getCardPetrifiedCostBonus(
                combatState,
                card.instanceId
              );
              const isWebbed = isCardWebbed(combatState, card.instanceId);
              const fanOffset = index - (hand.length - 1) / 2;
              const fanRotateDeg = fanOffset * mobileFanRotationDeg;
              const fanLiftPx = Math.max(0, 3.5 - Math.abs(fanOffset) * 0.9);
              const selectedLiftPx = isSelected ? 9 : fanLiftPx;

              const isPlaying = playingCardId === card.instanceId;
              const mobileAnimClass = isPlaying
                ? "animate-card-play"
                : isDiscarding
                  ? "animate-card-discard"
                  : "";

              return (
                <div
                  key={`mobile-card-${card.instanceId}`}
                  data-tutorial-card={isTutorialCard(card) || undefined}
                  data-resting={!isPlaying && !isDiscarding}
                  ref={(el) => {
                    mobileWrapperRefs.current[index] = el;
                  }}
                  className={[
                    "mobile-hand-slot relative shrink-0 origin-bottom snap-start transition-all duration-200 ease-out",
                    mobileAnimClass,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  style={{
                    marginLeft: index === 0 ? 0 : -mobileOverlapPx,
                    zIndex: isSelected ? 90 : 30 + index,
                    ...(isPlaying || isDiscarding
                      ? {}
                      : {
                          transform: `translateY(-${selectedLiftPx}px) rotate(${fanRotateDeg}deg) scale(${isSelected ? 1.04 : 1})`,
                        }),
                  }}
                >
                  <MobileHandCard
                    combatState={combatState}
                    instanceId={card.instanceId}
                    attackBonus={attackBonus}
                    definition={display.definition}
                    upgraded={display.upgraded}
                    upgradeBranch={display.upgradeBranch}
                    costModifier={
                      globalCostModifier +
                      display.archivistCostModifier +
                      petrifiedCostBonus
                    }
                    isSelected={isSelected}
                    isPendingInked={isSelected && pendingInked}
                    isFrozen={isFrozen}
                    isRetained={combatState.retainedHandCardIds?.includes(
                      card.instanceId
                    )}
                    isPetrified={petrifiedCostBonus > 0}
                    isWebbed={isWebbed}
                    redactionTypes={display.redactionTypes}
                    canPlay={canPlay}
                    canPlayInked={canPlayInked}
                    onOpenPreview={() => {
                      setMobilePreviewCardId(card.instanceId);
                    }}
                    onPlay={() => {
                      vibrate(5);
                      onPlayCard(card.instanceId, false);
                    }}
                    onPlayInked={() => {
                      vibrate(5);
                      onPlayCard(card.instanceId, true);
                    }}
                  />
                </div>
              );
            })}

            {hand.length === 0 && (
              <p className="self-center text-xs text-gray-500">
                {t("combat.noCardsInHand")}
              </p>
            )}
          </div>
        </div>
      </div>

      <div
        data-hand-row
        data-ink-prompt={inkPrompt}
        data-crowded={hand.length >= CROWDED_HAND_SIZE || undefined}
        style={{ "--hand-size": hand.length } as CSSProperties}
        className="hidden h-auto w-full items-end justify-center gap-0 overflow-visible px-6 pb-3 pt-2 lg:flex"
      >
        {hand.map((card, index) => {
          const def = cardDefs.get(card.definitionId);
          if (!def) return null;
          const display = getDisplayedCardState(combatState, card, def);

          const { canPlay, canPlayInked } = getPlayability(card);
          const isFrozen = (
            combatState.playerDisruption?.frozenHandCardIds ?? []
          ).includes(card.instanceId);
          const petrifiedCostBonus = getCardPetrifiedCostBonus(
            combatState,
            card.instanceId
          );
          const isWebbed = isCardWebbed(combatState, card.instanceId);

          const isPlaying = playingCardId === card.instanceId;
          const isSelected = selectedCardId === card.instanceId;
          const isHovered = hoveredCardId === card.instanceId;
          const isOpen = isHovered || isSelected;
          const fanOffset = index - (hand.length - 1) / 2;
          const baseFanRotateDeg = fanOffset * desktopFanStepDeg;
          const baseFanLiftPx = Math.max(0, 14 - Math.abs(fanOffset) * 2.6);
          const hoverShiftPx =
            hoveredIndex === -1 || isDiscarding || isPlaying
              ? 0
              : index < hoveredIndex
                ? -desktopHoverSpreadPx
                : index > hoveredIndex
                  ? desktopHoverSpreadPx
                  : 0;
          const translateYPx = isSelected
            ? -(baseFanLiftPx + 24)
            : isHovered
              ? -(baseFanLiftPx + DESKTOP_HOVER_LIFT_PX)
              : -baseFanLiftPx;
          const rotateDeg = isOpen ? 0 : baseFanRotateDeg;
          const scale = isSelected ? 1.06 : isHovered ? 1.03 : 1;
          const stackZ = isSelected ? 120 : isHovered ? 110 : 40 + index;

          const animationClass = isPlaying
            ? "animate-card-play"
            : isDiscarding
              ? "animate-card-discard"
              : "";

          const tiltForCard =
            isHovered && tilt?.instanceId === card.instanceId ? tilt : null;

          return (
            // Cards share the room there is: side by side when they fit, and
            // just as much overlap as they need when they do not.
            <div
              key={card.instanceId}
              data-hand-place
              className="w-[var(--card-width)] min-w-0 shrink last:shrink-0"
            >
              <div
                data-hand-slot={isOpen ? "open" : "resting"}
                data-tutorial-card={isTutorialCard(card) || undefined}
                ref={(el) => {
                  wrapperRefs.current[index] = el;
                }}
                // Always the size of a card at rest: an open card is larger, and
                // nothing around it must move.
                className={[
                  "relative h-[258px] w-[var(--card-width)] origin-bottom transition-all duration-200 ease-out xl:h-[314px]",
                  animationClass,
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={{
                  zIndex: stackZ,
                  transform:
                    isPlaying || isDiscarding
                      ? undefined
                      : `translateX(${hoverShiftPx}px) translateY(${translateYPx}px) rotate(${rotateDeg}deg) scale(${scale})`,
                }}
                onMouseEnter={() => setHoveredCardId(card.instanceId)}
                onFocus={() => setHoveredCardId(card.instanceId)}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    setHoveredCardId((current) =>
                      current === card.instanceId ? null : current
                    );
                  }
                }}
                onMouseLeave={() => {
                  setHoveredCardId((current) =>
                    current === card.instanceId ? null : current
                  );
                  setTilt((current) =>
                    current?.instanceId === card.instanceId ? null : current
                  );
                }}
                onMouseMove={(e) => {
                  if (!isHovered || isPlaying || isDiscarding) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
                  const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
                  setTilt({ instanceId: card.instanceId, rx, ry });
                }}
              >
                <div
                  style={{
                    transform: tiltForCard
                      ? `perspective(700px) rotateX(${tiltForCard.rx}deg) rotateY(${tiltForCard.ry}deg)`
                      : "perspective(700px) rotateX(0deg) rotateY(0deg)",
                    transition:
                      isHovered && !isPlaying && !isDiscarding
                        ? "transform 80ms ease-out"
                        : "none",
                    willChange: isHovered ? "transform" : "auto",
                  }}
                >
                  <GameCard
                    instanceId={card.instanceId}
                    definition={display.definition}
                    costModifier={
                      globalCostModifier +
                      display.archivistCostModifier +
                      petrifiedCostBonus
                    }
                    redactionTypes={display.redactionTypes}
                    attackBonus={attackBonus}
                    combatState={combatState}
                    canPlay={canPlay}
                    canPlayInked={canPlayInked}
                    dimmed={!canPlay && !canPlayInked}
                    isSelected={isSelected}
                    isPendingInked={isSelected && pendingInked}
                    isFrozen={isFrozen}
                    isRetained={combatState.retainedHandCardIds?.includes(
                      card.instanceId
                    )}
                    isPetrified={petrifiedCostBonus > 0}
                    isWebbed={isWebbed}
                    upgraded={display.upgraded}
                    upgradeBranch={display.upgradeBranch}
                    detailMode={isOpen ? "full" : "condensed"}
                    className={
                      isTutorialCard(card)
                        ? "ring-2 ring-cyan-300/85 ring-offset-2 ring-offset-slate-950"
                        : undefined
                    }
                    onClick={() => onPlayCard(card.instanceId, false)}
                    onDoubleClick={() =>
                      onDoublePlayCard?.(card.instanceId, false)
                    }
                    onInkedClick={() => onPlayCard(card.instanceId, true)}
                    onInkedDoubleClick={() =>
                      onDoublePlayCard?.(card.instanceId, true)
                    }
                  />
                </div>
                {/* The card rises: without this strip, a mouse aiming at its foot
                  would lose it, and the card would fall and rise forever. */}
                {isHovered && !isSelected && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-full"
                    style={{ height: DESKTOP_HOVER_LIFT_PX }}
                  />
                )}
              </div>
            </div>
          );
        })}
        {hand.length === 0 && (
          <p className="text-sm text-gray-500">{t("combat.noCardsInHand")}</p>
        )}
      </div>
    </>
  );
}
