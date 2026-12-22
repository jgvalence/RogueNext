"use client";

import { useTranslation } from "react-i18next";
import { shouldHideEnemyIntent } from "@/game/engine/difficulty";
import { getFinalBossChallenge } from "@/game/engine/final-boss";
import type { CombatState } from "@/game/schemas/combat-state";
import { localizeEnemyAbilityName } from "@/lib/i18n/entity-text";
import { cn } from "@/lib/utils/cn";

export function FinalBossChallenge({ combat }: { combat: CombatState }) {
  const { t } = useTranslation();
  const challenge = getFinalBossChallenge(combat);
  if (!challenge || combat.phase !== "PLAYER_TURN") return null;
  const {
    boss,
    move,
    response,
    strength,
    prevented,
    guardLimit,
    counterGuard,
    counterDamage,
  } = challenge;
  const hidden = shouldHideEnemyIntent(
    combat.difficultyLevel ?? 0,
    combat.turnNumber,
    boss,
    { playerHand: combat.hand }
  );
  const name = hidden
    ? t("finalBoss.hidden")
    : localizeEnemyAbilityName(boss.definitionId, move);
  const opening = combat.turnNumber === 1;
  return (
    <p
      role="status"
      className="mb-1 rounded border border-amber-400/30 bg-slate-950/85 px-2 py-1 text-xs leading-tight text-slate-100 [@media(max-height:540px)]:text-[10px]"
    >
      <strong className="text-amber-200">
        {t("finalBoss.upcoming", { move: name })}
      </strong>
      {" · "}
      {opening &&
        t(`finalBoss.${response}`, {
          spent: Math.min(2, combat.analyticsInkSpent ?? 0),
        })}{" "}
      <span
        className={cn(
          "font-semibold",
          prevented ? "text-emerald-300" : "text-orange-300"
        )}
      >
        {opening
          ? t(prevented ? "finalBoss.safe" : "finalBoss.danger", { strength })
          : t(prevented ? "finalBoss.prevented" : "finalBoss.applied", {
              strength,
            })}
      </span>
      {opening && guardLimit > 0 && (
        <span className="block text-cyan-200">
          {t("finalBoss.guard", { guardLimit, counterGuard })}
        </span>
      )}
      {!opening && counterGuard > 0 && (
        <span
          className={
            counterDamage > 0
              ? "block text-orange-300"
              : "block text-emerald-300"
          }
        >
          {counterDamage > 0
            ? t("finalBoss.counter", { counterDamage })
            : t("finalBoss.broken")}
        </span>
      )}
    </p>
  );
}
