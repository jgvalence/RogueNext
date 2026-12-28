import type { CardDefinition } from "../schemas/cards";
import type { BiomeType } from "../schemas/enums";
import {
  ELITE_ENEMY_MASTERY_KILL_THRESHOLD,
  NORMAL_ENEMY_MASTERY_KILL_THRESHOLD,
  getEnemyMasteryKillThreshold,
} from "../data/enemy-mastery";
import { enemyDefinitions } from "../data/enemies";
import { localizeEnemyName } from "../../lib/i18n/entity-text";

export interface BiomeUnlockProgress {
  enteredBiomes: Record<string, number>;
  biomeRunsCompleted: Record<string, number>;
  eliteKillsByBiome: Record<string, number>;
  bossKillsByBiome: Record<string, number>;
}

export interface CardUnlockProgress extends BiomeUnlockProgress {
  byCharacter: Record<string, BiomeUnlockProgress>;
}

export type CardUnlockRule =
  | { type: "ALWAYS" }
  | { type: "BIOME_ELITE_KILLS"; biome: BiomeType; count: number }
  | { type: "BIOME_BOSS_KILLS"; biome: BiomeType; count: number }
  | { type: "BIOME_RUNS_COMPLETED"; biome: BiomeType; count: number }
  | { type: "ENEMY_KILLS"; enemyId: string; count: number }
  | { type: "STORY_UNLOCK"; storyId: string }
  | { type: "ALL_OF"; rules: CardUnlockRule[] };

export interface CardUnlockDetail {
  unlocked: boolean;
  condition: string;
  missingCondition: string | null;
  progress: string | null;
}

/**
 * Cards a character has from the first run although their rule below still has
 * to be met by the others. Every hero starts with at least 5 rare cards: a boss
 * offers 2 of them, and fewer made the same ones come back in every run.
 */
export const INITIAL_REWARD_POOL_CARD_IDS: Record<string, readonly string[]> = {
  scribe: [
    "rune_storm",
    "battle_inscription",
    "written_prophecy",
    "ares_verse",
    "sacred_ink_burst",
    "necrotic_words",
    "celtic_illumination",
    "folk_epic",
  ],
  griot: ["koschei_strike"],
  bibliothecaire: [
    "apollos_archive",
    "necronomicon_page",
    "obsidian_ward",
    "oral_history",
    "annotated_thesis",
    "forbidden_appendix",
    "index_of_echoes",
    "curator_pact",
    "trickster_lore",
    "temple_archive",
  ],
  fou: [
    "odin_script",
    "epic_saga",
    "titans_wrath",
    "olympian_scripture",
    "book_of_ra",
    "scribes_judgment",
    "void_scripture",
    "hummingbird_strike",
    "blood_codex",
    "green_man_verse",
    "sunbird_power",
  ],
};

export function addInitialCharacterCardUnlocks(
  unlockedCardIds: readonly string[],
  characterId?: string
): string[] {
  return Array.from(
    new Set([
      ...unlockedCardIds,
      ...(characterId ? (INITIAL_REWARD_POOL_CARD_IDS[characterId] ?? []) : []),
    ])
  );
}

const BIOMES: BiomeType[] = [
  "LIBRARY",
  "VIKING",
  "GREEK",
  "EGYPTIAN",
  "LOVECRAFTIAN",
  "AZTEC",
  "CELTIC",
  "RUSSIAN",
  "AFRICAN",
];
const ENEMY_NAME_BY_ID = new Map(
  enemyDefinitions.map((enemy) => [enemy.id, enemy.name] as const)
);

const BESTIARY_NORMAL_UNLOCK_PREFIX = "bestiary_normal_";
const BESTIARY_ELITE_UNLOCK_PREFIX = "bestiary_elite_";
const BIOME_SET = new Set<BiomeType>(BIOMES);
const CHARACTER_PROGRESS_KEY_PREFIX = "__CARD_UNLOCK_CHAR__";
const CHARACTER_PROGRESS_METRICS = {
  BIOME_ENTERED: "enteredBiomes",
  BIOME_RUNS: "biomeRunsCompleted",
  BIOME_ELITE_KILLS: "eliteKillsByBiome",
  BIOME_BOSS_KILLS: "bossKillsByBiome",
} as const;

type CharacterProgressMetric = keyof typeof CHARACTER_PROGRESS_METRICS;
type BiomeProgressField =
  (typeof CHARACTER_PROGRESS_METRICS)[CharacterProgressMetric];

