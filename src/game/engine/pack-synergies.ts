import type { CombatState } from "../schemas/combat-state";
import type {
  EnemyAbility,
  EnemyDefinition,
  EnemyState,
} from "../schemas/entities";
import type { BiomeType } from "../schemas/enums";
import { applyBuff, getBuffStacks } from "./buffs";
import type { EnemyIntentExtraEffect } from "./enemy-intent-preview";
import { healEnemy, summonEnemyIfPossible } from "./boss-mechanics/shared";

/*
 * Enemies of the same realm that help each other. D1 introduces them by twos
 * and with smaller numbers, D2 brings the whole groups. One synergy per group,
 * always readable on the enemy that brings it.
 */

export const DUO_SYNERGY_LEVEL = 1;
export const PACK_SYNERGY_LEVEL = 2;

/** The group of each realm: it is offered whole when the room can afford it. */
export const PACKS: Partial<Record<BiomeType, readonly string[]>> = {
  LIBRARY: ["paper_golem", "quill_sprite", "quill_sprite"],
  VIKING: ["rune_shaman", "rune_berserker", "einherjar"],
  GREEK: ["gorgon", "cyclops"],
  EGYPTIAN: ["tomb_priest", "ushabti_servant", "ushabti_servant"],
  LOVECRAFTIAN: ["cultist_scribe", "void_tendril"],
  AZTEC: ["obsidian_priest", "flayed_cultist", "flayed_cultist"],
  CELTIC: ["druid_apprentice", "amber_hound", "amber_hound"],
  RUSSIAN: ["winter_wolf", "winter_wolf", "winter_wolf"],
  AFRICAN: ["serpent_oracle", "hyena_pack", "hyena_pack"],
};
/** The same leaders with a single companion. */
export const DUOS: typeof PACKS = {
  LIBRARY: ["paper_golem", "quill_sprite"],
  VIKING: ["rune_shaman", "rune_berserker"],
  GREEK: ["gorgon", "cyclops"],
  EGYPTIAN: ["tomb_priest", "ushabti_servant"],
  LOVECRAFTIAN: ["cultist_scribe", "void_tendril"],
  AZTEC: ["obsidian_priest", "flayed_cultist"],
  CELTIC: ["druid_apprentice", "amber_hound"],
  RUSSIAN: ["winter_wolf", "winter_wolf"],
  AFRICAN: ["serpent_oracle", "hyena_pack"],
};
export const PACK_CHANCE = 0.4;

/** The group a room of this realm can offer whole at this difficulty. */
export function getPack(
  biome: BiomeType,
  difficultyLevel: number
): readonly string[] {
  if (difficultyLevel < DUO_SYNERGY_LEVEL) return [];
  const packs = difficultyLevel < PACK_SYNERGY_LEVEL ? DUOS : PACKS;
  return packs[biome] ?? [];
}

/** The number each rule uses, and whose label shows it. */
const PACK_VALUES = {
  paper_golem: 9,
  rune_shaman: 2,
  druid_apprentice: 2,
  cyclops: 4,
  hyena_pack: 2,
  winter_wolf: 2,
  tomb_priest: 1,
  obsidian_priest: 2,
  /** Actions before its ritual ends. */
  cultist_scribe: 3,
} as const;
export type PackLeaderId = keyof typeof PACK_VALUES;

const DUO_VALUES: Record<PackLeaderId, number> = {
  ...PACK_VALUES,
  paper_golem: 5,
  rune_shaman: 1,
  druid_apprentice: 1,
  cyclops: 2,
  hyena_pack: 1,
  obsidian_priest: 1,
  cultist_scribe: 4,
};

type WithLevel = Pick<CombatState, "difficultyLevel">;
const isActive = (state: WithLevel) =>
  (state.difficultyLevel ?? 0) >= DUO_SYNERGY_LEVEL;
const valueOf = (state: WithLevel, id: PackLeaderId): number =>
  ((state.difficultyLevel ?? 0) < PACK_SYNERGY_LEVEL
    ? DUO_VALUES
    : PACK_VALUES)[id];
