/**
 * BAL-03b · Audit des comptes de progression enregistrés (docs/bilan-2026-12-18).
 * Recalcule, avec le code actuel, ce que chaque palier débloque réellement.
 *
 *   npx tsx --no-cache docs/passe-nuit-2026-12-22/bal03-b-audit-profils.ts docs/passe-nuit-2026-12-22/bal03-b-audit.json
 */
import fs from "fs";
import { histoireDefinitions } from "../../src/game/data/histoires";
import { relicDefinitions } from "../../src/game/data/relics";
import { allCardDefinitions, buildEnemyDefsMap } from "../../src/game/data";
import {
  characterDefinitions,
  getAvailableCharacters,
} from "../../src/game/data/characters";
import { computeMetaBonuses } from "../../src/game/engine/meta";
import {
  computeEnemyKillUnlockedRelicIds,
  computeUnlockedRelicIds,
  getRelicUnlockDetails,
} from "../../src/game/engine/difficulty";
import {
  addInitialCharacterCardUnlocks,
  computeUnlockedCardIds,
  onEnterBiome,
} from "../../src/game/engine/card-unlocks";
import { matchesCardCharacter } from "../../src/game/engine/card-filters";
import { GAME_CONSTANTS } from "../../src/game/constants";
import { DEFAULT_RUN_ANALYTICS } from "../../src/game/schemas/analytics";
import {
  historySchema,
  simulationProgression,
} from "../../scripts/simulation-progression";
import type { BiomeType } from "../../src/game/schemas/enums";

const FILES = [
  "docs/bilan-2026-12-18/profils-d1-d5.json",
  "docs/bilan-2026-12-18/profils-confirmation.json",
];
// Histoires dont le bonus a changé dans l’arbre de travail (git diff HEAD).
const CHANGED_STORIES: Record<string, string> = {
  papyrus_d_ani: "STARTING_INK 3 → EXTRA_INK_MAX 1",
  le_chaudron_de_dagda: "HEAL_AFTER_COMBAT 5 % → HEAL_AFTER_ELITE_OR_BOSS 10 %",
};
// Valeurs publiées dans docs/bilan-2026-12-18/DIFFICULTE.md (compte 1).
const PUBLISHED: Record<
  number,
  { stories: number; relics: number; cards: string; runs: number }
> = {
  1: { runs: 7, stories: 15, relics: 100, cards: "63 à 72" },
  2: { runs: 11, stories: 22, relics: 127, cards: "73 à 79" },
  3: { runs: 16, stories: 30, relics: 161, cards: "78 à 85" },
  4: { runs: 20, stories: 34, relics: 173, cards: "81 à 88" },
  5: { runs: 26, stories: 36, relics: 187, cards: "82 à 90" },
};

const stories = new Map(histoireDefinitions.map((s) => [s.id, s]));
const allRelicIds = relicDefinitions.map((r) => r.id);
const enemyDefs = buildEnemyDefsMap();
const heroes = characterDefinitions.map((c) => c.id);
const biomes = GAME_CONSTANTS.ALL_BIOMES as BiomeType[];
const EMPTY = {
  enteredBiomes: {},
  biomeRunsCompleted: {},
  eliteKillsByBiome: {},
  bossKillsByBiome: {},
  byCharacter: {},
};

function eligibleCards(
  hero: string,
  storyIds: string[],
  progress: typeof EMPTY | undefined,
  kills: Record<string, number>,
  biome: BiomeType | null
): string[] {
  let p = onEnterBiome(structuredClone(progress ?? EMPTY), "LIBRARY", hero);
  if (biome) p = onEnterBiome(p, biome, hero);
  const unlocked = new Set(
    addInitialCharacterCardUnlocks(
      computeUnlockedCardIds(allCardDefinitions, p, storyIds, kills),
      hero
    )
  );
  return allCardDefinitions
    .filter(
      (c) =>
        !c.isStarterCard &&
        c.isCollectible !== false &&
        matchesCardCharacter(c, hero) &&
        unlocked.has(c.id)
    )
    .map((c) => c.id);
}

function fullCollectionCards(hero: string): number {
  return allCardDefinitions.filter(
    (c) =>
      !c.isStarterCard &&
      c.isCollectible !== false &&
      matchesCardCharacter(c, hero)
  ).length;
}

interface PreviousStage {
  totalRuns: number;
  storyIds: string[];
  relicIds: string[];
  enemyKillCounts: Record<string, number>;
  cardSets: Record<string, string[]>;
}