// Explicit unlock rules by card id.
// Any non-LIBRARY collectible card must appear here.
// LIBRARY cards may also appear here to create meta progression inside the base biome.
// A new account starts with 40 to 54 reward cards per hero. Entering a universe
// unlocks nothing by itself: its elites, its boss and its creatures do.
// LIBRARY progression curve:
// - Early: fast unlocks (first stories)
// - Mid: first boss and tier-2 stories
// - Late: combined goals (boss + story / runs + story)
const EXPLICIT_CARD_UNLOCK_RULES: Record<string, CardUnlockRule> = {
  // LIBRARY (early)
  mythic_blow: { type: "ALWAYS" },
  annotated_thesis: { type: "STORY_UNLOCK", storyId: "encyclopedie_du_savoir" },
  quick_feint: { type: "ALWAYS" },
  bastion_crash: { type: "BIOME_BOSS_KILLS", biome: "LIBRARY", count: 1 },
  venom_echo: {
    type: "ALL_OF",
    rules: [
      { type: "BIOME_BOSS_KILLS", biome: "LIBRARY", count: 1 },
      { type: "STORY_UNLOCK", storyId: "grimoire_des_index" },
    ],
  },

  // LIBRARY (mid)
  rage_of_ages: { type: "BIOME_BOSS_KILLS", biome: "LIBRARY", count: 1 },
  meditation: {
    type: "ALL_OF",
    rules: [
      { type: "BIOME_RUNS_COMPLETED", biome: "LIBRARY", count: 1 },
      { type: "STORY_UNLOCK", storyId: "grimoire_des_index" },
    ],
  },

  // LIBRARY (late)
  final_chapter: {
    type: "ALL_OF",
    rules: [
      { type: "BIOME_BOSS_KILLS", biome: "LIBRARY", count: 1 },
      { type: "BIOME_ELITE_KILLS", biome: "LIBRARY", count: 1 },
    ],
  },
  forbidden_appendix: {
    type: "ALL_OF",
    rules: [
      { type: "STORY_UNLOCK", storyId: "grimoire_des_index" },
      { type: "BIOME_BOSS_KILLS", biome: "LIBRARY", count: 1 },
    ],
  },
  index_of_echoes: {
    type: "ALL_OF",
    rules: [
      { type: "STORY_UNLOCK", storyId: "manuel_de_revision" },
      { type: "BIOME_BOSS_KILLS", biome: "LIBRARY", count: 1 },
    ],
  },
  redacted_blast: {
    type: "ALL_OF",
    rules: [
      { type: "STORY_UNLOCK", storyId: "le_codex_infini" },
      { type: "BIOME_BOSS_KILLS", biome: "LIBRARY", count: 2 },
    ],
  },
  curator_pact: {
    type: "ALL_OF",
    rules: [
      { type: "BIOME_BOSS_KILLS", biome: "LIBRARY", count: 1 },
      { type: "STORY_UNLOCK", storyId: "grimoire_des_index" },
    ],
  },

  // VIKING
  berserker_charge: { type: "ALWAYS" },
  shield_wall: { type: "ALWAYS" },
  rune_strike: { type: "ALWAYS" },
  mjolnir_echo: { type: "BIOME_BOSS_KILLS", biome: "VIKING", count: 1 },
  valkyries_dive: { type: "BIOME_BOSS_KILLS", biome: "VIKING", count: 2 },
  saga_of_blood: { type: "STORY_UNLOCK", storyId: "saga_de_ragnar" },
  // VIKING — Scribe (new)
  iron_verse: { type: "ALWAYS" },
  frost_rune_shield: { type: "ALWAYS" },
  scald_cry: { type: "ALWAYS" },
  rune_storm: { type: "BIOME_ELITE_KILLS", biome: "VIKING", count: 1 },
  battle_inscription: { type: "BIOME_ELITE_KILLS", biome: "VIKING", count: 1 },
  odin_script: { type: "BIOME_BOSS_KILLS", biome: "VIKING", count: 1 },
  epic_saga: { type: "BIOME_BOSS_KILLS", biome: "VIKING", count: 2 },
  // VIKING — Bibliothécaire (new)
  nordic_treatise: { type: "ALWAYS" },
  rune_curse: { type: "ALWAYS" },
  saga_archive: { type: "BIOME_ELITE_KILLS", biome: "VIKING", count: 1 },
  norn_prophecy: { type: "BIOME_ELITE_KILLS", biome: "VIKING", count: 2 },
  ancient_ward: { type: "BIOME_BOSS_KILLS", biome: "VIKING", count: 1 },
  saga_keeper: { type: "BIOME_BOSS_KILLS", biome: "VIKING", count: 1 },
  valhalla_codex: { type: "BIOME_BOSS_KILLS", biome: "VIKING", count: 2 },

  // GREEK
  olympian_guard: { type: "ALWAYS" },
  gorgons_gaze: { type: "ALWAYS" },
  heros_challenge: { type: "BIOME_ELITE_KILLS", biome: "GREEK", count: 1 },
  olympian_cleave: { type: "BIOME_BOSS_KILLS", biome: "GREEK", count: 1 },
  labyrinth: { type: "STORY_UNLOCK", storyId: "l_odyssee" },
  // GREEK — Scribe (new)
  logos_strike: { type: "ALWAYS" },
  philosophers_quill: { type: "ALWAYS" },
  epic_simile: { type: "ALWAYS" },
  hermes_dash: { type: "ALWAYS" },
  written_prophecy: { type: "BIOME_ELITE_KILLS", biome: "GREEK", count: 1 },
  titans_wrath: { type: "BIOME_ELITE_KILLS", biome: "GREEK", count: 2 },
  ares_verse: { type: "BIOME_ELITE_KILLS", biome: "GREEK", count: 1 },
  olympian_scripture: { type: "BIOME_BOSS_KILLS", biome: "GREEK", count: 1 },
  // GREEK — Bibliothécaire (new)
  oracle_scroll: { type: "ALWAYS" },
  shield_of_athena: { type: "ALWAYS" },
  sphinx_riddle: { type: "BIOME_ELITE_KILLS", biome: "GREEK", count: 1 },
  apollos_archive: { type: "BIOME_ELITE_KILLS", biome: "GREEK", count: 2 },
  labyrinth_trap: { type: "BIOME_ELITE_KILLS", biome: "GREEK", count: 2 },
  pythian_codex: { type: "BIOME_BOSS_KILLS", biome: "GREEK", count: 1 },
  fates_decree: { type: "BIOME_BOSS_KILLS", biome: "GREEK", count: 1 },

  // EGYPTIAN
  anubis_strike: { type: "ALWAYS" },
  canopic_ward: { type: "ALWAYS" },
  pharaohs_curse: { type: "ALWAYS" },
  sand_whip: { type: "BIOME_ELITE_KILLS", biome: "EGYPTIAN", count: 1 },
  eye_of_ra: { type: "BIOME_BOSS_KILLS", biome: "EGYPTIAN", count: 1 },
  solar_hymn: { type: "BIOME_BOSS_KILLS", biome: "EGYPTIAN", count: 2 },
  // EGYPTIAN — Scribe (new)
  hieroglyph_strike: { type: "ALWAYS" },
  sacred_papyrus: { type: "ALWAYS" },
  spell_inscription: { type: "ALWAYS" },
  book_of_ra: { type: "BIOME_ELITE_KILLS", biome: "EGYPTIAN", count: 1 },
  sacred_ink_burst: { type: "BIOME_ELITE_KILLS", biome: "EGYPTIAN", count: 1 },
  scribes_judgment: { type: "BIOME_BOSS_KILLS", biome: "EGYPTIAN", count: 1 },
  // EGYPTIAN — Bibliothécaire (new)
  death_scroll: { type: "ALWAYS" },
  mummy_ward: { type: "ALWAYS" },
  plague_of_words: { type: "ALWAYS" },
  osiris_archive: { type: "BIOME_ELITE_KILLS", biome: "EGYPTIAN", count: 1 },
  funerary_rite: { type: "BIOME_ELITE_KILLS", biome: "EGYPTIAN", count: 2 },
  desert_wisdom: { type: "BIOME_BOSS_KILLS", biome: "EGYPTIAN", count: 1 },
  embalmed_tome: { type: "BIOME_BOSS_KILLS", biome: "EGYPTIAN", count: 1 },
  book_of_the_dead: { type: "BIOME_BOSS_KILLS", biome: "EGYPTIAN", count: 1 },

  // LOVECRAFTIAN
  forbidden_whisper: { type: "ALWAYS" },
  recursive_scratch: {
    type: "BIOME_BOSS_KILLS",
    biome: "LOVECRAFTIAN",
    count: 1,
  },
  madness_spike: { type: "ALWAYS" },
  void_touch: { type: "BIOME_ELITE_KILLS", biome: "LOVECRAFTIAN", count: 1 },
  void_shield: { type: "BIOME_BOSS_KILLS", biome: "LOVECRAFTIAN", count: 1 },
  eldritch_pact: { type: "BIOME_BOSS_KILLS", biome: "LOVECRAFTIAN", count: 2 },
  starborn_omen: { type: "STORY_UNLOCK", storyId: "necronomicon_fragment" },
  // LOVECRAFTIAN — Scribe (new)
  void_quill: { type: "ALWAYS" },
  cursed_inscription: { type: "ALWAYS" },
  black_page: { type: "ALWAYS" },
  forbidden_verse: {
    type: "BIOME_ELITE_KILLS",
    biome: "LOVECRAFTIAN",
    count: 1,
  },
  eldritch_script: {
    type: "BIOME_ELITE_KILLS",
    biome: "LOVECRAFTIAN",
    count: 2,
  },
  necrotic_words: {
    type: "BIOME_ELITE_KILLS",
    biome: "LOVECRAFTIAN",
    count: 2,
  },
  void_scripture: { type: "BIOME_BOSS_KILLS", biome: "LOVECRAFTIAN", count: 1 },
  // LOVECRAFTIAN — Bibliothécaire (new)
  sealed_tome: { type: "ALWAYS" },
  library_horror: { type: "ALWAYS" },
  readers_pact: { type: "BIOME_ELITE_KILLS", biome: "LOVECRAFTIAN", count: 1 },
  forbidden_index: {
    type: "BIOME_ELITE_KILLS",
    biome: "LOVECRAFTIAN",
    count: 1,
  },
  void_librarian: {
    type: "BIOME_ELITE_KILLS",
    biome: "LOVECRAFTIAN",
    count: 2,
  },
  necronomicon_page: {
    type: "BIOME_BOSS_KILLS",
    biome: "LOVECRAFTIAN",
    count: 1,
  },
  cosmic_archive: { type: "BIOME_BOSS_KILLS", biome: "LOVECRAFTIAN", count: 1 },

  // AZTEC
  obsidian_jab: { type: "ALWAYS" },
  sun_ritual: { type: "ALWAYS" },
  blood_offering: { type: "ALWAYS" },
  jaguar_pounce: { type: "BIOME_BOSS_KILLS", biome: "AZTEC", count: 1 },
  jaguars_blood: { type: "BIOME_BOSS_KILLS", biome: "AZTEC", count: 2 },
  eclipse_vow: { type: "ALWAYS" },
  // AZTEC — Scribe (new)
  obsidian_quill: { type: "ALWAYS" },
  codex_strike: { type: "ALWAYS" },
  sacrificial_word: { type: "ALWAYS" },
  xipe_shield: { type: "BIOME_ELITE_KILLS", biome: "AZTEC", count: 1 },
  sun_codex: { type: "BIOME_ELITE_KILLS", biome: "AZTEC", count: 2 },
  hummingbird_strike: { type: "BIOME_BOSS_KILLS", biome: "AZTEC", count: 1 },
  blood_codex: { type: "BIOME_BOSS_KILLS", biome: "AZTEC", count: 2 },
  // AZTEC — Bibliothécaire (new)
  calendric_ward: { type: "ALWAYS" },
  poison_herb: { type: "ALWAYS" },
  star_chart: { type: "ALWAYS" },
  quetzal_shield: { type: "BIOME_ELITE_KILLS", biome: "AZTEC", count: 1 },
  temple_archive: { type: "BIOME_ELITE_KILLS", biome: "AZTEC", count: 2 },
  obsidian_ward: { type: "BIOME_BOSS_KILLS", biome: "AZTEC", count: 1 },
  feathered_serpent: { type: "BIOME_BOSS_KILLS", biome: "AZTEC", count: 2 },

  // CELTIC
  thorn_slash: { type: "ALWAYS" },
  druids_breath: { type: "ALWAYS" },
  faerie_fire: { type: "BIOME_ELITE_KILLS", biome: "CELTIC", count: 1 },
  wild_gale: { type: "BIOME_BOSS_KILLS", biome: "CELTIC", count: 1 },
  ancient_grove: { type: "STORY_UNLOCK", storyId: "mabinogion" },
  // CELTIC — Scribe (new)
  kells_strike: { type: "ALWAYS" },
  bardic_verse: { type: "ALWAYS" },
  illuminated_shield: { type: "ALWAYS" },
  iron_bard: { type: "ALWAYS" },
  triquetra_mark: { type: "BIOME_ELITE_KILLS", biome: "CELTIC", count: 1 },
  ogham_inscription: { type: "BIOME_ELITE_KILLS", biome: "CELTIC", count: 2 },
  celtic_illumination: { type: "BIOME_BOSS_KILLS", biome: "CELTIC", count: 1 },
  green_man_verse: { type: "BIOME_BOSS_KILLS", biome: "CELTIC", count: 2 },
  // CELTIC — Bibliothécaire (new)
  herb_lore: { type: "ALWAYS" },
  fairy_veil: { type: "ALWAYS" },
  morrigan_curse: { type: "ALWAYS" },
  cauldron_lore: { type: "BIOME_ELITE_KILLS", biome: "CELTIC", count: 1 },
  selkie_song: { type: "BIOME_ELITE_KILLS", biome: "CELTIC", count: 2 },
  ancient_manuscript: { type: "BIOME_BOSS_KILLS", biome: "CELTIC", count: 1 },
  world_tree: { type: "BIOME_BOSS_KILLS", biome: "CELTIC", count: 2 },

  // RUSSIAN
  frost_nail: { type: "ALWAYS" },
  iron_samovar: { type: "ALWAYS" },
  bear_claw: { type: "BIOME_ELITE_KILLS", biome: "RUSSIAN", count: 1 },
  permafrost_ward: { type: "BIOME_BOSS_KILLS", biome: "RUSSIAN", count: 1 },
  // RUSSIAN — Scribe (new)
  byliny_verse: { type: "ALWAYS" },
  bogatyr_strike: { type: "ALWAYS" },
  winter_inscription: { type: "ALWAYS" },
  blizzard_verse: { type: "ALWAYS" },
  firebird_script: { type: "BIOME_ELITE_KILLS", biome: "RUSSIAN", count: 1 },
  baba_yaga_deal: { type: "BIOME_ELITE_KILLS", biome: "RUSSIAN", count: 2 },
  koschei_strike: { type: "BIOME_BOSS_KILLS", biome: "RUSSIAN", count: 1 },
  folk_epic: { type: "BIOME_BOSS_KILLS", biome: "RUSSIAN", count: 1 },
  // RUSSIAN — Bibliothécaire (new)
  fur_binding: { type: "ALWAYS" },
  folk_curse: { type: "ALWAYS" },
  matryoshka_lore: { type: "ALWAYS" },
  snowstorm_trap: { type: "BIOME_ELITE_KILLS", biome: "RUSSIAN", count: 1 },
  leshy_ward: { type: "BIOME_ELITE_KILLS", biome: "RUSSIAN", count: 2 },
  zhar_ptitsa: { type: "BIOME_ELITE_KILLS", biome: "RUSSIAN", count: 2 },
  folklore_archive: { type: "BIOME_BOSS_KILLS", biome: "RUSSIAN", count: 1 },
  frost_witch: { type: "BIOME_BOSS_KILLS", biome: "RUSSIAN", count: 2 },

  // AFRICAN
  ancestral_drum: { type: "ALWAYS" },
  spirit_drum: { type: "BIOME_ELITE_KILLS", biome: "AFRICAN", count: 1 },
  trickster_snare: { type: "BIOME_BOSS_KILLS", biome: "AFRICAN", count: 1 },
  anansis_web: { type: "BIOME_BOSS_KILLS", biome: "AFRICAN", count: 2 },
  griot_legacy: { type: "ALWAYS" },
  // AFRICAN — Scribe (new)
  drum_strike: { type: "ALWAYS" },
  war_dance: { type: "ALWAYS" },
  ink_of_ancestors: { type: "ALWAYS" },
  griot_strike: { type: "ALWAYS" },
  anansi_tale: { type: "BIOME_ELITE_KILLS", biome: "AFRICAN", count: 1 },
  buffalo_charge: { type: "BIOME_ELITE_KILLS", biome: "AFRICAN", count: 2 },
  ancestral_verse: { type: "BIOME_BOSS_KILLS", biome: "AFRICAN", count: 1 },
  sunbird_power: { type: "BIOME_BOSS_KILLS", biome: "AFRICAN", count: 2 },
  // AFRICAN — Bibliothécaire (new)
  spider_web: { type: "ALWAYS" },
  baobab_shield: { type: "ALWAYS" },
  healing_rhythm: { type: "ALWAYS" },
  oral_history: { type: "BIOME_ELITE_KILLS", biome: "AFRICAN", count: 1 },
  trickster_lore: { type: "BIOME_ELITE_KILLS", biome: "AFRICAN", count: 2 },
  ancestor_archive: { type: "BIOME_BOSS_KILLS", biome: "AFRICAN", count: 1 },
  cosmic_spider: { type: "BIOME_BOSS_KILLS", biome: "AFRICAN", count: 2 },
};

