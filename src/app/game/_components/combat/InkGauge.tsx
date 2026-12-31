"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import type { PlayerState } from "@/game/schemas/entities";
import type { InkPowerType } from "@/game/schemas/enums";
import { canUseInkPower } from "@/game/engine/ink";
import {
  canPlayCard,
  canPlayCardInked,
  getCardPlayDetails,
} from "@/game/engine/cards";
import { canUseMarginTabs, MARGIN_TABS_MIN_BLOCK } from "@/game/engine/relics";
import {
  getArchiveOpeningBlock,
  getScribeOpeningBlock,
  MAX_POISON_REDUCTION,
  MAX_REFRAIN_REDUCTION,
} from "@/game/engine/opening-traits";
import type { CardDefinition } from "@/game/schemas/cards";
import type { Effect } from "@/game/schemas/effects";
import { nextRhythmCardType, REFRAIN_LENGTH } from "@/game/engine/rhythm";
import type { CombatState } from "@/game/schemas/combat-state";
import { GAME_CONSTANTS } from "@/game/constants";
import { useTranslation } from "react-i18next";
import { RogueButton, RogueTooltip } from "@/components/ui/rogue";
import { keepFrenchSpacing } from "@/lib/i18n/french-spacing";
import { Tooltip } from "../shared/Tooltip";

interface InkGaugeProps {
  player: PlayerState;
  combatState: CombatState;
  onUsePower: (power: InkPowerType) => void;
  unlockedPowers?: InkPowerType[];
  allowedPowers?: InkPowerType[] | null;
  compact?: boolean;
  onOpenPowers?: () => void;
  showDescriptions?: boolean;
  shellClassName?: string;
  labelClassName?: string;
  fillClassName?: string;
  readyPowerClassName?: string;
  /** Another way to spend Ink, listed under the powers. */
  footer?: ReactNode;
}

const ALL_INK_POWERS: { type: InkPowerType; label: string; desc: string }[] = [
  // Scribe
  {
    type: "CALLIGRAPHIE",
    label: "Calligraphie",
    desc: "Upgrade a random card in your hand for this combat",
  },
  {
    type: "ENCRE_NOIRE",
    label: "Encre Noire",
    desc: "Deal damage to all enemies based on your current Ink",
  },
  { type: "SEAL", label: "Seal", desc: "Gain 8 block" },
  // Bibliothecaire
  { type: "VISION", label: "Vision", desc: "Draw 2 cards" },
  { type: "INDEX", label: "Index", desc: "Return a discard card to your hand" },
  {
    type: "SILENCE",
    label: "Silence",
    desc: "Make the target lose its next turn; elites and bosses resist stun for 1 turn after that",
  },
  {
    type: "VENIN",
    label: "Venin",
    desc: "Poison all enemies and advance the Refrain",
  },
  {
    type: "SAIGNEMENT",
    label: "Saignement",
    desc: "Apply Bleed and advance the Refrain",
  },
  {
    type: "GRISGRIS",
    label: "Gris-Gris",
    desc: "Deal damage from Poison and Bleed",
  },
  {
    type: "DOUBLE_MISE",
    label: "Double Mise",
    desc: "Double the next card damage, then lose energy next turn",
  },
  {
    type: "PACTE_SANG",
    label: "Pacte de Sang",
    desc: "Pay 6 HP to gain 3 Ink. Requires more than 6 HP.",
  },
  {
    type: "FRENETIQUE",
    label: "Frenetique",
    desc: "Draw 3 cards, randomly discard 1",
  },
  // Legacy
  { type: "REWRITE", label: "Rewrite", desc: "Retrieve a card from discard" },
  { type: "LOST_CHAPTER", label: "Lost Chapter", desc: "Draw 2 cards" },
];

function advancesRefrain(power: InkPowerType) {
  return power === "VENIN" || power === "SAIGNEMENT" || power === "GRISGRIS";
}

export function MarginTabsStatus({
  combat,
  block,
}: {
  combat: CombatState;
  block: number;
}) {
  const { t } = useTranslation();
  if (
    combat.phase !== "PLAYER_TURN" ||
    combat.enemies.length < 3 ||
    !canUseMarginTabs(combat)
  )
    return null;
  const active = combat.hand.length >= 3;
  // Announce the relic's Block only when ending the turn now would grant it.
  const hint = !active
    ? t("inkGauge.marginTabsHand", { count: combat.hand.length })
    : combat.relicFlags?.turn_margin_tabs_ready
      ? t("inkGauge.marginTabsReady", { min: MARGIN_TABS_MIN_BLOCK })
      : block < MARGIN_TABS_MIN_BLOCK
        ? t("inkGauge.marginTabsPlay", { min: MARGIN_TABS_MIN_BLOCK })
        : null;
  return (
    <p
      role="status"
      className="mb-1 text-center text-xs leading-4 text-slate-200"
    >
      <strong className={active ? "text-cyan-200" : "text-amber-300"}>
        {active
          ? t("inkGauge.marginTabsBlock", { block })
          : t("inkGauge.marginTabsInactive")}
      </strong>{" "}
      {hint}
    </p>
  );
}