const alive = (enemy: EnemyState) => enemy.currentHp > 0;
const others = (state: CombatState, self: EnemyState) =>
  state.enemies.filter((e) => alive(e) && e.instanceId !== self.instanceId);

/** Damage each blow of this enemy gains from its group. */
export function getPackHitBonus(state: CombatState, enemy: EnemyState): number {
  if (!isActive(state)) return 0;
  switch (enemy.definitionId) {
    case "winter_wolf":
      return (
        valueOf(state, "winter_wolf") *
        others(state, enemy).filter((e) => e.definitionId === "winter_wolf")
          .length
      );
    case "cyclops":
      return getBuffStacks(state.player.buffs, "VULNERABLE") > 0
        ? valueOf(state, "cyclops")
        : 0;
    case "hyena_pack":
      return getBuffStacks(state.player.buffs, "POISON") > 0
        ? valueOf(state, "hyena_pack")
        : 0;
    default:
      return 0;
  }
}

const mapOthers = (
  state: CombatState,
  self: EnemyState,
  change: (enemy: EnemyState) => EnemyState
): CombatState => ({
  ...state,
  enemies: state.enemies.map((e) =>
    alive(e) && e.instanceId !== self.instanceId ? change(e) : e
  ),
});

/** Who the rule needs besides the enemy itself; none: it stands alone. */
const PARTNERS: Partial<Record<PackLeaderId, string>> = {
  winter_wolf: "winter_wolf",
  tomb_priest: "ushabti_servant",
  obsidian_priest: "flayed_cultist",
};
const NEEDS_NOBODY: readonly string[] = [
  "cyclops",
  "hyena_pack",
  "cultist_scribe",
];

/** The group rule of an enemy, while it can still apply. */
export function getPackRule(
  state: CombatState,
  enemy: EnemyState
): { id: PackLeaderId; value: number } | null {
  if (!isActive(state) || !alive(enemy)) return null;
  if (!Object.hasOwn(PACK_VALUES, enemy.definitionId)) return null;
  const id = enemy.definitionId as PackLeaderId;
  const value = valueOf(state, id);
  const partner = PARTNERS[id];
  const group = others(state, enemy);
  if (id === "tomb_priest") {
    const canRise = state.enemies.some(
      (e) => e.definitionId === partner && !e.mechanicFlags?.risen
    );
    return canRise ? { id, value } : null;
  }
  if (id === "cultist_scribe") {
    const left = value - (enemy.mechanicFlags?.ritual ?? 0);
    return left > 0 ? { id, value: left } : null;
  }
  const helps =
    NEEDS_NOBODY.includes(id) ||
    group.some((e) => !partner || e.definitionId === partner);
  if (!helps) return null;
  const bonus = getPackHitBonus(state, enemy);
  return { id, value: id === "winter_wolf" ? bonus : value };
}

/** Badly hurt, the Obsidian Priest gives up a Cultist for its HP. */
function getSacrificedEnemy(
  state: CombatState,
  self: EnemyState,
  ability: EnemyAbility
): EnemyState | undefined {
  if (
    self.definitionId !== "obsidian_priest" ||
    ability.name !== "Sun Guard" ||
    self.currentHp > self.maxHp / 2
  )
    return undefined;
  return others(state, self).find((e) => e.definitionId === "flayed_cultist");
}

