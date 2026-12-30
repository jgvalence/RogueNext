"use client";

import { useMemo } from "react";
import { useMenuPreference } from "@/components/shared/use-menu-preference";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import {
  RogueButton,
  RogueCard,
  RogueEmpty,
  RogueSelect,
  RogueTag,
  RogueInput,
} from "@/components/ui/rogue";
import type { BiomeType } from "@/game/schemas/enums";
import type { EncounteredEnemyType } from "@/game/engine/bestiary";
import { BIOME_ORDER } from "./constants";
import { ListStatus, ShowMore } from "./ListControls";
import { useBatchedList } from "@/components/shared/use-batched-list";
import { bossGuides } from "@/game/data/boss-guides";
import { matchesSearch } from "@/lib/utils/search";
import {
  localizeEnemyLoreEntry,
  localizeEnemyName,
} from "@/lib/i18n/entity-text";
import {
  getLoreEntryIndexForKillCount,
  getUnlockedLoreEntryCount,
  LORE_MILESTONES_BY_TYPE,
} from "@/game/engine/bestiary";

type BestiaryFilterBiome = BiomeType | "ALL";
type BestiaryFilterType = EncounteredEnemyType | "ALL";

const BESTIARY_TYPE_ORDER: Record<EncounteredEnemyType, number> = {
  NORMAL: 0,
  ELITE: 1,
  BOSS: 2,
};

export interface BestiaryEnemyRow {
  id: string;
  name: string;
  loreEntries: string[];
  biome: BiomeType;
  type: EncounteredEnemyType;
  maxHp: number;
  speed: number;
  imageSrc: string | null;
  discovered: boolean;
  killCount: number;
  /** Lowest difficulty where it shows up, when it is not everywhere. */
  fromDifficulty?: number;
}

interface BestiaryClientProps {
  enemies: BestiaryEnemyRow[];
}