/** A passive power that can trigger right now: worth more than a line of text. */
const PASSIVE_READY_CLASS =
  "mx-auto mb-1 w-fit max-w-full rounded-full border border-cyan-300/70 bg-cyan-950/90 px-3 py-0.5 text-center text-xs font-semibold text-cyan-50 shadow-[0_0_14px_rgba(34,211,238,0.25)] lg:text-sm";

export function ScribeOpeningStatus({
  combat,
  cardDefs,
}: {
  combat: CombatState;
  cardDefs: Map<string, CardDefinition>;
}) {
  const { t } = useTranslation();
  if (
    combat.openingTrait !== "SCRIBE_INK" ||
    combat.phase !== "PLAYER_TURN" ||
    !combat.hand.some((card) =>
      canPlayCardInked(combat, card.instanceId, cardDefs)
    )
  ) {
    return null;
  }

  const block = getScribeOpeningBlock(combat);
  return (
    <p role="status" className={PASSIVE_READY_CLASS}>
      {t("inkGauge.firstInkedCard")}
      {block > 0 && <strong> {t("inkGauge.groupBlock", { block })}</strong>}
    </p>
  );
}

/** Whether a card in hand can trigger the given effect right now. */
function canPlayEffect(
  combat: CombatState,
  cardDefs: Map<string, CardDefinition>,
  type: Effect["type"]
): boolean {
  return combat.hand.some((card) => {
    const definition = cardDefs.get(card.definitionId);
    if (!definition || !canPlayCard(combat, card.instanceId, cardDefs)) {
      return false;
    }
    const triggers = (inked: boolean) =>
      getCardPlayDetails(
        combat,
        definition,
        card.upgraded,
        inked,
        0,
        card.upgradeBranch ?? "A"
      ).effects.some((effect) => effect.type === type);
    return (
      triggers(false) ||
      (canPlayCardInked(combat, card.instanceId, cardDefs) && triggers(true))
    );
  });
}

/** Announces the Librarian's or the Fool's passive when it can trigger. */
export function PassiveReadyStatus({
  combat,
  cardDefs,
  unlockedPowers,
}: {
  combat: CombatState;
  cardDefs: Map<string, CardDefinition>;
  unlockedPowers?: InkPowerType[];
}) {
  const { t } = useTranslation();
  if (combat.phase !== "PLAYER_TURN") return null;
  const archiveBlock = getArchiveOpeningBlock(combat);
  const archives =
    archiveBlock > 0 && canPlayEffect(combat, cardDefs, "ARCHIVE_AND_DRAW");
  const borrows =
    combat.openingTrait === "FOU_DEBT" &&
    ((unlockedPowers?.includes("DOUBLE_MISE") &&
      canUseInkPower(combat, "DOUBLE_MISE")) ||
      canPlayEffect(combat, cardDefs, "TAKE_ENERGY_DEBT"));
  if (!archives && !borrows) return null;

  return (
    <p role="status" className={PASSIVE_READY_CLASS}>
      {t(archives ? "inkGauge.firstArchive" : "inkGauge.firstDebt")}
      {archives && (
        <strong> {t("inkGauge.groupBlock", { block: archiveBlock })}</strong>
      )}
    </p>
  );
}

