import { CHANGELING_INTENTS } from "../data/late-enemies";
import type { CombatState } from "../schemas/combat-state";
import type { EnemyIntentExtraEffect } from "./enemy-intent-preview";
import type { EnemyAbility, EnemyState } from "../schemas/entities";
import { getBuffStacks, removeBuff } from "./buffs";

export const EMBALMING_MAX_BLOCK = 12;
export const BINDER_BLOCK_PER_INK = 3;
export const BINDER_MAX_BLOCK = 9;
const alive = (e: EnemyState) => e.currentHp > 0;

/** The most poisoned of the others, and the Block its Poison turns into. */
function getEmbalmedEnemy(
  state: CombatState,
  enemy: EnemyState,
  ability: EnemyAbility
): { patient: EnemyState; block: number } | null {
  if (enemy.definitionId !== "embalmer" || ability.name !== "Embalming")
    return null;
  const poison = (e: EnemyState) => getBuffStacks(e.buffs, "POISON");
  const patient = state.enemies
    .filter((e) => alive(e) && e.instanceId !== enemy.instanceId)
    .sort((a, b) => poison(b) - poison(a))[0];
  if (!patient || poison(patient) === 0) return null;
  return { patient, block: Math.min(EMBALMING_MAX_BLOCK, poison(patient)) };
}

export function getEmbalmingIntentExtras(
  state: CombatState,
  enemy: EnemyState,
  ability: EnemyAbility
): EnemyIntentExtraEffect[] {
  const embalmed = getEmbalmedEnemy(state, enemy, ability);
  if (!embalmed) return [];
  return [
    {
      source: "ability",
      type: "EMBALM_ENEMY",
      enemyId: embalmed.patient.definitionId,
      value: embalmed.block,
    },
  ];
}

/** The Embalmer turns the Poison of another enemy into Block. */
export function applyEmbalming(
  state: CombatState,
  enemy: EnemyState,
  ability: EnemyAbility
): CombatState {
  const embalmed = getEmbalmedEnemy(state, enemy, ability);
  if (!embalmed) return state;
  const { patient, block } = embalmed;
  return {
    ...state,
    enemies: state.enemies.map((e) =>
      e.instanceId === patient.instanceId
        ? {
            ...e,
            buffs: removeBuff(e.buffs, "POISON"),
            block: e.block + block,
          }
        : e
    ),
  };
}

/** The Bookbinder hardens with the Ink the hero spends, up to a cap per turn. */
export function registerBinderInkSpent(
  state: CombatState,
  amount: number
): CombatState {
  if (
    amount <= 0 ||
    !state.enemies.some((e) => e.definitionId === "bookbinder" && alive(e))
  )
    return state;
  return {
    ...state,
    enemies: state.enemies.map((e) => {
      if (e.definitionId !== "bookbinder" || !alive(e)) return e;
      const flags = e.mechanicFlags ?? {};
      const used =
        flags.boundTurn === state.turnNumber ? (flags.bound ?? 0) : 0;
      const gain = Math.min(
        BINDER_MAX_BLOCK - used,
        amount * BINDER_BLOCK_PER_INK
      );
      return gain <= 0
        ? e
        : {
            ...e,
            block: e.block + gain,
            mechanicFlags: {
              ...flags,
              boundTurn: state.turnNumber,
              bound: used + gain,
            },
          };
    }),
  };
}

const FIRST_DOLL = "a";
const getSmallDollHp = (maxHp: number) => Math.ceil(maxHp / 3);

/**
 * Who a fallen enemy counts for. A broken Matryoshka leaves the fight: the
 * first doll it freed stands for it in the Bestiary.
 */
export function getDefeatedEnemyId(
  enemy: Pick<EnemyState, "definitionId" | "instanceId">
): string {
  return enemy.definitionId === "small_matryoshka" &&
    enemy.instanceId.endsWith(`-${FIRST_DOLL}`)
    ? "iron_matryoshka"
    : enemy.definitionId;
}

/** A broken Matryoshka frees two small ones, one when the line is full. */
function splitMatryoshkas(state: CombatState): CombatState {
  if (
    !state.enemies.some(
      (e) => e.definitionId === "iron_matryoshka" && !alive(e)
    )
  )
    return state;
  const enemies: EnemyState[] = [];
  let room = 4 - state.enemies.length;
  for (const e of state.enemies) {
    if (e.definitionId !== "iron_matryoshka" || alive(e)) {
      enemies.push(e);
      continue;
    }
    const maxHp = getSmallDollHp(e.maxHp);
    const small = (suffix: string): EnemyState => ({
      instanceId: `${e.instanceId}-${suffix}`,
      definitionId: "small_matryoshka",
      name: "Small Matryoshka",
      currentHp: maxHp,
      maxHp,
      block: 0,
      mechanicFlags: {},
      speed: 3,
      buffs: [],
      intentIndex: 0,
    });
    enemies.push(small(FIRST_DOLL));
    if (room > 0) {
      enemies.push(small("b"));
      room--;
    }
  }
  return { ...state, enemies };
}

/** The Changeling always announces the kind of the last card played. */
function followLastCard(state: CombatState): CombatState {
  const type = state.lastPlayedCardType;
  if (
    !type ||
    !state.enemies.some((e) => e.definitionId === "changeling" && alive(e))
  )
    return state;
  const intentIndex = CHANGELING_INTENTS[type];
  return {
    ...state,
    enemies: state.enemies.map((e) =>
      e.definitionId === "changeling" && e.intentIndex !== intentIndex
        ? { ...e, intentIndex }
        : e
    ),
  };
}

export type LateRuleId =
  | "embalmer"
  | "iron_matryoshka"
  | "changeling"
  | "bookbinder";

/** The rule written on a new enemy, with the numbers it uses. */
export function getLateRule(
  enemy: EnemyState
): { id: LateRuleId; value: number; max: number } | null {
  if (!alive(enemy)) return null;
  switch (enemy.definitionId) {
    case "embalmer":
      return { id: "embalmer", value: EMBALMING_MAX_BLOCK, max: 0 };
    case "iron_matryoshka":
      return {
        id: "iron_matryoshka",
        value: getSmallDollHp(enemy.maxHp),
        max: 0,
      };
    case "changeling":
      return { id: "changeling", value: 0, max: 0 };
    case "bookbinder":
      return {
        id: "bookbinder",
        value: BINDER_BLOCK_PER_INK,
        max: BINDER_MAX_BLOCK,
      };
    default:
      return null;
  }
}

export const synchronizeLateEnemies = (state: CombatState) =>
  followLastCard(splitMatryoshkas(state));