function defaultBiomeProgress(): BiomeUnlockProgress {
  return {
    enteredBiomes: {},
    biomeRunsCompleted: {},
    eliteKillsByBiome: {},
    bossKillsByBiome: {},
  };
}

function defaultProgress(): CardUnlockProgress {
  return {
    ...defaultBiomeProgress(),
    byCharacter: {},
  };
}

function progressKey(prefix: string, biome: BiomeType): string {
  return `__${prefix}_${biome}`;
}

function characterProgressKey(
  characterId: string,
  metric: CharacterProgressMetric,
  biome: BiomeType
): string {
  return `${CHARACTER_PROGRESS_KEY_PREFIX}${characterId}__${metric}__${biome}`;
}

function parseCharacterProgressKey(key: string): {
  characterId: string;
  metric: CharacterProgressMetric;
  biome: BiomeType;
} | null {
  if (!key.startsWith(CHARACTER_PROGRESS_KEY_PREFIX)) return null;

  const [characterId, metricRaw, biomeRaw] = key
    .slice(CHARACTER_PROGRESS_KEY_PREFIX.length)
    .split("__");
  if (!characterId || !metricRaw || !biomeRaw) return null;
  if (!(metricRaw in CHARACTER_PROGRESS_METRICS)) return null;
  if (!BIOME_SET.has(biomeRaw as BiomeType)) return null;

  return {
    characterId,
    metric: metricRaw as CharacterProgressMetric,
    biome: biomeRaw as BiomeType,
  };
}

