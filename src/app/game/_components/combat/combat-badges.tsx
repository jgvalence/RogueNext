import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils/cn";

interface TurnRank {
  rank: number;
  total: number;
}

/** Null when a single enemy is left: there is no order to show. */
export function getTurnRank(
  turnOrder: string[],
  instanceId: string
): TurnRank | null {
  const index = turnOrder.indexOf(instanceId);
  return turnOrder.length > 1 && index >= 0
    ? { rank: index + 1, total: turnOrder.length }
    : null;
}

export function TurnRankBadge(turnRank: TurnRank) {
  const { t } = useTranslation();
  const label = t("enemyCard.turnRank", { ...turnRank });
  return (
    <span
      data-turn-rank
      role="img"
      aria-label={label}
      title={label}
      className="mr-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-slate-100 px-1 align-text-bottom text-[11px] font-black leading-none text-slate-950"
    >
      {turnRank.rank}
    </span>
  );
}

/**
 * Small badge showing incoming damage for the next enemy turn.
 * Red   = net damage after current block (block < damage).
 * Green = current block fully absorbs the hit.
 * Amber with "?" = an enemy hides its intent, so more may come.
 */
export function IncomingDamageBadge({
  incoming,
  highlight = false,
  uncertain = false,
}: {
  incoming: {
    total: number;
    hpLoss: number;
  };
  highlight?: boolean;
  uncertain?: boolean;
}) {
  const { t } = useTranslation();
  const covered = incoming.hpLoss <= 0;
  const displayedDamage = covered ? incoming.total : incoming.hpLoss;
  return (
    <div
      data-incoming-damage
      title={uncertain ? t("combat.incomingHiddenHint") : undefined}
      className={cn(
        "absolute -top-3 right-1 z-20 rounded border px-1 py-0.5 text-[13px] font-bold",
        highlight &&
          "ring-2 ring-rose-200/80 ring-offset-2 ring-offset-slate-950",
        !covered
          ? "border-red-700/80 bg-red-950/90 text-red-300"
          : uncertain
            ? "border-amber-600/80 bg-amber-950/90 text-amber-200"
            : "border-green-700/80 bg-green-950/90 text-green-300"
      )}
    >
      {covered && !uncertain ? "\uD83D\uDEE1" : "\u2694"}{" "}
      {incoming.total > 0 && displayedDamage}
      {uncertain && (incoming.total > 0 ? " + ?" : "?")}
    </div>
  );
}

/**
 * Desktop forecast on the hero's card, spelled out: a bare number read as the
 * hero's own Armor. Says where the missing Armor comes from.
 */
export function PlayerForecast({
  incoming,
  blockGain = 0,
  uncertain = false,
  highlight = false,
}: {
  incoming: { total: number; hpLoss: number };
  blockGain?: number;
  uncertain?: boolean;
  highlight?: boolean;
}) {
  const { t } = useTranslation();
  if (incoming.total <= 0 && !uncertain) return null;
  const covered = incoming.hpLoss <= 0;
  return (
    <div
      data-incoming-damage
      data-level={covered ? (uncertain ? "unknown" : "covered") : "danger"}
      title={uncertain ? t("combat.incomingHiddenHint") : undefined}
      className={cn(
        "mx-1 mt-1 rounded text-[13px] font-bold leading-4",
        highlight &&
          "ring-2 ring-rose-200/80 ring-offset-2 ring-offset-slate-950",
        !covered
          ? "text-red-300"
          : uncertain
            ? "text-amber-200"
            : "text-green-300"
      )}
    >
      <span className="block">
        {incoming.total <= 0
          ? t("combat.mobileIncomingUnknown")
          : covered
            ? t("combat.forecastCovered")
            : t("combat.mobileIncoming", { hp: incoming.hpLoss })}
        {incoming.total > 0 && uncertain && " + ?"}
      </span>
      {incoming.total > 0 && blockGain > 0 && (
        <span className="block text-xs font-semibold text-cyan-200">
          {t("combat.forecastBlockGain", { block: blockGain })}
        </span>
      )}
    </div>
  );
}

/** Phone version, spelled out: enemy cards can be scrolled out of view. */
export function MobileIncomingDamage({
  incoming,
  uncertain,
}: {
  incoming: { total: number; hpLoss: number };
  uncertain: boolean;
}) {
  const { t } = useTranslation();
  if (incoming.total <= 0 && !uncertain) return null;
  return (
    <span
      data-incoming-damage
      data-level={
        incoming.hpLoss > 0 ? "danger" : uncertain ? "unknown" : "covered"
      }
      className="mobile-incoming-damage"
    >
      {incoming.total <= 0
        ? t("combat.mobileIncomingUnknown")
        : t("combat.mobileIncoming", { hp: incoming.hpLoss })}
      {incoming.total > 0 && uncertain && " + ?"}
    </span>
  );
}

/** HP and Armor of a fighter on a computer, on one line. */
export function VitalsLine({
  current,
  max,
  block,
  highlight = false,
}: {
  current: number;
  max: number;
  block: number;
  highlight?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <p
      data-vitals
      className="mt-1 flex shrink-0 flex-wrap justify-between gap-x-2 px-1 text-sm font-bold leading-5 text-slate-100"
    >
      <span className="tabular-nums">
        {Math.max(0, current)}/{max}
      </span>
      {block > 0 && (
        <span
          className={cn(
            "rounded text-cyan-200",
            highlight &&
              "ring-2 ring-cyan-200/80 ring-offset-2 ring-offset-slate-950"
          )}
        >
          {t("combat.block")} {block}
        </span>
      )}
    </p>
  );
}
