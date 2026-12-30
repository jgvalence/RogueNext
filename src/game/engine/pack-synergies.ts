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
 * Enemies of the same realm that help each other, from D2 on. One synergy per
 * group, always readable on the enemy that brings it.
 */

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
export const PACK_CHANCE = 0.4;

export const GOLEM_BLOCK = 9;
export const SHAMAN_STRENGTH = 2;
export const DRUID_THORNS = 2;
export const CYCLOPS_BONUS = 4;
export const HYENA_BONUS = 2;
export const WOLF_BONUS = 2;
export const RITUAL_TURNS = 3;
export const SACRIFICE_STRENGTH = 2;

const isActive = (state: Pick<CombatState, "difficultyLevel">) =>
  (state.difficultyLevel ?? 0) >= PACK_SYNERGY_LEVEL;
const alive = (enemy: EnemyState) => enemy.currentHp > 0;
const others = (state: CombatState, self: EnemyState) =>
  state.enemies.filter((e) => alive(e) && e.instanceId !== self.instanceId);

/** Damage each blow of this enemy gains from its group. */
export function getPackHitBonus(state: CombatState, enemy: EnemyState): number {
  if (!isActive(state)) return 0;
  switch (enemy.definitionId) {
    case "winter_wolf":
      return (
        WOLF_BONUS *
        others(state, enemy).filter((e) => e.definitionId === "winter_wolf")
          .length
      );
    case "cyclops":
      return getBuffStacks(state.player.buffs, "VULNERABLE") > 0
        ? CYCLOPS_BONUS
        : 0;
    case "hyena_pack":
      return getBuffStacks(state.player.buffs, "POISON") > 0 ? HYENA_BONUS : 0;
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

/** The enemies whose group rule is worth showing, with the number it uses. */
const PACK_VALUES = {
  paper_golem: GOLEM_BLOCK,
  rune_shaman: SHAMAN_STRENGTH,
  druid_apprentice: DRUID_THORNS,
  cyclops: CYCLOPS_BONUS,
  hyena_pack: HYENA_BONUS,
  winter_wolf: WOLF_BONUS,
  tomb_priest: 1,
  obsidian_priest: SACRIFICE_STRENGTH,
  cultist_scribe: RITUAL_TURNS,
} as const;
export type PackLeaderId = keyof typeof PACK_VALUES;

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
  const partner = PARTNERS[id];
  const group = others(state, enemy);
  if (id === "tomb_priest") {
    const canRise = state.enemies.some(
      (e) => e.definitionId === partner && !e.mechanicFlags?.risen
    );
    return canRise ? { id, value: PACK_VALUES[id] } : null;
  }
  if (id === "cultist_scribe") {
    const left = RITUAL_TURNS - (enemy.mechanicFlags?.ritual ?? 0);
    return left > 0 ? { id, value: left } : null;
  }
  const helps =
    NEEDS_NOBODY.includes(id) ||
    group.some((e) => !partner || e.definitionId === partner);
  if (!helps) return null;
  const bonus = getPackHitBonus(state, enemy);
  return { id, value: id === "winter_wolf" ? bonus : PACK_VALUES[id] };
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
    (enemy.mechanicFlags?.ritual ?? 0) === RITUAL_TURNS - 1 &&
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
        value: SACRIFICE_STRENGTH,
      },
    ];
  const given = { source, othersOnly: true } as const;
  switch (`${enemy.definitionId}:${ability.name}`) {
    case "paper_golem:Paper Shield":
      return [{ ...given, type: "GAIN_BLOCK_ALL_ENEMIES", value: GOLEM_BLOCK }];
    case "rune_shaman:Ice Chant":
      return [
        { ...given, type: "GAIN_STRENGTH_ALL_ENEMIES", value: SHAMAN_STRENGTH },
      ];
    case "druid_apprentice:Bramble Ward":
      return [
        { ...given, type: "GAIN_THORNS_ALL_ENEMIES", value: DRUID_THORNS },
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
        block: e.block + GOLEM_BLOCK,
      }));
    case "rune_shaman:Ice Chant":
      return mapOthers(state, self, (e) => ({
        ...e,
        buffs: applyBuff(e.buffs, "STRENGTH", SHAMAN_STRENGTH),
      }));
    case "druid_apprentice:Bramble Ward":
      return mapOthers(state, self, (e) => ({
        ...e,
        buffs: applyBuff(e.buffs, "THORNS", DRUID_THORNS),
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
                    buffs: applyBuff(e.buffs, "STRENGTH", SACRIFICE_STRENGTH),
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
  if (step > RITUAL_TURNS) return state;
  const counted = {
    ...state,
    enemies: state.enemies.map((e) =>
      e.instanceId === self.instanceId
        ? { ...e, mechanicFlags: { ...e.mechanicFlags, ritual: step } }
        : e
    ),
  };
  return step === RITUAL_TURNS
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