function summarize(
  label: string,
  raw: unknown,
  level: number,
  previous?: PreviousStage
) {
  const issues: string[] = [];
  const parsed = historySchema.safeParse(raw);
  if (!parsed.success)
    issues.push(`schéma invalide: ${parsed.error.issues[0]?.message}`);
  const h = (parsed.success ? parsed.data : raw) as ReturnType<
    typeof historySchema.parse
  >;

  // Histoires
  const unknown = h.storyIds.filter((id) => !stories.has(id));
  const duplicates = h.storyIds.filter((id, i) => h.storyIds.indexOf(id) !== i);
  const missingPrereq = h.storyIds.flatMap((id) =>
    (stories.get(id)?.prerequis ?? [])
      .filter((p) => !h.storyIds.includes(p))
      .map((p) => `${id}←${p}`)
  );
  if (unknown.length) issues.push(`histoires inconnues: ${unknown.join(", ")}`);
  if (duplicates.length)
    issues.push(`histoires en double: ${duplicates.join(", ")}`);
  if (missingPrereq.length)
    issues.push(`prérequis manquants: ${missingPrereq.join(", ")}`);
  const spent: Record<string, number> = {};
  for (const id of h.storyIds)
    for (const [k, v] of Object.entries(stories.get(id)?.cout ?? {}))
      spent[k] = (spent[k] ?? 0) + v;
  const negative = Object.entries(h.resources).filter(([, v]) => v < 0);
  if (negative.length)
    issues.push(`ressources négatives: ${JSON.stringify(negative)}`);
  const changed = h.storyIds
    .filter((id) => CHANGED_STORIES[id])
    .map((id) => `${id} (${CHANGED_STORIES[id]})`);

  // Bonus et pouvoirs recalculés avec le code actuel
  const meta = computeMetaBonuses(h.storyIds);

  // Héros et difficulté
  const available = getAvailableCharacters(h.totalRuns).map((c) => c.id);
  const heroMaxLevel = Object.fromEntries(
    heroes.map((hero) => {
      const wins = h.characterWinsByDifficulty[hero] ?? {};
      let max = 0;
      while (max < 5 && (wins[String(max)] ?? 0) > 0) max++;
      return [hero, max];
    })
  );
  const heroesBelowLevel = heroes.filter((hero) => heroMaxLevel[hero]! < level);
  if (heroesBelowLevel.length)
    issues.push(
      `héros sans accès à D${level} dans le jeu: ${heroesBelowLevel.join(", ")}`
    );
  const lockedHeroes = heroes.filter((hero) => !available.includes(hero));
  if (lockedHeroes.length)
    issues.push(
      `héros verrouillés (${h.totalRuns} parties): ${lockedHeroes.join(", ")}`
    );
  const sumWins = Object.values(h.winsByDifficulty).reduce((a, b) => a + b, 0);
  const sumCharWins = Object.values(h.characterWinsByDifficulty)
    .flatMap((w) => Object.values(w))
    .reduce((a, b) => a + b, 0);
  if (sumWins !== h.wonRuns || sumCharWins !== h.wonRuns)
    issues.push(
      `victoires incohérentes: wonRuns ${h.wonRuns}, par niveau ${sumWins}, par héros ${sumCharWins}`
    );
  if (h.wonRuns > h.totalRuns) issues.push("plus de victoires que de parties");

  // Reliques (même appel que simulate.ts : unlockedDifficultyMax = niveau joué)
  const relics = computeUnlockedRelicIds(allRelicIds, {
    ...h,
    unlockedDifficultyMax: level,
  });
  const killRelics = computeEnemyKillUnlockedRelicIds(
    allRelicIds,
    h.enemyKillCounts
  );
  const details = getRelicUnlockDetails(allRelicIds, {
    ...h,
    unlockedDifficultyMax: level,
  });
  const lockedBy: Record<string, number> = {};
  for (const d of Object.values(details))
    if (!d.unlocked && d.missingRequirement)
      lockedBy[d.missingRequirement.type] =
        (lockedBy[d.missingRequirement.type] ?? 0) + 1;

  // Bestiaire
  const unknownEnemies = Object.keys(h.enemyKillCounts).filter(
    (id) => !enemyDefs.has(id)
  );
  if (unknownEnemies.length)
    issues.push(`ennemis inconnus du bestiaire: ${unknownEnemies.join(", ")}`);
  const kills = Object.values(h.enemyKillCounts).reduce((a, b) => a + b, 0);
  const progressBiomes = Object.keys(h.cardUnlockProgress?.enteredBiomes ?? {});
  const badBiomes = progressBiomes.filter(
    (b) => !biomes.includes(b as BiomeType)
  );
  if (badBiomes.length) issues.push(`biomes inconnus: ${badBiomes.join(", ")}`);

  // Cartes éligibles par héros (après entrée dans le premier biome, min–max selon le biome)
  const cards = Object.fromEntries(
    heroes.map((hero) => {
      const counts = biomes.map(
        (b) =>
          eligibleCards(
            hero,
            h.storyIds,
            h.cardUnlockProgress as typeof EMPTY,
            h.enemyKillCounts,
            b
          ).length
      );
      return [
        hero,
        {
          min: Math.min(...counts),
          max: Math.max(...counts),
          collection: fullCollectionCards(hero),
        },
      ];
    })
  );
  const cardSets = Object.fromEntries(
    heroes.map((hero) => [
      hero,
      eligibleCards(
        hero,
        h.storyIds,
        h.cardUnlockProgress as typeof EMPTY,
        h.enemyKillCounts,
        null
      ),
    ])
  );

  // Monotonie avec le palier précédent
  if (previous) {
    if (h.totalRuns < previous.totalRuns) issues.push("totalRuns décroît");
    const lostStories = previous.storyIds.filter(
      (id) => !h.storyIds.includes(id)
    );
    if (lostStories.length)
      issues.push(`histoires perdues: ${lostStories.join(", ")}`);
    const lostRelics = previous.relicIds.filter((id) => !relics.includes(id));
    if (lostRelics.length)
      issues.push(`reliques perdues: ${lostRelics.join(", ")}`);
    const lostKills = Object.entries(previous.enemyKillCounts)
      .filter(([id, n]) => (h.enemyKillCounts[id] ?? 0) < n)
      .map(([id]) => id);
    if (lostKills.length)
      issues.push(`compteurs d’ennemis en baisse: ${lostKills.join(", ")}`);
    for (const hero of heroes) {
      const lost = previous.cardSets[hero]!.filter(
        (id) => !cardSets[hero]!.includes(id)
      );
      if (lost.length)
        issues.push(`cartes perdues (${hero}): ${lost.join(", ")}`);
    }
  }

  return {
    label,
    level,
    totalRuns: h.totalRuns,
    wonRuns: h.wonRuns,
    winsByDifficulty: h.winsByDifficulty,
    characterWinsByDifficulty: h.characterWinsByDifficulty,
    availableHeroes: available,
    heroMaxLevel,
    storyCount: h.storyIds.length,
    storyIds: h.storyIds,
    storiesByTier: [1, 2, 3].map(
      (t) => h.storyIds.filter((id) => stories.get(id)?.tier === t).length
    ),
    storiesByBiome: Object.fromEntries(
      biomes.map((b) => [
        b,
        h.storyIds.filter((id) => stories.get(id)?.biome === b).length,
      ])
    ),
    newStories: previous
      ? h.storyIds.filter((id) => !previous.storyIds.includes(id))
      : h.storyIds,
    changedStories: changed,
    spentOnStories: spent,
    resourcesLeft: Object.fromEntries(
      Object.entries(h.resources).filter(([k]) => !k.startsWith("__"))
    ),
    meta: {
      powers: meta.unlockedPowerSlots,
      allySlots: meta.allySlots,
      extraHp: meta.extraHp,
      extraDraw: meta.extraDraw,
      extraHandAtStart: meta.extraHandAtStart,
      startingInk: meta.startingInk,
      extraInkMax: meta.extraInkMax,
      extraEnergyMax: meta.extraEnergyMax,
      startingStrength: meta.startingStrength,
      startingFocus: meta.startingFocus,
      startingRegen: meta.startingRegen,
      healAfterCombat: meta.healAfterCombat,
      healAfterCombatFlat: meta.healAfterCombatFlat,
      healAfterEliteOrBoss: meta.healAfterEliteOrBoss,
      extraCardRewardChoices: meta.extraCardRewardChoices,
      survivalOnce: meta.survivalOnce,
      startingGold: meta.startingGold,
    },
    relicCount: relics.length,
    relicIds: relics,
    enemyKillRelics: killRelics.length,
    relicsLockedBy: lockedBy,
    enemiesKilled: Object.keys(h.enemyKillCounts).length,
    totalKills: kills,
    enteredBiomes: progressBiomes.length,
    cards,
    cardSets,
    enemyKillCounts: h.enemyKillCounts,
    published: label.includes("d1-d5") ? (PUBLISHED[level] ?? null) : null,
    issues,
  };
}

