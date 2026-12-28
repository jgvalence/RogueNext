"use client";
import { useTranslation } from "react-i18next";
import { TIER_LABELS } from "./constants";
import type { SlotState } from "./constants";
import { formatStoryGain } from "./format-bonus";
import type { Histoire, MetaBonus } from "@/game/schemas/meta";
import { formatResourceAmount } from "@/lib/i18n/resource-text";
import { keepFrenchSpacing } from "@/lib/i18n/french-spacing";
import { localizeStoryTitle } from "@/lib/i18n/stories";

interface HistoireSlotProps {
  histoire: Histoire;
  state: SlotState;
  /** Stories to restore first: the tile names them. */
  missingPrerequisites: Histoire[];
  /** Resources of other realms can make up for the missing ones. */
  isExchangeable?: boolean;
  /** What restoring it would really add; null once its cap is reached. */
  gain: MetaBonus | null;
  onClick: (histoire: Histoire) => void;
}
export function HistoireSlot({
  histoire,
  state,
  missingPrerequisites,
  isExchangeable = false,
  gain,
  onClick,
}: HistoireSlotProps) {
  const { t } = useTranslation();
  const labels = {
    UNLOCKED: t("menu.restoredState"),
    AVAILABLE: t("menu.availableState"),
    LOCKED_RESOURCES: t("menu.resourceState"),
    LOCKED_PREREQS: t("menu.prerequisiteState", {
      list: missingPrerequisites
        .map((story) => localizeStoryTitle(story, t))
        .join(", "),
    }),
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
        {gain
          ? keepFrenchSpacing(formatStoryGain(histoire, gain, t))
          : t("library.bonusCapShort")}
      </span>
      <span className="story-tome-state">
        <span aria-hidden="true">{marks[state]} </span>
        {isExchangeable
          ? t("menu.exchangeState")
          : keepFrenchSpacing(labels[state])}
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