export function BestiaryClient({ enemies }: BestiaryClientProps) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [biomeFilter, setBiomeFilter] = useMenuPreference<BestiaryFilterBiome>(
    "bestiary-biome",
    "ALL"
  );
  const [typeFilter, setTypeFilter] = useMenuPreference<BestiaryFilterType>(
    "bestiary-type",
    "ALL"
  );
  const [query, setQuery] = useMenuPreference<string>("bestiary-query", "");
  const locale = i18n.resolvedLanguage ?? i18n.language;

  const biomeOptions = useMemo(
    () => [
      { value: "ALL", label: t("bestiary.allBiomes") },
      ...BIOME_ORDER.map((biome) => ({
        value: biome,
        label: t(`biome.${biome}`),
      })),
    ],
    [t]
  );
  const typeOptions = useMemo(
    () => [
      { value: "ALL", label: t("bestiary.allTypes") },
      { value: "NORMAL", label: t("bestiary.type.NORMAL") },
      { value: "ELITE", label: t("bestiary.type.ELITE") },
      { value: "BOSS", label: t("bestiary.type.BOSS") },
    ],
    [t]
  );

  const filteredEnemies = useMemo(
    () =>
      enemies
        .filter(
          (enemy) =>
            !query.trim() ||
            // A creature never met stays « ??? »: its name must not find it.
            (enemy.discovered &&
              matchesSearch(localizeEnemyName(enemy.id, enemy.name), query))
        )
        .filter((enemy) =>
          biomeFilter === "ALL" ? true : enemy.biome === biomeFilter
        )
        .filter((enemy) =>
          typeFilter === "ALL" ? true : enemy.type === typeFilter
        )
        .sort((left, right) => {
          const biomeDelta =
            BIOME_ORDER.indexOf(left.biome) - BIOME_ORDER.indexOf(right.biome);
          if (biomeDelta !== 0) return biomeDelta;

          const typeDelta =
            BESTIARY_TYPE_ORDER[left.type] - BESTIARY_TYPE_ORDER[right.type];
          if (typeDelta !== 0) return typeDelta;

          return localizeEnemyName(left.id, left.name).localeCompare(
            localizeEnemyName(right.id, right.name),
            locale
          );
        }),
    [enemies, biomeFilter, typeFilter, locale, query]
  );

  const { visible, remaining, showMore } = useBatchedList(
    filteredEnemies,
    [query, biomeFilter, typeFilter].join("|")
  );
  const isFiltered =
    query.trim() !== "" || biomeFilter !== "ALL" || typeFilter !== "ALL";
  function resetFilters() {
    setQuery("");
    setBiomeFilter("ALL");
    setTypeFilter("ALL");
  }

  const discoveredCount = useMemo(
    () => enemies.filter((enemy) => enemy.discovered).length,
    [enemies]
  );

  return (
    <div className="menu-page px-6 py-6 text-white">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="menu-page-heading">
          <div>
            <h1 className="text-2xl font-black">{t("bestiary.title")}</h1>
            <p className="text-sm text-gray-400">
              {t("bestiary.discoveredCount", {
                discovered: discoveredCount,
                total: enemies.length,
              })}
            </p>
          </div>
          <div className="menu-heading-actions flex items-center gap-2">
            <RogueButton
              onClick={() => router.push("/library")}
              className="!rounded !border !border-gray-700 !bg-transparent !text-sm !text-gray-300 hover:!border-gray-500 hover:!text-white"
            >
              {t("bestiary.backToLibrary")}
            </RogueButton>
            <RogueButton
              type="primary"
              onClick={() => router.push("/game")}
              className="!rounded !bg-purple-600 !text-sm !font-bold hover:!bg-purple-500"
            >
              {t("bestiary.startRun")}
            </RogueButton>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-lg border border-gray-800 bg-gray-900/60 p-3">
          <RogueInput
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("menu.searchEnemy")}
            aria-label={t("menu.searchEnemy")}
            allowClear
            className="col-span-2"
          />
          <RogueSelect
            value={biomeFilter}
            aria-label={t("bestiary.allBiomes")}
            onChange={(value) => setBiomeFilter(value as BestiaryFilterBiome)}
            options={biomeOptions}
            className="w-full"
          />

          <RogueSelect
            value={typeFilter}
            aria-label={t("bestiary.allTypes")}
            onChange={(value) => setTypeFilter(value as BestiaryFilterType)}
            options={typeOptions}
            className="w-full"
          />
        </div>

        <ListStatus
          count={filteredEnemies.length}
          isFiltered={isFiltered}
          onReset={resetFilters}
        />

        {filteredEnemies.length === 0 ? (
          <div className="rounded-lg border border-gray-800 bg-gray-900/60 p-4">
            <RogueEmpty
              description={t("bestiary.noEntries")}
              className="[&_.ant-empty-description]:!text-sm [&_.ant-empty-description]:!text-gray-400"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((enemy) => {
              const localizedName = localizeEnemyName(enemy.id, enemy.name);
              const isLocked = !enemy.discovered;
              const effectiveKillCount = isLocked ? 0 : enemy.killCount;
              const bossRule = bossGuides[enemy.id];
              const unlockedLoreCount = getUnlockedLoreEntryCount(
                enemy.type,
                effectiveKillCount
              );
              const loreIndex = Math.max(
                0,
                getLoreEntryIndexForKillCount(enemy.type, effectiveKillCount)
              );
              const selectedLoreFallback =
                enemy.loreEntries[loreIndex] ?? enemy.loreEntries[0] ?? "";
              const localizedLore = localizeEnemyLoreEntry(
                enemy.id,
                loreIndex,
                selectedLoreFallback
              );
              const nextLoreThreshold = (
                LORE_MILESTONES_BY_TYPE[enemy.type] ?? []
              ).find((threshold) => threshold > effectiveKillCount);

              return (
                <RogueCard
                  key={enemy.id}
                  className={`rounded-lg border p-3 ${
                    isLocked
                      ? "border-rose-800/50 bg-rose-950/20"
                      : "border-emerald-700/50 bg-emerald-950/20"
                  }`}
                  styles={{ body: { padding: 12 } }}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="font-bold">
                      {isLocked ? t("bestiary.lockedName") : localizedName}
                    </p>
                    <RogueTag
                      bordered={false}
                      className={`rounded px-2 py-0.5 text-xs font-semibold ${
                        isLocked
                          ? "bg-rose-900 text-rose-300"
                          : "bg-emerald-900 text-emerald-300"
                      }`}
                    >
                      {isLocked
                        ? t("bestiary.state.locked")
                        : t("bestiary.state.discovered")}
                    </RogueTag>
                  </div>

                  <p className="mb-3 text-xs text-gray-400">
                    {t(`biome.${enemy.biome}`)} -{" "}
                    {t(`bestiary.type.${enemy.type}`)}
                  </p>

                  <div className="relative mb-3 h-40 overflow-hidden rounded border border-gray-800 bg-gray-900/70">
                    {enemy.imageSrc ? (
                      <Image
                        src={enemy.imageSrc}
                        alt={
                          isLocked ? t("bestiary.lockedName") : localizedName
                        }
                        fill
                        className={`object-cover object-[center_12%] ${
                          isLocked ? "opacity-70 brightness-0 saturate-0" : ""
                        }`}
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-4xl text-gray-500">
                        ???
                      </div>
                    )}

                    {isLocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 text-2xl font-black tracking-[0.35em] text-gray-300">
                        ???
                      </div>
                    )}
                  </div>

                  {isLocked ? (
                    <p className="text-sm text-gray-400">
                      {enemy.fromDifficulty != null &&
                        `${t("bestiary.fromDifficulty", { level: enemy.fromDifficulty })} `}
                      {t("bestiary.lockedLore")}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-sm text-gray-300">{localizedLore}</p>
                      {bossRule && (
                        <p
                          data-boss-rule
                          className="rounded border border-amber-300/30 bg-slate-950/60 p-2 text-sm text-amber-50"
                        >
                          <strong className="font-semibold text-amber-200">
                            {t("bestiary.bossRule")}
                          </strong>{" "}
                          {bossRule[locale.startsWith("fr") ? "fr" : "en"]}
                        </p>
                      )}
                      <p className="text-xs text-gray-400">
                        {t("bestiary.stats")} - {t("bestiary.hp")}:{" "}
                        {enemy.maxHp} - {t("bestiary.speed")}: {enemy.speed}
                      </p>
                      <p className="text-xs text-gray-400">
                        {t("bestiary.kills")}: {effectiveKillCount} -{" "}
                        {t("bestiary.loreTier", {
                          current: Math.max(1, unlockedLoreCount),
                          total: 3,
                        })}
                        {nextLoreThreshold != null
                          ? ` - ${t("bestiary.nextLoreAt", {
                              count: nextLoreThreshold,
                            })}`
                          : ""}
                      </p>
                    </div>
                  )}
                </RogueCard>
              );
            })}
          </div>
        )}
        <ShowMore remaining={remaining} onClick={showMore} />
      </div>
    </div>
  );
}