const out: Record<string, unknown> = {
  rulesVersion: DEFAULT_RUN_ANALYTICS.rulesVersion,
  files: {},
};
for (const file of FILES) {
  const stages = JSON.parse(fs.readFileSync(file, "utf8")) as unknown[];
  const rows: ReturnType<typeof summarize>[] = [];
  stages.forEach((stage, level) =>
    rows.push(summarize(file, stage, level, rows.at(-1)))
  );
  (out.files as Record<string, unknown>)[file] = rows.map(
    ({
      cardSets: _cardSets,
      relicIds: _relicIds,
      enemyKillCounts: _enemyKillCounts,
      storyIds: _storyIds,
      ...rest
    }) => rest
  );
}
// Groupe séparé « D5 complète » : 45 histoires et collection entière.
const full = simulationProgression("max");
const fullMeta = computeMetaBonuses(full.storyIds);
out.d5Complete = {
  stories: full.storyIds.length,
  powers: fullMeta.unlockedPowerSlots,
  allySlots: fullMeta.allySlots,
  extraHp: fullMeta.extraHp,
  relics: allRelicIds.length,
  cards: Object.fromEntries(
    heroes.map((hero) => [hero, fullCollectionCards(hero)])
  ),
};
fs.writeFileSync(
  process.argv[2] ?? "docs/passe-nuit-2026-12-22/bal03-b-audit.json",
  JSON.stringify(out, null, 2)
);