export function RefrainStatus({
  combatState,
  unlockedPowers,
}: Pick<InkGaugeProps, "combatState" | "unlockedPowers">) {
  const { t } = useTranslation();
  const ready = combatState.openingTrait === "GRIOT_REFRAIN";
  const active = combatState.openingTrait === "GRIOT_REFRAIN_ACTIVE";
  if (!ready && !active && !unlockedPowers?.some(advancesRefrain)) return null;
  const beat = (combatState.rhythmStreak ?? 0) % REFRAIN_LENGTH;
  const nextType = nextRhythmCardType(combatState.lastPlayedCardType);

  return (
    <div
      role="status"
      // Raised cards reach over the end of the zone above them: keep clear.
      className="mb-1 flex flex-wrap items-center justify-center gap-x-2 text-xs leading-4 text-slate-200 lg:-mt-1.5 lg:mb-2.5"
    >
      <Tooltip
        content={t("inkGauge.refrainHelp")}
        contentClassName="w-72 max-w-[90vw] whitespace-normal"
      >
        <strong
          // A tap gives it the focus, which opens the explanation on a phone.
          tabIndex={0}
          className={cn(
            "cursor-help tabular-nums underline decoration-dotted underline-offset-2",
            beat === REFRAIN_LENGTH - 1 ? "text-amber-300" : "text-cyan-200"
          )}
        >
          {t("inkGauge.refrain", { beat, total: REFRAIN_LENGTH })}
        </strong>
      </Tooltip>
      <span className="text-amber-100">{t("inkGauge.refrainReward")}</span>
      <span>
        {nextType === "ATTACK"
          ? t("inkGauge.nextRhythmAttack")
          : nextType === "SKILL"
            ? t("inkGauge.nextRhythmSkill")
            : t("inkGauge.startRhythm")}
      </span>
      {beat > 0 && nextType && (
        <span className="text-center text-slate-300">
          {t(
            nextType === "ATTACK"
              ? "inkGauge.refrainBreakSkill"
              : "inkGauge.refrainBreakAttack"
          )}
        </span>
      )}
      {(ready || active) && (
        <span className={active ? "text-emerald-300" : "text-cyan-200"}>
          {t(active ? "inkGauge.beatActive" : "inkGauge.firstBeat", {
            max: MAX_REFRAIN_REDUCTION,
            poison: MAX_POISON_REDUCTION,
          })}
        </span>
      )}
    </div>
  );
}

