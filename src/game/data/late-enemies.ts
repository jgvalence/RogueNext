import type { EnemyDefinition } from "../schemas/entities";

/** Enemies met from this difficulty on. */
export const LATE_ENEMY_LEVEL = 3;
/** A new face, not the only one of its realm. */
export const LATE_ENEMY_WEIGHT = 0.5;
export const CHANGELING_INTENTS = { ATTACK: 0, SKILL: 1, POWER: 2 } as const;

const own = { isBoss: false, isElite: false } as const;

export const lateEnemyDefinitions: EnemyDefinition[] = [
  {
    ...own,
    id: "embalmer",
    name: "Embalmer",
    maxHp: 26,
    speed: 4,
    tier: 2,
    biome: "EGYPTIAN",
    role: "SUPPORT",
    abilities: [
      {
        name: "Natron",
        weight: 2,
        effects: [
          { type: "DAMAGE", value: 8 },
          { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
        ],
      },
      {
        name: "Tight Wrappings",
        weight: 1,
        effects: [{ type: "BLOCK", value: 9 }],
      },
      { name: "Embalming", weight: 2, effects: [{ type: "DAMAGE", value: 6 }] },
    ],
  },
  {
    ...own,
    id: "iron_matryoshka",
    name: "Iron Matryoshka",
    maxHp: 28,
    speed: 2,
    tier: 3,
    biome: "RUSSIAN",
    role: "TANK",
    abilities: [
      {
        name: "Iron-Shod Blow",
        weight: 2,
        effects: [{ type: "DAMAGE", value: 10 }],
      },
      {
        name: "Lacquered Shell",
        weight: 1,
        effects: [{ type: "BLOCK", value: 9 }],
      },
    ],
  },
  {
    ...own,
    id: "small_matryoshka",
    name: "Small Matryoshka",
    maxHp: 11,
    speed: 3,
    tier: 1,
    biome: "RUSSIAN",
    role: "ASSAULT",
    isScriptedOnly: true,
    abilities: [
      {
        name: "Lacquered Knock",
        weight: 1,
        effects: [{ type: "DAMAGE", value: 5 }],
      },
    ],
  },
  {
    ...own,
    id: "changeling",
    name: "Changeling",
    maxHp: 24,
    speed: 6,
    tier: 2,
    biome: "CELTIC",
    role: "HYBRID",
    abilities: [
      {
        name: "Borrowed Blow",
        weight: 1,
        effects: [{ type: "DAMAGE", value: 11 }],
      },
      {
        name: "Borrowed Guard",
        weight: 1,
        effects: [
          { type: "DAMAGE", value: 5 },
          { type: "BLOCK", value: 8 },
        ],
      },
      {
        name: "Borrowed Oath",
        weight: 1,
        effects: [
          { type: "DAMAGE", value: 5 },
          { type: "GAIN_STRENGTH", value: 1 },
        ],
      },
    ],
  },
  {
    ...own,
    id: "bookbinder",
    name: "Bookbinder",
    maxHp: 30,
    speed: 3,
    tier: 2,
    biome: "LIBRARY",
    role: "TANK",
    abilities: [
      {
        name: "Binding Press",
        weight: 1,
        effects: [{ type: "DAMAGE", value: 11 }],
      },
      {
        name: "Stitching",
        weight: 1,
        effects: [
          { type: "DAMAGE", value: 6 },
          { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
        ],
      },
    ],
  },
];
const IDS = new Set(lateEnemyDefinitions.map((e) => e.id));
export const isLateEnemy = (id: string) => IDS.has(id);