function cloneBiomeProgress(
  progress?: Partial<BiomeUnlockProgress> | null
): BiomeUnlockProgress {
  return {
    enteredBiomes: { ...(progress?.enteredBiomes ?? {}) },
    biomeRunsCompleted: { ...(progress?.biomeRunsCompleted ?? {}) },
    eliteKillsByBiome: { ...(progress?.eliteKillsByBiome ?? {}) },
    bossKillsByBiome: { ...(progress?.bossKillsByBiome ?? {}) },
  };
}

function getByCharacterProgressMap(
  progress?: Partial<CardUnlockProgress> | null
): Record<string, BiomeUnlockProgress> {
  return progress?.byCharacter ?? {};
}

function getCharacterBiomeProgress(
  progress: CardUnlockProgress,
  characterId: string
): BiomeUnlockProgress {
  return cloneBiomeProgress(getByCharacterProgressMap(progress)[characterId]);
}

function getBiomeProgressForCard(
  card: Pick<CardDefinition, "characterId">,
  progress: CardUnlockProgress
): BiomeUnlockProgress {
  return card.characterId
    ? getCharacterBiomeProgress(progress, card.characterId)
    : progress;
}

function formatCharacterLabel(characterId: string): string {
  switch (characterId) {
    case "scribe":
      return "Scribe";
    case "bibliothecaire":
      return "Bibliothecaire";
    case "griot":
      return "Griot";
    case "fou":
      return "Fou";
    default:
      return characterId;
  }
}

