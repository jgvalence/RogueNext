"use client";

import { useTranslation } from "react-i18next";
import { RogueSelect } from "@/components/ui/rogue";
import type { EnemyDefinition } from "@/game/schemas/entities";
import type { BiomeType } from "@/game/schemas/enums";
import { localizeEnemyName } from "@/lib/i18n/entity-text";

interface BossRoomSelectorProps {
  mode: "DEV" | "RELIC";
  currentBiome: BiomeType;
  selectedBiome: BiomeType;
  selectedBossId: string;
  plannedBoss?: EnemyDefinition;
  bossesByBiome: Map<BiomeType, EnemyDefinition[]>;
  allowBiomeChange?: boolean;
  onBiomeChange: (biome: BiomeType) => void;
  onBossChange: (bossId: string) => void;
}

export function BossRoomSelector({
  mode,
  currentBiome,
  selectedBiome,
  selectedBossId,
  plannedBoss,
  bossesByBiome,
  allowBiomeChange = true,
  onBiomeChange,
  onBossChange,
}: BossRoomSelectorProps) {
  const { t } = useTranslation();
  const copyKey =
    mode === "DEV" ? "map.devBossSelector" : "map.relicBossSelector";
  const biomeOptions = Array.from(bossesByBiome.entries()).filter(
    ([, bosses]) => bosses.length > 0
  );
  const bossOptions = bossesByBiome.get(selectedBiome) ?? [];
  const plannedBossName = plannedBoss
    ? localizeEnemyName(plannedBoss.id, plannedBoss.name)
    : null;

  return (
    <div className="mx-auto mb-4 flex w-full max-w-5xl flex-col gap-3 rounded-xl border border-amber-500/25 bg-stone-950/85 px-4 py-3 shadow-lg shadow-black/30">
      <div className="flex flex-col gap-1">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-amber-400/65">
          {t(`${copyKey}.kicker`)}
        </p>
        <p className="text-sm text-amber-50">{t(`${copyKey}.subtitle`)}</p>
        <p className="text-xs text-amber-200/55">
          {t(`${copyKey}.plannedBoss`, {
            biome: t(`biome.${currentBiome}`),
            boss: plannedBossName ?? "-",
          })}
        </p>
      </div>

      <div
        className={`grid gap-3 ${allowBiomeChange ? "md:grid-cols-2" : "md:grid-cols-1"}`}
      >
        {allowBiomeChange && (
          <label className="flex flex-col gap-1 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-amber-200/75">
            <span>{t(`${copyKey}.biomeLabel`)}</span>
            <RogueSelect
              size="large"
              value={selectedBiome}
              onChange={(biome: BiomeType) => onBiomeChange(biome)}
              options={biomeOptions.map(([biome]) => ({
                value: biome,
                label: t(`biome.${biome}`),
              }))}
            />
          </label>
        )}

        <label className="flex flex-col gap-1 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-amber-200/75">
          <span>{t(`${copyKey}.bossLabel`)}</span>
          <RogueSelect
            size="large"
            value={selectedBossId}
            onChange={(bossId: string) => onBossChange(bossId)}
            options={bossOptions.map((boss) => ({
              value: boss.id,
              label: localizeEnemyName(boss.id, boss.name),
            }))}
          />
        </label>
      </div>
    </div>
  );
}
