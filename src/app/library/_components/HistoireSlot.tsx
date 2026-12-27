"use client";
import { useTranslation } from "react-i18next";
import { TIER_LABELS } from "./constants";
import type { SlotState } from "./constants";
import { formatBonus } from "./format-bonus";
import type { Histoire, MetaBonus } from "@/game/schemas/meta";
import { formatResourceAmount } from "@/lib/i18n/resource-text";
import { localizeStoryTitle } from "@/lib/i18n/stories";

interface HistoireSlotProps {
  histoire: Histoire;
  state: SlotState;
  /** Resources of other realms can make up for the missing ones. */
  isExchangeable?: boolean;
  /** What restoring it would really add; null once its cap is reached. */
  gain: MetaBonus | null;
  onClick: (histoire: Histoire) => void;
}
export function HistoireSlot({
  histoire,
  state,
  isExchangeable = false,
  gain,
  onClick,
}: HistoireSlotProps) {
  const { t } = useTranslation();
  const labels = {
    UNLOCKED: "restoredState",
    AVAILABLE: "availableState",
    LOCKED_RESOURCES: "resourceState",
    LOCKED_PREREQS: "prerequisiteState",
  };
  const marks = {
    UNLOCKED: "✓",
    AVAILABLE: "+",
    LOCKED_RESOURCES: "◇",
    LOCKED_PREREQS: "⊡",
  };
  return (
    <button
      id={"story-" + histoire.id}
      className="story-tome"
      data-state={state}
      onClick={() => onClick(histoire)}
    >
      <span className="library-eyebrow">
        {t("library.tier")} {TIER_LABELS[histoire.tier]}
      </span>
      <strong className="story-tome-title">
        {localizeStoryTitle(histoire, t)}
      </strong>
      <span className="story-tome-bonus" data-capped={gain ? undefined : ""}>
        {gain ? formatBonus(gain, t) : t("library.bonusCapShort")}
      </span>
      <span className="story-tome-state">
        <span aria-hidden="true">{marks[state]} </span>
        {t("menu." + (isExchangeable ? "exchangeState" : labels[state]))}
      </span>
      <span className="story-tome-cost">
        {state === "UNLOCKED"
          ? t("menu.inspect")
          : Object.entries(histoire.cout)
              .map(([key, cost]) => formatResourceAmount(t, key, cost))
              .join(" · ")}
      </span>
    </button>
  );
}