function isBiomeRule(rule: CardUnlockRule): boolean {
  return (
    rule.type === "BIOME_ELITE_KILLS" ||
    rule.type === "BIOME_BOSS_KILLS" ||
    rule.type === "BIOME_RUNS_COMPLETED"
  );
}

function formatRuleConditionWithCharacter(
  condition: string,
  rule: CardUnlockRule,
  card: Pick<CardDefinition, "characterId">
): string {
  if (!card.characterId || !isBiomeRule(rule)) return condition;
  return `${condition} avec ${formatCharacterLabel(card.characterId)}`;
}

export function readUnlockProgressFromResources(
  resources: Record<string, number>
): CardUnlockProgress {
  const progress = defaultProgress();
  for (const biome of BIOMES) {
    progress.enteredBiomes[biome] =
      resources[progressKey("BIOME_ENTERED", biome)] ?? 0;
    progress.biomeRunsCompleted[biome] =
      resources[progressKey("BIOME_RUNS", biome)] ?? 0;
    progress.eliteKillsByBiome[biome] =
      resources[progressKey("BIOME_ELITE_KILLS", biome)] ?? 0;
    progress.bossKillsByBiome[biome] =
      resources[progressKey("BIOME_BOSS_KILLS", biome)] ?? 0;
  }
  // Library is always considered entered.
  progress.enteredBiomes.LIBRARY = Math.max(
    1,
    progress.enteredBiomes.LIBRARY ?? 0
  );
  for (const [key, rawValue] of Object.entries(resources)) {
    const parsed = parseCharacterProgressKey(key);
    if (!parsed) continue;
    const characterProgress = getCharacterBiomeProgress(
      progress,
      parsed.characterId
    );
    const field = CHARACTER_PROGRESS_METRICS[
      parsed.metric
    ] as BiomeProgressField;
    characterProgress[field][parsed.biome] = rawValue ?? 0;
    progress.byCharacter = {
      ...progress.byCharacter,
      [parsed.characterId]: characterProgress,
    };
  }
  return progress;
}

