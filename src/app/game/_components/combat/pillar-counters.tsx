"use client";

import { useTranslation } from "react-i18next";
import type { CombatState } from "@/game/schemas/combat-state";
import {
  getBorrowedEnergy,
  getRealmsPlayed,
} from "@/game/engine/pillar-effects";

const LINE_CLASS = "mb-1 text-center text-xs leading-4 text-slate-200";

/** What the cards of this fight count: shown only to a deck that uses it. */
export function PillarCounters({ combat }: { combat: CombatState }) {
  const { t } = useTranslation();
  const holds = (definitionId: string) =>
    [combat.hand, combat.drawPile, combat.discardPile].some((pile) =>
      pile.some((card) => card.definitionId === definitionId)
    );
  const realms = getRealmsPlayed(combat);
  const borrowed = getBorrowedEnergy(combat);

  return (
    <>
      {holds("travel_journal") && (
        <p role="status" className={LINE_CLASS}>
          {realms.length > 0
            ? t("pillarEffects.realmsPlayed", {
                count: realms.length,
                realms: realms.map((realm) => t(`biome.${realm}`)).join(", "),
              })
            : t("pillarEffects.noRealmPlayed")}
        </p>
      )}
      {borrowed > 0 && holds("bankruptcy") && (
        <p role="status" className={LINE_CLASS}>
          {t("pillarEffects.borrowedEnergy", { value: borrowed })}
        </p>
      )}
    </>
  );
}
