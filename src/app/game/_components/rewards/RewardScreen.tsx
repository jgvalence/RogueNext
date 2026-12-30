"use client";

import { useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import type { CardDefinition } from "@/game/schemas/cards";
import type { BiomeResource } from "@/game/schemas/enums";
import type { RelicDefinitionData } from "@/game/data/relics";
import type { AllyDefinition } from "@/game/schemas/entities";
import type { Effect } from "@/game/schemas/effects";
import { hasBossBonus } from "@/game/engine/rewards";
import { cn } from "@/lib/utils/cn";
import { RogueButton, RogueTag } from "@/components/ui/rogue";
import {
  localizeAllyAbilityName,
  describeAlly,
  localizeAllyName,
  localizeRelicDescription,
  localizeRelicName,
  localizeUsableItemDescription,
  localizeUsableItemName,
} from "@/lib/i18n/entity-text";
import { localizeBuffName } from "@/lib/i18n/card-text";
import { formatResourceAmount } from "@/lib/i18n/resource-text";
import { GameCard } from "../combat/GameCard";
import { CardActionModal } from "../shared/CardActionModal";
import { ConfirmModal } from "../shared/ConfirmModal";
import { CostlyCardNote } from "../shared/CostlyCardNote";
import { GuideNote } from "../shared/GuideNote";
import { NewBestiaryEntries } from "../shared/NewBestiaryEntries";
import { useOpenAtTop } from "../shared/use-open-at-top";
import { RewardCardOption } from "./RewardCardOption";
import { useCompactRewardLayout } from "./use-compact-reward-layout";

interface RewardScreenProps {
  gold: number;
  /** To warn about a card this hero cannot pay for. */
  energyPerTurn: number;
  cardChoices: CardDefinition[];
  biomeResources: Partial<Record<BiomeResource, number>>;
  relicChoices: RelicDefinitionData[];
  allyChoices: AllyDefinition[];
  bossMaxHpBonus?: number | null;
  /** A boss gives a rare card, then a bonus: one screen after the other. */
  isBoss?: boolean;
  isElite?: boolean;
  /** Enemies this fight added to the Bestiary. */
  newBestiaryNames?: string[];
  /** Allies who died in this fight: they leave the run. */
  fallenAllyNames?: string[];
  /** The item found in the fight, already in the bag. */
  foundItemId?: string | null;
  onPickCard: (definitionId: string) => void;
  onPickRelic: (relicId: string) => void;
  onPickAlly: (allyId: string) => void;
  onPickMaxHp?: (amount: number) => void;
  onSkip: () => void;
  /** Gold a restored story gives for leaving the cards behind. */
  cardRefusalGold?: number;
  rerollsRemaining?: number;
  onRerollCards?: () => void;
  showFirstRewardTutorial?: boolean;
  onDismissFirstRewardTutorial?: () => void;
  /** "auto" switches to compact rows on phones and short landscape screens. */
  cardLayout?: "auto" | "compact" | "cards";
}

type PendingChoice =
  | { kind: "card"; card: CardDefinition }
  | { kind: "relic"; relic: RelicDefinitionData }
  | { kind: "ally"; ally: AllyDefinition }
  | { kind: "maxHp"; amount: number };

export function RewardScreen({
  gold,
  energyPerTurn,
  cardChoices,
  biomeResources,
  relicChoices,
  allyChoices,
  bossMaxHpBonus,
  isBoss = false,
  isElite = false,
  newBestiaryNames = [],
  fallenAllyNames = [],
  foundItemId = null,
  onPickCard,
  onPickRelic,
  onPickAlly,
  onPickMaxHp,
  onSkip,
  cardRefusalGold = 0,
  rerollsRemaining,
  onRerollCards,
  showFirstRewardTutorial = false,
  onDismissFirstRewardTutorial,
  cardLayout = "auto",
}: RewardScreenProps) {
  const { t } = useTranslation();
  const [pending, setPending] = useState<PendingChoice | null>(null);
  const [cardAdded, setCardAdded] = useState(false);
  const claimedStep = useRef<"card" | "bonus" | null>(null);
  const prefersCompact = useCompactRewardLayout();
  const compact =
    cardLayout === "compact" || (cardLayout === "auto" && prefersCompact);
  const hasCardChoices = cardChoices.length > 0;
  const hasBonusChoices = hasBossBonus({
    relicChoices,
    allyChoices,
    bossMaxHpBonus: bossMaxHpBonus ?? null,
  });
  const bossStep = hasCardChoices ? 1 : 2;
  const screenRef = useRef<HTMLDivElement>(null);
  useOpenAtTop(screenRef, isBoss ? bossStep : 1);

  const claimPending = () => {
    if (!pending) return;
    // A double tap on the confirmation must never claim a reward twice.
    const step = pending.kind === "card" ? "card" : "bonus";
    if (claimedStep.current === step) return;
    claimedStep.current = step;
    setPending(null);
    switch (pending.kind) {
      case "card":
        setCardAdded(true);
        return onPickCard(pending.card.id);
      case "relic":
        return onPickRelic(pending.relic.id);
      case "ally":
        return onPickAlly(pending.ally.id);
      case "maxHp":
        return onPickMaxHp?.(pending.amount);
    }
  };
  const renderCardChoices = () =>
    compact ? (
      <ul
        className="reward-option-list"
        aria-label={t("reward.compact.listLabel")}
      >
        {cardChoices.map((card, i) => (
          <li
            key={card.id}
            className="animate-reward-enter"
            style={{ animationDelay: `${200 + i * 55}ms` }}
          >
            <RewardCardOption
              card={card}
              energyPerTurn={energyPerTurn}
              onInspect={() => setPending({ kind: "card", card })}
            />
          </li>
        ))}
      </ul>
    ) : (
      <div className="reward-card-choices">
        {cardChoices.map((card, i) => (
          <div
            key={card.id}
            className="animate-reward-enter flex-col gap-2 [&>[data-card-reading]]:flex-1"
            style={{ animationDelay: `${200 + i * 55}ms` }}
          >
            <GameCard
              definition={card}
              canPlay={true}
              onClick={() => setPending({ kind: "card", card })}
              size="lg"
              reading
            />
            <CostlyCardNote card={card} energyPerTurn={energyPerTurn} />
          </div>
        ))}
      </div>
    );
  const renderBonusChoices = (firstDelay: number) => {
    const choices: { key: string; content: ReactNode }[] = [
      ...relicChoices.map((relic) => ({
        key: relic.id,
        content: (
          <RelicCard
            relic={relic}
            onInspect={() => setPending({ kind: "relic", relic })}
          />
        ),
      })),
      ...allyChoices.map((ally) => ({
        key: ally.id,
        content: (
          <AllyCard
            ally={ally}
            onInspect={() => setPending({ kind: "ally", ally })}
          />
        ),
      })),
    ];
    if (bossMaxHpBonus)
      choices.push({
        key: "max-hp",
        content: (
          <MaxHpCard
            amount={bossMaxHpBonus}
            onInspect={() =>
              setPending({ kind: "maxHp", amount: bossMaxHpBonus })
            }
          />
        ),
      });
    return choices.map(({ key, content }, i) => (
      <div
        key={key}
        className="animate-reward-enter"
        style={{ animationDelay: `${firstDelay + i * 55}ms` }}
      >
        {content}
      </div>
    ));
  };
  const resourceEntries = Object.entries(biomeResources).filter(
    ([, v]) => (v ?? 0) > 0
  );
  const hasAnyChoice = hasCardChoices || hasBonusChoices;
  const getSkipLabel = (key: "reward.skip" | "reward.skipCard") =>
    hasCardChoices && cardRefusalGold > 0
      ? t("reward.skipForGold", { label: t(key), gold: cardRefusalGold })
      : t(key);

  return (
    <div
      ref={screenRef}
      className="reward-screen relative flex flex-col items-center gap-6 py-4 sm:py-8"
    >
      {/* Atmospheric background glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_40%_at_50%_0%,rgba(34,197,94,0.08),transparent)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_30%_at_50%_15%,rgba(250,204,21,0.05),transparent)]" />

      <div className="reward-summary">
        <h2
          className="animate-reward-enter text-2xl font-bold text-green-400"
          style={{ animationDelay: "0ms" }}
        >
          {t("reward.victory")}
        </h2>

        <div
          className="animate-reward-enter text-lg text-yellow-400"
          style={{ animationDelay: "60ms" }}
        >
          +{gold} {t("reward.gold")}
        </div>

        {resourceEntries.length > 0 && (
          <div
            className="flex animate-reward-enter flex-wrap items-center justify-center gap-2"
            style={{ animationDelay: "110ms" }}
          >
            <span className="text-xs text-slate-200">
              {t("reward.forLibrary")}
            </span>
            {resourceEntries.map(([key, val]) => (
              <RogueTag
                key={key}
                bordered
                className="rounded border-amber-700/50 bg-amber-950/60 px-2.5 py-1 text-xs font-semibold text-amber-300"
              >
                +{formatResourceAmount(t, key, val ?? 0)}
              </RogueTag>
            ))}
          </div>
        )}
        {foundItemId && (
          <p className="max-w-xl animate-reward-enter rounded-lg border border-cyan-500/50 bg-cyan-950/60 px-3 py-1.5 text-center text-sm text-cyan-50">
            {t("reward.foundItem")}{" "}
            <strong>{localizeUsableItemName(foundItemId, foundItemId)}</strong>
            {" · "}
            {localizeUsableItemDescription(foundItemId, "")}
          </p>
        )}
        {fallenAllyNames.map((name) => (
          <p key={name} className="m-0 text-[13px] leading-snug text-rose-200">
            {t("ally.lost", { name })}
          </p>
        ))}
        <NewBestiaryEntries names={newBestiaryNames} />
      </div>
      {showFirstRewardTutorial && (
        <GuideNote
          textKey="reward.firstRewardTutorial"
          onClose={() => onDismissFirstRewardTutorial?.()}
        />
      )}

      {isBoss && (
        <>
          <div
            className="flex animate-reward-enter flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-center"
            style={{ animationDelay: "160ms" }}
            aria-live="polite"
          >
            {hasBonusChoices && (
              <span className="rounded-full border border-amber-400/40 bg-amber-950/60 px-3 py-0.5 text-[13px] font-semibold text-amber-200">
                {t("reward.step", { current: bossStep, total: 2 })}
              </span>
            )}
            {cardAdded && !hasCardChoices && (
              <span className="text-sm text-green-400">
                {t("reward.cardPicked")}
              </span>
            )}
            <span className="text-base font-semibold text-yellow-300">
              {hasCardChoices
                ? t(
                    cardChoices.every((card) => card.rarity === "RARE")
                      ? "reward.chooseRareCard"
                      : "reward.chooseCard"
                  )
                : t(
                    hasBonusChoices
                      ? "reward.chooseOne"
                      : "reward.noRewardChoices"
                  )}
            </span>
          </div>
          {hasCardChoices ? (
            <>
              {renderCardChoices()}
              <div
                className="reward-actions flex animate-reward-enter items-center gap-3"
                style={{ animationDelay: `${200 + cardChoices.length * 55}ms` }}
              >
                <SkipButton
                  label={getSkipLabel("reward.skipCard")}
                  onClick={onSkip}
                />
              </div>
            </>
          ) : (
            <div className="flex flex-wrap justify-center gap-3">
              {renderBonusChoices(200)}
            </div>
          )}
          {!hasAnyChoice && (
            <SkipButton label={t("reward.continue")} onClick={onSkip} />
          )}
        </>
      )}

      {isElite && !isBoss && (
        <>
          <p
            className="animate-reward-enter text-base font-semibold text-yellow-300"
            style={{ animationDelay: "160ms" }}
          >
            {t(hasAnyChoice ? "reward.chooseOne" : "reward.noRewardChoices")}
          </p>
          {compact && renderCardChoices()}
          <div className="reward-card-choices">
            {!compact &&
              cardChoices.map((card, i) => (
                <div
                  key={card.id}
                  className="animate-reward-enter flex-col gap-2 [&>[data-card-reading]]:flex-1"
                  style={{ animationDelay: `${200 + i * 55}ms` }}
                >
                  <GameCard
                    definition={card}
                    canPlay={true}
                    onClick={() => setPending({ kind: "card", card })}
                    size="lg"
                    reading
                  />
                  <CostlyCardNote card={card} energyPerTurn={energyPerTurn} />
                </div>
              ))}
            {renderBonusChoices(200 + cardChoices.length * 55)}
          </div>
          <SkipButton
            label={
              hasAnyChoice ? getSkipLabel("reward.skip") : t("reward.continue")
            }
            onClick={onSkip}
          />
        </>
      )}

      {!isBoss && !isElite && (
        <>
          <p
            className="reward-instruction animate-reward-enter text-sm text-gray-400"
            style={{ animationDelay: "160ms" }}
          >
            {t("reward.chooseCardToAdd")}
          </p>
          {renderCardChoices()}
          <div
            className="reward-actions flex animate-reward-enter items-center gap-3"
            style={{ animationDelay: `${200 + cardChoices.length * 55}ms` }}
          >
            {rerollsRemaining !== undefined &&
              rerollsRemaining > 0 &&
              onRerollCards && (
                <RogueButton
                  type="text"
                  className="!h-auto !rounded-lg !border !border-indigo-600/60 !px-4 !py-2 !text-sm !text-indigo-300 !transition hover:!border-indigo-400 hover:!bg-indigo-950/40"
                  onClick={onRerollCards}
                >
                  {t("reward.reroll")} ({rerollsRemaining})
                </RogueButton>
              )}
            <SkipButton label={getSkipLabel("reward.skip")} onClick={onSkip} />
          </div>
        </>
      )}
      {pending?.kind === "card" && (
        <CardActionModal
          card={pending.card}
          actionLabel={t("reward.pickThisCard")}
          onAction={claimPending}
          onCancel={() => setPending(null)}
        />
      )}
      {pending && pending.kind !== "card" && (
        <ConfirmModal
          title={t(PICK_LABELS[pending.kind])}
          onConfirm={claimPending}
          onCancel={() => setPending(null)}
        >
          {pending.kind === "relic" && (
            <RelicSummary relic={pending.relic} large />
          )}
          {pending.kind === "ally" && <AllySummary ally={pending.ally} large />}
          {pending.kind === "maxHp" && (
            <MaxHpSummary amount={pending.amount} large />
          )}
        </ConfirmModal>
      )}
    </div>
  );
}

const PICK_LABELS = {
  relic: "reward.pickThisRelic",
  ally: "reward.pickThisAlly",
  maxHp: "reward.pickThisBonus",
} as const;

function SkipButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <RogueButton
      type="text"
      className="!h-auto !rounded-lg !border !border-gray-600 !px-6 !py-2 !text-sm !text-gray-400 !transition hover:!bg-gray-800"
      onClick={onClick}
    >
      {label}
    </RogueButton>
  );
}

interface SummaryProps {
  /** Larger in the confirmation than on the offer itself. */
  large?: boolean;
}

const WRAP = "block w-full whitespace-normal [overflow-wrap:anywhere]";

function MaxHpSummary({ amount, large }: SummaryProps & { amount: number }) {
  const { t } = useTranslation();
  return (
    <span className="flex w-full flex-col items-center gap-2 text-center">
      <span className="text-xs font-semibold uppercase tracking-widest text-red-400">
        {t("reward.vitality")}
      </span>
      <span
        className={cn(
          WRAP,
          "font-bold leading-tight text-white",
          large ? "text-xl" : "text-sm"
        )}
      >
        +{amount} {t("reward.maxHp")}
      </span>
      <span
        className={cn(
          WRAP,
          "leading-relaxed text-red-200",
          large ? "text-base" : "text-xs"
        )}
      >
        {t("reward.maxHpDescription")}
      </span>
    </span>
  );
}

function MaxHpCard({
  amount,
  onInspect,
}: {
  amount: number;
  onInspect: () => void;
}) {
  return (
    <RogueButton
      onClick={onInspect}
      type="text"
      className="!flex !h-auto !w-40 !min-w-0 !flex-col !items-center !gap-2 !whitespace-normal !rounded-xl !border-2 !border-red-700 !bg-red-950/40 !p-4 !text-center !transition hover:!border-red-500 hover:!bg-red-950/60"
    >
      <MaxHpSummary amount={amount} />
    </RogueButton>
  );
}

function AllySummary({ ally, large }: SummaryProps & { ally: AllyDefinition }) {
  const { t } = useTranslation();
  return (
    <span className="flex w-full flex-col items-center gap-2 text-center">
      <span className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
        {t("reward.ally")}
      </span>
      <span
        className={cn(
          WRAP,
          "font-bold leading-tight text-white",
          large ? "text-xl" : "text-sm"
        )}
      >
        {localizeAllyName(ally.id, ally.name)}
      </span>
      <span className={cn("text-cyan-200", large ? "text-sm" : "text-xs")}>
        {describeAlly(ally, t)}
      </span>
      <span className="mt-1 block w-full space-y-1 text-left">
        {ally.abilities.map((ability, i) => (
          <span
            key={`${ally.id}-ability-${i}`}
            className="block rounded border border-cyan-800/70 bg-cyan-900/40 px-2 py-1"
          >
            <span
              className={cn(
                WRAP,
                "font-semibold leading-tight text-cyan-100",
                large ? "text-base" : "text-[11px]"
              )}
            >
              {localizeAllyAbilityName(ally.id, ability.name)}
            </span>
            <span
              className={cn(
                WRAP,
                "leading-relaxed text-cyan-300",
                large ? "text-sm" : "text-[10px]"
              )}
            >
              {formatTarget(ability.target, t)} -{" "}
              {formatEffects(ability.effects, t)}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}

function AllyCard({
  ally,
  onInspect,
}: {
  ally: AllyDefinition;
  onInspect: () => void;
}) {
  return (
    <RogueButton
      onClick={onInspect}
      type="text"
      className="!flex !h-auto !w-40 !min-w-0 !flex-col !items-center !gap-2 !whitespace-normal !rounded-xl !border-2 !border-cyan-700 !bg-cyan-950/40 !p-4 !text-center !transition hover:!border-cyan-500 hover:!bg-cyan-950/60"
    >
      <AllySummary ally={ally} />
    </RogueButton>
  );
}

function formatTarget(target: string | undefined, t: TFunction): string {
  switch (target) {
    case "ALL_ENEMIES":
      return t("reward.target.allEnemies");
    case "LOWEST_HP_ENEMY":
      return t("reward.target.lowestHpEnemy");
    case "ALLY_PRIORITY":
      return t("reward.target.allyPriority");
    case "SELF":
      return t("reward.target.self");
    case "PLAYER":
    default:
      return t("reward.target.player");
  }
}

function formatEffects(effects: Effect[], t: TFunction): string {
  return effects.map((effect) => formatEffect(effect, t)).join(", ");
}

function formatEffect(effect: Effect, t: TFunction): string {
  switch (effect.type) {
    case "DAMAGE":
      return t("reward.effect.damage", { value: effect.value });
    case "DAMAGE_EQUAL_BLOCK":
      return t("reward.effect.damageEqualBlock");
    case "DAMAGE_PER_DEBUFF":
      return t("reward.effect.damagePerDebuff", {
        value: effect.value,
        buff: effect.buff ?? "status",
      });
    case "DAMAGE_IF_TARGET_HAS_DEBUFF":
      return t("reward.effect.damageIfTargetHasDebuff", {
        value: effect.value,
        buff: effect.buff ?? "status",
      });
    case "DAMAGE_PER_THIS_CARD_PLAYED":
      return t("reward.effect.damagePerThisCardPlayed", {
        value: effect.value,
      });
    case "DAMAGE_PER_CURRENT_INK":
      return t("reward.effect.damagePerCurrentInk", {
        value: effect.value,
      });
    case "DAMAGE_PER_CLOG_IN_DISCARD":
      return t("reward.effect.damagePerClogInDiscard", {
        value: effect.value,
      });
    case "DAMAGE_PER_EXHAUSTED_CARD":
      return t("reward.effect.damagePerExhaustedCard", {
        value: effect.value,
      });
    case "DAMAGE_PER_DRAWN_THIS_TURN":
      return t("reward.effect.damagePerDrawnThisTurn", {
        value: effect.value,
      });
    case "DAMAGE_BONUS_IF_UPGRADED_IN_HAND":
      return t("reward.effect.damageBonusIfUpgradedInHand", {
        value: effect.value,
      });
    case "HEAL":
      return t("reward.effect.heal", { value: effect.value });
    case "BLOCK":
      return t("reward.effect.block", { value: effect.value });
    case "BLOCK_PER_CURRENT_INK":
      return t("reward.effect.blockPerCurrentInk", {
        value: effect.value,
      });
    case "BLOCK_PER_DEBUFF":
      return t("reward.effect.blockPerDebuff", {
        value: effect.value,
        buff: effect.buff ?? "status",
      });
    case "BLOCK_PER_EXHAUSTED_CARD":
      return t("reward.effect.blockPerExhaustedCard", {
        value: effect.value,
      });
    case "APPLY_BUFF_PER_EXHAUSTED_CARD":
      return t("reward.effect.applyBuffPerExhaustedCard", {
        value: effect.value,
        buff: effect.buff ?? "status",
      });
    case "STRENGTH_ON_INK_SPENT":
      return t("reward.effect.strengthOnInkSpent", { value: effect.value });
    case "RETRIGGER_THORNS_ON_WEAK_ATTACK":
      return t("reward.effect.retriggerThornsOnWeakAttack", {
        value: effect.value,
      });
    case "DRAW_CARDS":
      return t("reward.effect.drawCards", { value: effect.value });
    case "DOUBLE_POISON":
      return t("reward.effect.doublePoison");
    case "GAIN_INK":
      return t("reward.effect.gainInk", { value: effect.value });
    case "GAIN_ENERGY":
      return t("reward.effect.gainEnergy", { value: effect.value });
    case "GAIN_FOCUS":
      return t("reward.effect.gainFocus", { value: effect.value });
    case "GAIN_STRENGTH":
      return t("reward.effect.gainStrength", { value: effect.value });
    case "APPLY_BUFF":
      return t("reward.effect.applyBuff", {
        buff: localizeBuffName(effect.buff, t),
        value: effect.value,
      });
    case "APPLY_DEBUFF":
      return t("reward.effect.applyDebuff", {
        buff: localizeBuffName(effect.buff, t),
        value: effect.value,
      });
    case "DRAIN_INK":
      return t("reward.effect.drainInk", { value: effect.value });
    case "EXHAUST":
      return t("reward.effect.exhaust");
    case "ADD_CARD_TO_DRAW":
      return t("gameCard.effect.addToDraw");
    case "ADD_CARD_TO_DISCARD":
      return t("gameCard.effect.addToDiscard");
    case "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND":
      return t("reward.effect.moveRandomNonClogDiscardToHand", {
        value: effect.value,
      });
    case "FREEZE_HAND_CARDS":
      return t("reward.effect.freezeHandCards", { value: effect.value });
    case "NEXT_DRAW_TO_DISCARD_THIS_TURN":
      return t("reward.effect.nextDrawToDiscardThisTurn");
    case "INCREASE_CARD_COST_THIS_TURN":
      return t("reward.effect.increaseCardCostThisTurn", {
        value: effect.value,
      });
    case "INCREASE_CARD_COST_NEXT_TURN":
      return t("reward.effect.increaseCardCostNextTurn", {
        value: effect.value,
      });
    case "REDUCE_DRAW_THIS_TURN":
      return t("reward.effect.reduceDrawThisTurn", { value: effect.value });
    case "REDUCE_DRAW_NEXT_TURN":
      return t("reward.effect.reduceDrawNextTurn", { value: effect.value });
    case "FORCE_DISCARD_RANDOM":
      return t("reward.effect.forceDiscardRandom", { value: effect.value });
    default:
      return t("reward.effect.fallback", {
        type: effect.type.toLowerCase(),
        value: effect.value,
      });
  }
}

const ARCHETYPE_TAG_STYLES: Record<string, string> = {
  BLEED: "border-rose-500/50 bg-rose-500/15 text-rose-200",
  BLOCK: "border-slate-400/50 bg-slate-400/15 text-slate-200",
  DRAW: "border-sky-400/50 bg-sky-400/15 text-sky-200",
  EXHAUST: "border-violet-400/50 bg-violet-400/15 text-violet-200",
  HEAL: "border-emerald-400/50 bg-emerald-400/15 text-emerald-200",
  INK: "border-cyan-400/50 bg-cyan-400/15 text-cyan-200",
  POISON: "border-lime-400/50 bg-lime-400/15 text-lime-200",
  STRENGTH: "border-orange-400/50 bg-orange-400/15 text-orange-200",
};

const RELIC_RARITY_STYLES: Record<
  string,
  { border: string; bg: string; glow: string; label: string; icon: string }
> = {
  COMMON: {
    border: "!border-slate-500/60",
    bg: "!bg-slate-900/80",
    glow: "shadow-none",
    label: "text-slate-400",
    icon: "•",
  },
  UNCOMMON: {
    border: "!border-emerald-500/60",
    bg: "!bg-[radial-gradient(ellipse_at_top,rgba(6,78,59,0.55),rgba(2,6,23,0.95))]",
    glow: "hover:!shadow-[0_0_28px_rgba(52,211,153,0.18)]",
    label: "text-emerald-400",
    icon: "◆",
  },
  RARE: {
    border: "!border-amber-400/65",
    bg: "!bg-[radial-gradient(ellipse_at_top,rgba(120,53,15,0.55),rgba(2,6,23,0.95))]",
    glow: "hover:!shadow-[0_0_28px_rgba(251,191,36,0.22)]",
    label: "text-amber-300",
    icon: "✦",
  },
  BOSS: {
    border: "!border-orange-400/65",
    bg: "!bg-[radial-gradient(ellipse_at_top,rgba(124,45,18,0.55),rgba(2,6,23,0.95))]",
    glow: "hover:!shadow-[0_0_28px_rgba(251,146,60,0.22)]",
    label: "text-orange-300",
    icon: "★",
  },
};

function RelicSummary({
  relic,
  large,
}: SummaryProps & { relic: RelicDefinitionData }) {
  const { t } = useTranslation();
  const rs = RELIC_RARITY_STYLES[relic.rarity] ?? RELIC_RARITY_STYLES.COMMON!;
  return (
    <span className="flex w-full flex-col items-center gap-2.5 text-center">
      <span className="flex items-center gap-1.5">
        <span className={cn("text-base font-black", rs.label)}>{rs.icon}</span>
        <span
          className={cn(
            "font-bold uppercase tracking-widest",
            rs.label,
            large ? "text-xs" : "text-[10px]"
          )}
        >
          {t(`gameCard.rarity.${relic.rarity}`, { defaultValue: relic.rarity })}
        </span>
      </span>
      <span
        className={cn(
          WRAP,
          "font-bold leading-snug text-white",
          large ? "text-xl" : "text-sm"
        )}
      >
        {localizeRelicName(relic.id, relic.name)}
      </span>
      <span
        className={cn(
          WRAP,
          "leading-relaxed",
          large ? "text-base text-gray-100" : "text-xs text-gray-300/80"
        )}
      >
        {localizeRelicDescription(relic.id, relic.description)}
      </span>
      {relic.archetypeTags && relic.archetypeTags.length > 0 && (
        <span className="flex flex-wrap justify-center gap-1">
          {relic.archetypeTags.map((tag) => (
            <span
              key={tag}
              className={cn(
                "rounded-full border px-1.5 py-0.5 font-bold uppercase tracking-[0.14em]",
                large ? "text-[11px]" : "text-[8px]",
                ARCHETYPE_TAG_STYLES[tag] ??
                  "border-slate-500/40 bg-slate-500/10 text-slate-300"
              )}
            >
              {t(`relicArchetype.${tag}`, { defaultValue: tag })}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}

function RelicCard({
  relic,
  onInspect,
}: {
  relic: RelicDefinitionData;
  onInspect: () => void;
}) {
  const rs = RELIC_RARITY_STYLES[relic.rarity] ?? RELIC_RARITY_STYLES.COMMON!;
  return (
    <RogueButton
      onClick={onInspect}
      type="text"
      className={cn(
        "!flex !h-auto !w-44 !min-w-0 !flex-col !items-center !gap-2.5 !whitespace-normal !rounded-xl !border-2 !p-4 !text-center !transition-all !duration-150",
        rs.border,
        rs.bg,
        rs.glow,
        "hover:!scale-[1.04] hover:!brightness-110"
      )}
    >
      <RelicSummary relic={relic} />
    </RogueButton>
  );
}
