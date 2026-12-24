"use client";

import { useTranslation } from "react-i18next";
import { RogueButton, RogueTooltip } from "@/components/ui/rogue";
import {
  getHeroTrait,
  getHeroTraitStatus,
  type HeroTraitId,
} from "@/game/engine/opening-traits";
import type { CombatState } from "@/game/schemas/combat-state";
import { cn } from "@/lib/utils/cn";

interface HeroTraitProps {
  characterId: string;
  combat: CombatState | null | undefined;
}

const STATUS_TEXT_STYLES = {
  READY: "text-cyan-200",
  ACTIVE: "text-emerald-300",
  USED: "text-slate-400",
};

/** Name, status in the current fight and effect of a hero's passive power. */
export function HeroTraitDetails({ characterId, combat }: HeroTraitProps) {
  const { t } = useTranslation();
  const trait = getHeroTrait(characterId);
  if (!trait) return null;
  const status = combat ? getHeroTraitStatus(combat) : null;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <span className="text-sm font-semibold text-slate-100">
          {t(`heroTrait.${trait}.name`)}
        </span>
        {status && (
          <span
            className={cn("text-xs font-semibold", STATUS_TEXT_STYLES[status])}
          >
            {t(`heroTrait.status.${status}`)}
          </span>
        )}
      </div>
      <p className="!m-0 text-sm leading-relaxed text-slate-300">
        {t(`heroTrait.${trait}.description`)}
      </p>
    </>
  );
}

/** Medallion shown before the relics; dimmed once spent for this fight. */
export function HeroTraitBadge({
  characterId,
  combat,
  onOpen,
}: HeroTraitProps & { onOpen: () => void }) {
  const { t } = useTranslation();
  const trait = getHeroTrait(characterId);
  if (!trait) return null;
  const status = combat ? getHeroTraitStatus(combat) : null;
  const label = [
    t(`heroTrait.${trait}.title`),
    t(`heroTrait.${trait}.name`),
    status && t(`heroTrait.status.${status}`),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <RogueTooltip
      placement="bottom"
      mouseEnterDelay={0.15}
      title={
        <div className="max-w-72 space-y-1 p-1">
          <p className="!m-0 text-xs text-cyan-200">
            {t(`heroTrait.${trait}.title`)}
          </p>
          <HeroTraitDetails characterId={characterId} combat={combat} />
        </div>
      }
    >
      <RogueButton
        onClick={onOpen}
        aria-label={label}
        className={cn(
          "!flex !h-8 !w-8 !min-w-0 !items-center !justify-center !rounded-lg !border !p-0 transition hover:!brightness-125 focus-visible:!ring-2 focus-visible:!ring-cyan-300",
          status === "USED"
            ? "!border-slate-600 !bg-slate-900 !text-slate-500"
            : status === "ACTIVE"
              ? "!border-emerald-300 !bg-emerald-950 !text-emerald-200"
              : "!border-cyan-400/70 !bg-cyan-950 !text-cyan-200"
        )}
      >
        <TraitIcon trait={trait} />
      </RogueButton>
    </RogueTooltip>
  );
}

const TRAIT_ICON_PATHS: Record<HeroTraitId, string> = {
  // Quill
  SCRIBE_INK: "M4 20 9 15M9 15C7 9 12 4 20 4c0 8-5 13-11 11ZM9 15l6-6",
  // Archive box
  BIBLIOTHECAIRE_ARCHIVE: "M3 4h18v5H3ZM5 9v11h14V9M10 13h4",
  // Drum
  GRIOT_REFRAIN:
    "M5 7c0-4 14-4 14 0s-14 4-14 0Zm0 0 3 13c1 1.5 7 1.5 8 0l3-13M7 13l10 3M17 13 7 16",
  // Struck-through coin
  FOU_DEBT: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 8v8M4 20 20 4",
};

function TraitIcon({ trait }: { trait: HeroTraitId }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={TRAIT_ICON_PATHS[trait]} />
    </svg>
  );
}