export function writeUnlockProgressToResources(
  resources: Record<string, number>,
  progress: CardUnlockProgress
): Record<string, number> {
  const next = { ...resources };
  for (const biome of BIOMES) {
    next[progressKey("BIOME_ENTERED", biome)] =
      progress.enteredBiomes[biome] ?? 0;
    next[progressKey("BIOME_RUNS", biome)] =
      progress.biomeRunsCompleted[biome] ?? 0;
    next[progressKey("BIOME_ELITE_KILLS", biome)] =
      progress.eliteKillsByBiome[biome] ?? 0;
    next[progressKey("BIOME_BOSS_KILLS", biome)] =
      progress.bossKillsByBiome[biome] ?? 0;
  }
  for (const [characterId, rawCharacterProgress] of Object.entries(
    getByCharacterProgressMap(progress)
  )) {
    const characterProgress = cloneBiomeProgress(rawCharacterProgress);
    for (const biome of BIOMES) {
      next[characterProgressKey(characterId, "BIOME_ENTERED", biome)] =
        characterProgress.enteredBiomes[biome] ?? 0;
      next[characterProgressKey(characterId, "BIOME_RUNS", biome)] =
        characterProgress.biomeRunsCompleted[biome] ?? 0;
      next[characterProgressKey(characterId, "BIOME_ELITE_KILLS", biome)] =
        characterProgress.eliteKillsByBiome[biome] ?? 0;
      next[characterProgressKey(characterId, "BIOME_BOSS_KILLS", biome)] =
        characterProgress.bossKillsByBiome[biome] ?? 0;
    }
  }
  return next;
}

function getRuleByCardId(
  allCards: CardDefinition[]
): Map<string, CardUnlockRule> {
  const rules = new Map<string, CardUnlockRule>();

  for (const card of allCards) {
    if (card.isStarterCard || card.isCollectible === false) continue;

    const explicitRule = EXPLICIT_CARD_UNLOCK_RULES[card.id];
    if (explicitRule) {
      rules.set(card.id, explicitRule);
      continue;
    }

    const generatedBestiaryRule = getGeneratedBestiaryRule(card.id);
    if (generatedBestiaryRule) {
      rules.set(card.id, generatedBestiaryRule);
      continue;
    }

    if (card.biome === "LIBRARY") {
      rules.set(card.id, { type: "ALWAYS" });
      continue;
    }

    if (!explicitRule) {
      throw new Error(
        `Missing explicit unlock rule for card '${card.id}' (${card.biome}).`
      );
    }
  }

  return rules;
}

function getGeneratedBestiaryRule(cardId: string): CardUnlockRule | null {
  if (cardId.startsWith(BESTIARY_NORMAL_UNLOCK_PREFIX)) {
    const enemyId = cardId.slice(BESTIARY_NORMAL_UNLOCK_PREFIX.length);
    if (enemyId.length === 0) return null;
    return {
      type: "ENEMY_KILLS",
      enemyId,
      count: getEnemyMasteryKillThreshold(
        enemyId,
        NORMAL_ENEMY_MASTERY_KILL_THRESHOLD
      ),
    };
  }

  if (cardId.startsWith(BESTIARY_ELITE_UNLOCK_PREFIX)) {
    const enemyId = cardId.slice(BESTIARY_ELITE_UNLOCK_PREFIX.length);
    if (enemyId.length === 0) return null;
    return {
      type: "ENEMY_KILLS",
      enemyId,
      count: getEnemyMasteryKillThreshold(
        enemyId,
        ELITE_ENEMY_MASTERY_KILL_THRESHOLD
      ),
    };
  }

  return null;
}

