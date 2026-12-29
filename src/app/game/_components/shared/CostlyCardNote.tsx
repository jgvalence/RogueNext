"use client";

import { useTranslation } from "react-i18next";
import type { CardDefinition } from "@/game/schemas/cards";

/** Warns before the choice: this card costs more than a turn can pay. */
export function CostlyCardNote({
  card,
  energyPerTurn,
}: {
  card: CardDefinition;
  energyPerTurn: number;
}) {
  const { t } = useTranslation();
  if (card.energyCost <= energyPerTurn) return null;
  return (
    <span className="block text-center text-[13px] font-semibold leading-snug text-amber-200">
      {t("reward.costlyCard", { energy: energyPerTurn })}
    </span>
  );
}
