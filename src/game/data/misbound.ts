import type { Effect } from "../schemas/effects";
import type { EnemyDefinition } from "../schemas/entities";
import { censorDefinition } from "./censor";

/** What the Censor becomes in D5, once his own HP are gone. */
export const MISBOUND_ID = "the_misbound";

/** His new HP, as a share of those he had. */
export const MISBOUND_HP_SHARE = 0.35;

const hit = (value: number): Effect => ({ type: "DAMAGE", value });
const poison = (value: number): Effect => ({
  type: "APPLY_DEBUFF",
  value,
  buff: "POISON",
});
const bleed = (value: number): Effect => ({
  type: "APPLY_DEBUFF",
  value,
  buff: "BLEED",
  duration: 3,
});
const curse = (cardId: string): Effect => ({
  type: "ADD_CARD_TO_DISCARD",
  value: 1,
  cardId,
});
const lessDraw: Effect = { type: "REDUCE_DRAW_THIS_TURN", value: 1 };

/** One attack from each boss, under the name it has in the boss's own hands. */
const STORIES: ReadonlyArray<readonly [string, string, Effect[]]> = [
  ["chapter_guardian", "Torn Page", [hit(22), lessDraw]],
  ["the_archivist", "Stocktaking", [hit(22), { type: "DRAIN_INK", value: 3 }]],
  ["fenrir", "The Chase", [hit(20), bleed(4)]],
  ["hel_queen", "Breath of the Dead", [hit(23), curse("dazed")]],
  ["medusa", "Crown of Snakes", [hit(8), hit(8), hit(8)]],
  ["hydra_aspect", "Ravenous Heads", [hit(12), hit(12)]],
  ["ra_avatar", "Solar Barque", [hit(20), { type: "BLOCK", value: 16 }]],
  ["osiris_judgment", "Flood of the Nile", [hit(18), poison(6)]],
  ["nyarlathotep_shard", "Thousand Shapes", [hit(23), curse("shrouded_omen")]],
  ["shub_spawn", "Thousand Young", [hit(10), hit(10), poison(4)]],
  [
    "tezcatlipoca_echo",
    "Smoke of the Mirror",
    [hit(22), { type: "DISABLE_INK_POWER_THIS_TURN", value: 1 }],
  ],
  ["quetzalcoatl_wrath", "Razor Plumes", [hit(7), hit(7), hit(7), bleed(3)]],
  ["dagda_shadow", "Great Ladle", [hit(21), { type: "HEAL", value: 14 }]],
  [
    "cernunnos_shade",
    "Spreading Antlers",
    [hit(20), { type: "BLOCK", value: 16 }],
  ],
  ["baba_yaga_hut", "Iron Teeth", [hit(12), hit(12)]],
  [
    "koschei_deathless",
    "Frozen Oath",
    [hit(21), { type: "FREEZE_HAND_CARDS", value: 1 }],
  ],
  ["soundiata_spirit", "Iron Bow", [hit(26)]],
  ["anansi_weaver", "Endless Tale", [hit(23), curse("shrouded_omen")]],
];

/** The bosses he can wear, by the index of their attack in his abilities. */
export const MISBOUND_BOSS_IDS = STORIES.map(([bossId]) => bossId);
/** After the three stories, the turn when they all strike together. */
export const MISBOUND_FINALE_INDEX = STORIES.length;

export const misboundDefinition: EnemyDefinition = {
  id: MISBOUND_ID,
  name: "The Misbound",
  maxHp: Math.round(censorDefinition.maxHp * MISBOUND_HP_SHARE),
  speed: censorDefinition.speed,
  tier: 3,
  biome: "LIBRARY",
  role: "HYBRID",
  isBoss: true,
  isElite: false,
  isScriptedOnly: true,
  abilities: [
    ...STORIES.map(([, name, effects]) => ({
      name,
      weight: 1,
      target: "PLAYER" as const,
      effects,
    })),
    {
      name: "Three Stories at Once",
      weight: 1,
      target: "PLAYER",
      effects: [hit(12), hit(12), hit(12)],
    },
  ],
};