function isRuleUnlocked(
  rule: CardUnlockRule | undefined,
  card: Pick<CardDefinition, "characterId">,
  progress: CardUnlockProgress,
  unlockedStoryIds: string[],
  enemyKillCounts: Record<string, number>
): boolean {
  if (!rule) return true;
  switch (rule.type) {
    case "ALWAYS":
      return true;
    case "BIOME_ELITE_KILLS":
      return (
        (getBiomeProgressForCard(card, progress).eliteKillsByBiome[
          rule.biome
        ] ?? 0) >= rule.count
      );
    case "BIOME_BOSS_KILLS":
      return (
        (getBiomeProgressForCard(card, progress).bossKillsByBiome[rule.biome] ??
          0) >= rule.count
      );
    case "BIOME_RUNS_COMPLETED":
      return (
        (getBiomeProgressForCard(card, progress).biomeRunsCompleted[
          rule.biome
        ] ?? 0) >= rule.count
      );
    case "ENEMY_KILLS":
      return (enemyKillCounts[rule.enemyId] ?? 0) >= rule.count;
    case "STORY_UNLOCK":
      return unlockedStoryIds.includes(rule.storyId);
    case "ALL_OF":
      return rule.rules.every((r) =>
        isRuleUnlocked(r, card, progress, unlockedStoryIds, enemyKillCounts)
      );
  }
}

function formatBiome(biome: BiomeType): string {
  const labels: Record<BiomeType, string> = {
    LIBRARY: "Bibliotheque",
    VIKING: "Viking",
    GREEK: "Grece antique",
    EGYPTIAN: "Egypte",
    LOVECRAFTIAN: "Mythes indicibles",
    AZTEC: "Empire azteque",
    CELTIC: "Terres celtiques",
    RUSSIAN: "Contes russes",
    AFRICAN: "Legendes africaines",
  };
  return labels[biome];
}

function formatEnemy(enemyId: string): string {
  return localizeEnemyName(enemyId, ENEMY_NAME_BY_ID.get(enemyId) ?? enemyId);
}

function formatRuleCondition(
  rule: CardUnlockRule,
  card: Pick<CardDefinition, "characterId">
): string {
  switch (rule.type) {
    case "ALWAYS":
      return "Toujours debloquee";
    case "BIOME_ELITE_KILLS":
      return formatRuleConditionWithCharacter(
        `Tuer ${rule.count} elite dans ${formatBiome(rule.biome)}`,
        rule,
        card
      );
    case "BIOME_BOSS_KILLS":
      return formatRuleConditionWithCharacter(
        `Tuer ${rule.count} boss dans ${formatBiome(rule.biome)}`,
        rule,
        card
      );
    case "BIOME_RUNS_COMPLETED":
      return formatRuleConditionWithCharacter(
        `Finir ${rule.count} run(s) dans ${formatBiome(rule.biome)}`,
        rule,
        card
      );
    case "ENEMY_KILLS":
      return `Tuer ${rule.count}x ${formatEnemy(rule.enemyId)}`;
    case "STORY_UNLOCK":
      return `Debloquer l'histoire ${rule.storyId}`;
    case "ALL_OF":
      return rule.rules.map((r) => formatRuleCondition(r, card)).join(" + ");
  }
}

function getMissingRule(
  rule: CardUnlockRule,
  card: Pick<CardDefinition, "characterId">,
  progress: CardUnlockProgress,
  unlockedStoryIds: string[],
  enemyKillCounts: Record<string, number>
): CardUnlockRule | null {
  if (isRuleUnlocked(rule, card, progress, unlockedStoryIds, enemyKillCounts)) {
    return null;
  }
  if (rule.type !== "ALL_OF") return rule;
  for (const subRule of rule.rules) {
    const missing = getMissingRule(
      subRule,
      card,
      progress,
      unlockedStoryIds,
      enemyKillCounts
    );
    if (missing) return missing;
  }
  return null;
}

function formatRuleProgress(
  rule: CardUnlockRule,
  card: Pick<CardDefinition, "characterId">,
  progress: CardUnlockProgress,
  unlockedStoryIds: string[],
  enemyKillCounts: Record<string, number>
): string | null {
  switch (rule.type) {
    case "ALWAYS":
      return null;
    case "BIOME_ELITE_KILLS": {
      const current = Math.min(
        rule.count,
        getBiomeProgressForCard(card, progress).eliteKillsByBiome[rule.biome] ??
          0
      );
      return `${current}/${rule.count}`;
    }
    case "BIOME_BOSS_KILLS": {
      const current = Math.min(
        rule.count,
        getBiomeProgressForCard(card, progress).bossKillsByBiome[rule.biome] ??
          0
      );
      return `${current}/${rule.count}`;
    }
    case "BIOME_RUNS_COMPLETED": {
      const current = Math.min(
        rule.count,
        getBiomeProgressForCard(card, progress).biomeRunsCompleted[
          rule.biome
        ] ?? 0
      );
      return `${current}/${rule.count}`;
    }
    case "ENEMY_KILLS": {
      const current = Math.min(rule.count, enemyKillCounts[rule.enemyId] ?? 0);
      return `${current}/${rule.count}`;
    }
    case "STORY_UNLOCK":
      return unlockedStoryIds.includes(rule.storyId) ? "1/1" : "0/1";
    case "ALL_OF": {
      const total = rule.rules.length;
      const done = rule.rules.filter((r) =>
        isRuleUnlocked(r, card, progress, unlockedStoryIds, enemyKillCounts)
      ).length;
      return `${done}/${total} objectifs`;
    }
  }
}

