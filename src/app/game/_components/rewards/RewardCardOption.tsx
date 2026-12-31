"use client";

import { useTranslation } from "react-i18next";
import type { CardDefinition } from "@/game/schemas/cards";
import { RogueButton } from "@/components/ui/rogue";
import { cn } from "@/lib/utils/cn";
import { CardArtwork } from "../shared/CardArtwork";
import { CostlyCardNote } from "../shared/CostlyCardNote";
import {
  localizeCardDescription,
  localizeCardName,
  localizeCardType,
} from "@/lib/i18n/card-text";

const TYPE_ACCENTS: Record<string, string> = {
  ATTACK: "!border-l-rose-400/80",
  SKILL: "!border-l-sky-400/80",
  POWER: "!border-l-amber-300/80",
};

/**
 * One reward card as a compact, comparable row: picture, cost, name, the rules text
 * and whether an inked variant exists. Tapping it only opens the detail; the
 * card is claimed from the confirmation dialog.
 */
export function RewardCardOption({
  card,
  energyPerTurn,
  onInspect,
}: {
  card: CardDefinition;
  energyPerTurn: number;
  onInspect: () => void;
}) {
  const { t } = useTranslation();
  const name = localizeCardName(card, t);
  const effect = localizeCardDescription(card, t);
  const type = localizeCardType(card.type, t);
  const rarity = t(`gameCard.rarity.${card.rarity}`, {
    defaultValue: card.rarity,
  });
  const ink = card.inkedVariant
    ? t("reward.compact.inked", { cost: card.inkedVariant.inkMarkCost })
    : t("reward.compact.noInk");
  const cost =
    card.inkCost > 0
      ? t("reward.compact.costWithInk", {
          energy: card.energyCost,
          ink: card.inkCost,
        })
      : t("reward.compact.cost", { energy: card.energyCost });

  return (
    <RogueButton
      type="text"
      data-reward-option={card.id}
      aria-haspopup="dialog"
      aria-label={t("reward.compact.optionLabel", {
        name,
        cost,
        effect,
        ink,
      })}
      onClick={onInspect}
      className={cn(
        "reward-option !flex !h-auto !w-full !min-w-0 !items-start !gap-3 !whitespace-normal !rounded-xl !border !border-l-4 !border-slate-600/70 !bg-slate-900/90 !px-3 !py-2.5 !text-left !text-slate-100 hover:!border-amber-300/70 hover:!bg-slate-800/90 wide:!flex-col",
        TYPE_ACCENTS[card.type]
      )}
    >
      {/* The narrowest phones held sideways have no room for the picture. */}
      <span
        aria-hidden="true"
        className="relative shrink-0 wide:w-full [@media(orientation:landscape)_and_(max-width:639px)]:static"
      >
        <CardArtwork
          definition={card}
          thumbnail
          className="h-[4.75rem] w-[4.75rem] rounded-lg object-cover wide:h-20 wide:w-full [@media(orientation:landscape)_and_(max-width:639px)]:hidden"
        />
        <span
          data-reward-cost
          className="absolute -left-1.5 -top-1.5 flex h-8 w-8 flex-col items-center justify-center rounded-full border border-amber-200/70 bg-slate-950 text-base font-black leading-none text-amber-100"
        >
          {card.energyCost}
          {card.inkCost > 0 && (
            <span className="mt-0.5 text-[9px] font-bold text-cyan-200">
              +{card.inkCost}
            </span>
          )}
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1 wide:w-full">
        <span className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-2">
          <span
            data-reward-name
            className="text-[15px] font-bold leading-tight text-amber-50"
          >
            {name}
          </span>
          <span className="reward-option-meta text-xs font-medium text-slate-300">
            {type} · {rarity}
          </span>
        </span>
        <span
          data-reward-effect
          className="reward-option-effect text-[13px] font-normal leading-snug text-slate-200"
        >
          {effect}
        </span>
        <span
          data-reward-ink
          className={cn(
            "text-xs font-semibold",
            card.inkedVariant ? "text-cyan-200" : "text-slate-400"
          )}
        >
          {card.inkedVariant ? "◆ " : "◇ "}
          {ink}
        </span>
        <CostlyCardNote card={card} energyPerTurn={energyPerTurn} />
      </span>
      <span
        aria-hidden="true"
        className="reward-option-chevron self-center text-lg leading-none text-amber-200/70"
      >
        ›
      </span>
    </RogueButton>
  );
}