/** What an announced ability also does for the group, for the intent. */
export function getPackIntentExtras(
  state: CombatState,
  enemy: EnemyState,
  ability: EnemyAbility
): EnemyIntentExtraEffect[] {
  if (!isActive(state)) return [];
  const source = "ability" as const;
  if (
    enemy.definitionId === "cultist_scribe" &&
    (enemy.mechanicFlags?.ritual ?? 0) ===
      valueOf(state, "cultist_scribe") - 1 &&
    state.enemies.length < 4
  )
    return [{ source, type: "SUMMON_ENEMY", enemyId: "deep_one" }];
  if (others(state, enemy).length === 0) return [];
  const victim = getSacrificedEnemy(state, enemy, ability);
  if (victim)
    return [
      {
        source,
        type: "SACRIFICE_ENEMY",
        enemyId: victim.definitionId,
        heal: Math.min(victim.currentHp, enemy.maxHp - enemy.currentHp),
        value: valueOf(state, "obsidian_priest"),
      },
    ];
  const given = { source, othersOnly: true } as const;
  switch (`${enemy.definitionId}:${ability.name}`) {
    case "paper_golem:Paper Shield":
      return [
        {
          ...given,
          type: "GAIN_BLOCK_ALL_ENEMIES",
          value: valueOf(state, "paper_golem"),
        },
      ];
    case "rune_shaman:Ice Chant":
      return [
        {
          ...given,
          type: "GAIN_STRENGTH_ALL_ENEMIES",
          value: valueOf(state, "rune_shaman"),
        },
      ];
    case "druid_apprentice:Bramble Ward":
      return [
        {
          ...given,
          type: "GAIN_THORNS_ALL_ENEMIES",
          value: valueOf(state, "druid_apprentice"),
        },
      ];
    default:
      return [];
  }
}

/** What the ability just played also does for the rest of the group. */
export function applyPackSynergy(
  state: CombatState,
  enemy: EnemyState,
  ability: EnemyAbility,
  enemyDefs?: Map<string, EnemyDefinition>
): CombatState {
  if (!isActive(state)) return state;
  const self = state.enemies.find((e) => e.instanceId === enemy.instanceId);
  if (!self || !alive(self)) return state;
  switch (`${enemy.definitionId}:${ability.name}`) {
    case "paper_golem:Paper Shield":
      return mapOthers(state, self, (e) => ({
        ...e,
        block: e.block + valueOf(state, "paper_golem"),
      }));
    case "rune_shaman:Ice Chant":
      return mapOthers(state, self, (e) => ({
        ...e,
        buffs: applyBuff(e.buffs, "STRENGTH", valueOf(state, "rune_shaman")),
      }));
    case "druid_apprentice:Bramble Ward":
      return mapOthers(state, self, (e) => ({
        ...e,
        buffs: applyBuff(e.buffs, "THORNS", valueOf(state, "druid_apprentice")),
      }));
    case "obsidian_priest:Sun Guard": {
      const victim = getSacrificedEnemy(state, self, ability);
      if (!victim) return state;
      return healEnemy(
        {
          ...state,
          enemies: state.enemies.map((e) =>
            e.instanceId === victim.instanceId
              ? { ...e, currentHp: 0, block: 0 }
              : e.instanceId === self.instanceId
                ? {
                    ...e,
                    buffs: applyBuff(
                      e.buffs,
                      "STRENGTH",
                      valueOf(state, "obsidian_priest")
                    ),
                  }
                : e
          ),
        },
        self.instanceId,
        victim.currentHp
      );
    }
  }
  if (enemy.definitionId !== "cultist_scribe") return state;
  const step = (self.mechanicFlags?.ritual ?? 0) + 1;
  const turns = valueOf(state, "cultist_scribe");
  if (step > turns) return state;
  const counted = {
    ...state,
    enemies: state.enemies.map((e) =>
      e.instanceId === self.instanceId
        ? { ...e, mechanicFlags: { ...e.mechanicFlags, ritual: step } }
        : e
    ),
  };
  return step === turns
    ? summonEnemyIfPossible(counted, "deep_one", enemyDefs)
    : counted;
}

/** While the Tomb Priest lives, each fallen Ushabti rises once. */
export function raiseServants(state: CombatState): CombatState {
  if (
    !isActive(state) ||
    !state.enemies.some((e) => alive(e) && e.definitionId === "tomb_priest")
  )
    return state;
  return {
    ...state,
    enemies: state.enemies.map((e) =>
      e.definitionId === "ushabti_servant" &&
      !alive(e) &&
      !e.mechanicFlags?.risen
        ? {
            ...e,
            currentHp: Math.ceil(e.maxHp / 2),
            block: 0,
            buffs: [],
            mechanicFlags: { ...e.mechanicFlags, risen: 1 },
          }
        : e
    ),
  };
}