export function computeUnlockedCardIds(
  allCards: CardDefinition[],
  progress: CardUnlockProgress,
  unlockedStoryIds: string[],
  enemyKillCounts: Record<string, number> = {}
): string[] {
  const ruleByCardId = getRuleByCardId(allCards);
  const unlocked: string[] = [];
  for (const card of allCards) {
    if (card.isStarterCard || card.isCollectible === false) continue;
    if (
      isRuleUnlocked(
        ruleByCardId.get(card.id),
        card,
        progress,
        unlockedStoryIds,
        enemyKillCounts
      )
    ) {
      unlocked.push(card.id);
    }
  }
  return unlocked;
}

export function getCardUnlockDetails(
  allCards: CardDefinition[],
  progress: CardUnlockProgress,
  unlockedStoryIds: string[],
  enemyKillCounts: Record<string, number> = {}
): Record<string, CardUnlockDetail> {
  const ruleByCardId = getRuleByCardId(allCards);
  const openingCardIds = new Set(
    Object.values(INITIAL_REWARD_POOL_CARD_IDS).flat()
  );
  const result: Record<string, CardUnlockDetail> = {};

  for (const card of allCards) {
    if (card.isStarterCard || card.isCollectible === false) continue;
    // A hero's opening cards are in its rewards from the first run.
    const ownRule = openingCardIds.has(card.id)
      ? undefined
      : ruleByCardId.get(card.id);
    const rule = ownRule ?? { type: "ALWAYS" as const };
    const unlocked = isRuleUnlocked(
      rule,
      card,
      progress,
      unlockedStoryIds,
      enemyKillCounts
    );
    const missingRule = unlocked
      ? null
      : getMissingRule(rule, card, progress, unlockedStoryIds, enemyKillCounts);
    result[card.id] = {
      unlocked,
      condition: formatRuleCondition(rule, card),
      missingCondition: missingRule
        ? formatRuleCondition(missingRule, card)
        : null,
      progress: formatRuleProgress(
        rule,
        card,
        progress,
        unlockedStoryIds,
        enemyKillCounts
      ),
    };
  }

  return result;
}

export function onEnterBiome(
  progress: CardUnlockProgress,
  biome: BiomeType,
  characterId?: string
): CardUnlockProgress {
  const nextProgress: CardUnlockProgress = {
    ...progress,
    enteredBiomes: {
      ...progress.enteredBiomes,
      [biome]: Math.max(1, progress.enteredBiomes[biome] ?? 0),
    },
  };
  if (!characterId) return nextProgress;

  const characterProgress = getCharacterBiomeProgress(progress, characterId);
  return {
    ...nextProgress,
    byCharacter: {
      ...getByCharacterProgressMap(progress),
      [characterId]: {
        ...characterProgress,
        enteredBiomes: {
          ...characterProgress.enteredBiomes,
          [biome]: Math.max(1, characterProgress.enteredBiomes[biome] ?? 0),
        },
      },
    },
  };
}

export function onEliteKilled(
  progress: CardUnlockProgress,
  biome: BiomeType,
  characterId?: string
): CardUnlockProgress {
  const nextProgress: CardUnlockProgress = {
    ...progress,
    eliteKillsByBiome: {
      ...progress.eliteKillsByBiome,
      [biome]: (progress.eliteKillsByBiome[biome] ?? 0) + 1,
    },
  };
  if (!characterId) return nextProgress;

  const characterProgress = getCharacterBiomeProgress(progress, characterId);
  return {
    ...nextProgress,
    byCharacter: {
      ...getByCharacterProgressMap(progress),
      [characterId]: {
        ...characterProgress,
        eliteKillsByBiome: {
          ...characterProgress.eliteKillsByBiome,
          [biome]: (characterProgress.eliteKillsByBiome[biome] ?? 0) + 1,
        },
      },
    },
  };
}

export function onBossKilled(
  progress: CardUnlockProgress,
  biome: BiomeType,
  characterId?: string
): CardUnlockProgress {
  const nextProgress: CardUnlockProgress = {
    ...progress,
    bossKillsByBiome: {
      ...progress.bossKillsByBiome,
      [biome]: (progress.bossKillsByBiome[biome] ?? 0) + 1,
    },
    biomeRunsCompleted: {
      ...progress.biomeRunsCompleted,
      [biome]: (progress.biomeRunsCompleted[biome] ?? 0) + 1,
    },
  };
  if (!characterId) return nextProgress;

  const characterProgress = getCharacterBiomeProgress(progress, characterId);
  return {
    ...nextProgress,
    byCharacter: {
      ...getByCharacterProgressMap(progress),
      [characterId]: {
        ...characterProgress,
        bossKillsByBiome: {
          ...characterProgress.bossKillsByBiome,
          [biome]: (characterProgress.bossKillsByBiome[biome] ?? 0) + 1,
        },
        biomeRunsCompleted: {
          ...characterProgress.biomeRunsCompleted,
          [biome]: (characterProgress.biomeRunsCompleted[biome] ?? 0) + 1,
        },
      },
    },
  };
}