export function InkGauge({
  player,
  combatState,
  onUsePower,
  unlockedPowers = ["REWRITE"],
  allowedPowers = null,
  compact = false,
  onOpenPowers,
  showDescriptions = false,
  shellClassName,
  labelClassName,
  fillClassName,
  readyPowerClassName,
  footer,
}: InkGaugeProps) {
  const { t } = useTranslation();
  const inkPowers = ALL_INK_POWERS.filter((p) =>
    unlockedPowers.includes(p.type)
  );
  const powerDescription = (power: (typeof ALL_INK_POWERS)[number]) => {
    const description = t(`inkGauge.powers.${power.type}.desc`, power.desc);
    return advancesRefrain(power.type)
      ? `${description} ${t("inkGauge.refrainPower")}`
      : description;
  };
  const powerRequirement = (power: InkPowerType, cost: number) =>
    cost > player.inkMax
      ? " " + t("inkGauge.capacityRequired", { cost })
      : power === "PACTE_SANG"
        ? " " +
          t("inkGauge.hpAfterPayment", {
            hp: Math.max(
              0,
              player.currentHp - GAME_CONSTANTS.PACTE_SANG_HP_COST
            ),
          })
        : "";
  const percent = Math.max(
    0,
    Math.min(100, (player.inkCurrent / player.inkMax) * 100)
  );

  if (compact) {
    if (onOpenPowers) {
      return (
        <RogueButton
          type="text"
          onClick={onOpenPowers}
          className="!flex !h-11 !w-full !min-w-0 !flex-col !items-center !justify-center !gap-0 !rounded-lg !border !border-cyan-600/50 !bg-cyan-950/60 !px-2 !text-[13px] !leading-4 !text-cyan-100"
        >
          <span className="font-bold tabular-nums">
            {t("inkGauge.ink")} {player.inkCurrent}/{player.inkMax}
          </span>
          <span className="text-xs">{t("visual.powers")} ›</span>
        </RogueButton>
      );
    }
    return (
      <div
        className={cn(
          "space-y-1 rounded-lg border border-cyan-700/70 bg-cyan-950/35 p-1",
          shellClassName
        )}
      >
        <div className="flex items-center gap-1">
          <span
            className={cn(
              "text-[9px] font-semibold text-cyan-300",
              labelClassName
            )}
          >
            {t("inkGauge.ink")} {player.inkCurrent}/{player.inkMax}
          </span>
          <div className="relative h-1.5 flex-1 rounded bg-slate-700">
            <div
              className={cn(
                "h-full rounded bg-cyan-500 transition-all duration-300",
                fillClassName
              )}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
        <div className="flex gap-1 overflow-x-auto">
          {inkPowers.map((power) => {
            const isAllowedByTutorial =
              allowedPowers == null || allowedPowers.includes(power.type);
            const canUse =
              isAllowedByTutorial && canUseInkPower(combatState, power.type);
            const cost = GAME_CONSTANTS.INK_POWER_COSTS[power.type];
            const tooltip =
              t("inkGauge.powerTooltip", {
                description: powerDescription(power),
                cost,
              }) + powerRequirement(power.type, cost);

            return (
              <RogueTooltip key={power.type} title={tooltip}>
                <RogueButton
                  type="text"
                  className={cn(
                    "!h-auto !max-w-full !shrink-0 !whitespace-normal !rounded !px-1.5 !py-0.5 !text-[9px] !font-semibold !leading-tight !transition",
                    canUse
                      ? (readyPowerClassName ??
                          "!bg-cyan-700 !text-cyan-100 hover:!bg-cyan-600")
                      : "!cursor-not-allowed !bg-gray-700 !text-gray-500"
                  )}
                  disabled={!canUse}
                  data-tutorial-power={
                    allowedPowers?.includes(power.type) || undefined
                  }
                  onClick={() => onUsePower(power.type)}
                >
                  {t(`inkGauge.powers.${power.type}.label`, power.label)} (
                  {cost})
                </RogueButton>
              </RogueTooltip>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "space-y-1 rounded-lg border border-cyan-700/70 bg-cyan-950/40 p-1.5 lg:space-y-1.5 lg:p-2",
        shellClassName
      )}
    >
      {/* Ink bar */}
      <div className="flex items-center gap-1.5 lg:gap-2">
        <span
          className={cn(
            "text-[10px] font-medium text-cyan-400 lg:text-[13px]",
            labelClassName
          )}
        >
          {t("inkGauge.ink")}
        </span>
        <RogueTooltip title={showDescriptions ? undefined : t("inkGauge.help")}>
          <div className="relative h-2.5 flex-1 rounded bg-slate-700 lg:h-4">
            <div
              className={cn(
                "h-full rounded bg-cyan-500 transition-all duration-300",
                fillClassName
              )}
              style={{ width: `${percent}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow lg:text-[13px]">
              {player.inkCurrent}/{player.inkMax}
            </span>
          </div>
        </RogueTooltip>
      </div>
      {showDescriptions && (
        <p className="px-0.5 text-xs leading-snug text-slate-200">
          {keepFrenchSpacing(t("inkGauge.help"))}
        </p>
      )}

      {/* Ink powers */}
      <div
        className={cn(
          "grid gap-1",
          showDescriptions ? "grid-cols-1" : "grid-cols-2"
        )}
      >
        {inkPowers.map((power) => {
          const isAllowedByTutorial =
            allowedPowers == null || allowedPowers.includes(power.type);
          const canUse =
            isAllowedByTutorial && canUseInkPower(combatState, power.type);
          const cost = GAME_CONSTANTS.INK_POWER_COSTS[power.type];
          const localizedLabel = t(
            `inkGauge.powers.${power.type}.label`,
            power.label
          );
          const tooltip =
            t("inkGauge.powerTooltip", {
              description: powerDescription(power),
              cost,
            }) + powerRequirement(power.type, cost);

          return (
            <RogueTooltip
              key={power.type}
              // The window already says it, and the bubble would cover the help.
              title={showDescriptions ? undefined : tooltip}
              className="!block !min-w-0"
            >
              <RogueButton
                type="text"
                className={cn(
                  "!h-auto !w-full !min-w-0 !overflow-hidden !rounded !px-1 !py-1 !text-center !transition lg:!py-1.5",
                  "[&>span]:!inline-flex [&>span]:!w-full [&>span]:!min-w-0 [&>span]:!items-center [&>span]:!justify-center",
                  canUse
                    ? (readyPowerClassName ??
                        "!bg-cyan-700 !text-cyan-100 hover:!bg-cyan-600")
                    : "!cursor-not-allowed !bg-gray-700 !text-gray-500"
                )}
                disabled={!canUse}
                data-tutorial-power={
                  allowedPowers?.includes(power.type) || undefined
                }
                onClick={() => onUsePower(power.type)}
              >
                <span className="flex min-w-0 flex-col items-center gap-1 text-center">
                  <span className="block max-w-full text-[9px] font-semibold leading-tight [overflow-wrap:anywhere] lg:text-[11px]">
                    {localizedLabel}
                  </span>
                  {showDescriptions && (
                    <span className="block whitespace-normal text-xs font-normal leading-relaxed text-slate-200">
                      {powerDescription(power)}
                      {powerRequirement(power.type, cost)}
                    </span>
                  )}
                  <span className="border-current/20 inline-flex min-w-[22px] items-center justify-center rounded-full border bg-black/20 px-1.5 py-0.5 text-xs font-black leading-none text-current">
                    {cost}
                  </span>
                </span>
              </RogueButton>
            </RogueTooltip>
          );
        })}
      </div>
      {footer}
    </div>
  );
}
