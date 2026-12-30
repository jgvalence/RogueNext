import { CHANGELING_INTENTS } from "../data/late-enemies";
import type { CombatState } from "../schemas/combat-state";
import type { EnemyIntentExtraEffect } from "./enemy-intent-preview";
import type { EnemyAbility, EnemyState } from "../schemas/entities";
import { applyBuff, getBuffStacks, removeBuff } from "./buffs";
import { collectCombatFeedback } from "./combat-feedback";
import { registerVanishedEnemy } from "./creature-effects";

export const EMBALMING_MAX_BLOCK = 12;
export const BINDER_BLOCK_PER_INK = 3;
export const BINDER_MAX_BLOCK = 9;
export const FEAST_STRENGTH = 2;
export const WEAVER_FREE_CARDS = 2;
export const WEAVER_BLOCK_PER_CARD = 3;
export const WEAVER_MAX_BLOCK = 9;
export const WHISPER_BONUS_PER_CARD = 2;
export const WHISPER_MAX_BONUS = 6;
export const SUN_STRENGTH = 2;
export const KISHI_BONUS = 5;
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
  return collectCombatFeedback(state, {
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
  });
}

/** Arachne's Daughter weaves Block from the third card of a turn on. */
export function registerWeaverCardPlayed(state: CombatState): CombatState {
  if (
    state.phase !== "PLAYER_TURN" ||
    !state.enemies.some(
      (e) => e.definitionId === "arachne_daughter" && alive(e)
    )
  )
    return state;
  return collectCombatFeedback(state, {
    ...state,
    enemies: state.enemies.map((e) => {
      if (e.definitionId !== "arachne_daughter" || !alive(e)) return e;
      const flags = e.mechanicFlags ?? {};
      const cards =
        (flags.webTurn === state.turnNumber ? (flags.webCards ?? 0) : 0) + 1;
      const woven = (cards - WEAVER_FREE_CARDS) * WEAVER_BLOCK_PER_CARD;
      return {
        ...e,
        block:
          woven > 0 && woven <= WEAVER_MAX_BLOCK
            ? e.block + WEAVER_BLOCK_PER_CARD
            : e.block,
        mechanicFlags: {
          ...flags,
          webTurn: state.turnNumber,
          webCards: cards,
        },
      };
    }),
  });
}

/** The Whisperer counts the cards still in hand when the turn ends. */
export function registerUnspokenCards(state: CombatState): CombatState {
  if (!state.enemies.some((e) => e.definitionId === "abyssal_whisperer"))
    return state;
  return {
    ...state,
    enemies: state.enemies.map((e) =>
      e.definitionId === "abyssal_whisperer"
        ? {
            ...e,
            mechanicFlags: { ...e.mechanicFlags, unspoken: state.hand.length },
          }
        : e
    ),
  };
}

/** Damage each blow gains from the rule of the enemy that strikes. */
export function getLateHitBonus(state: CombatState, enemy: EnemyState): number {
  switch (enemy.definitionId) {
    case "abyssal_whisperer": {
      const cards =
        state.phase === "PLAYER_TURN"
          ? state.hand.length
          : (enemy.mechanicFlags?.unspoken ?? 0);
      return Math.min(WHISPER_MAX_BONUS, cards * WHISPER_BONUS_PER_CARD);
    }
    case "kishi":
      return state.player.block > 0 ? 0 : KISHI_BONUS;
    default:
      return 0;
  }
}

const getSunThreshold = (enemy: EnemyState) => Math.ceil(enemy.maxHp / 5);
/** HP still to take from the Sun Bearer before its turn to stop its rise. */
const getSunHpLeft = (enemy: EnemyState) =>
  Math.max(
    0,
    getSunThreshold(enemy) -
      ((enemy.mechanicFlags?.sunHp ?? enemy.maxHp) - enemy.currentHp)
  );

/** The Sun Bearer grows on each of its turns, unless it was hurt enough. */
export function applySunRise(
  state: CombatState,
  enemy: EnemyState
): CombatState {
  if (enemy.definitionId !== "sun_bearer") return state;
  return {
    ...state,
    enemies: state.enemies.map((e) =>
      e.instanceId === enemy.instanceId && alive(e)
        ? {
            ...e,
            buffs:
              getSunHpLeft(e) > 0
                ? applyBuff(e.buffs, "STRENGTH", SUN_STRENGTH)
                : e.buffs,
            mechanicFlags: { ...e.mechanicFlags, sunHp: e.currentHp },
          }
        : e
    ),
  };
}

export const getSunRiseIntentExtras = (
  enemy: EnemyState
): EnemyIntentExtraEffect[] =>
  enemy.definitionId === "sun_bearer" && getSunHpLeft(enemy) > 0
    ? [{ source: "ability", type: "GAIN_STRENGTH_SELF", value: SUN_STRENGTH }]
    : [];

const getFeastHeal = (enemy: EnemyState) => Math.ceil(enemy.maxHp / 4);

/** The Valravn feeds on each other enemy that falls. */
function feedValravns(state: CombatState): CombatState {
  const fallen = state.enemies.filter((e) => !alive(e)).length;
  if (
    !state.enemies.some(
      (e) =>
        e.definitionId === "valravn" &&
        alive(e) &&
        (e.mechanicFlags?.fallen ?? 0) !== fallen
    )
  )
    return state;
  return collectCombatFeedback(state, {
    ...state,
    enemies: state.enemies.map((e) => {
      if (e.definitionId !== "valravn" || !alive(e)) return e;
      const meals = Math.max(0, fallen - (e.mechanicFlags?.fallen ?? 0));
      return {
        ...e,
        currentHp: Math.min(e.maxHp, e.currentHp + meals * getFeastHeal(e)),
        buffs:
          meals > 0
            ? applyBuff(e.buffs, "STRENGTH", meals * FEAST_STRENGTH)
            : e.buffs,
        mechanicFlags: { ...e.mechanicFlags, fallen },
      };
    }),
  });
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
  let next = state;
  for (const e of state.enemies) {
    if (e.definitionId !== "iron_matryoshka" || alive(e)) {
      enemies.push(e);
      continue;
    }
    next = registerVanishedEnemy(next);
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
  return { ...next, enemies };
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
  | "bookbinder"
  | "valravn"
  | "arachne_daughter"
  | "abyssal_whisperer"
  | "sun_bearer"
  | "kishi";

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
    case "valravn":
      return {
        id: "valravn",
        value: getFeastHeal(enemy),
        max: FEAST_STRENGTH,
      };
    case "arachne_daughter":
      return {
        id: "arachne_daughter",
        value: WEAVER_BLOCK_PER_CARD,
        max: WEAVER_MAX_BLOCK,
      };
    case "abyssal_whisperer":
      return {
        id: "abyssal_whisperer",
        value: WHISPER_BONUS_PER_CARD,
        max: WHISPER_MAX_BONUS,
      };
    case "sun_bearer":
      return {
        id: "sun_bearer",
        value: getSunThreshold(enemy),
        max: getSunHpLeft(enemy),
      };
    case "kishi":
      return { id: "kishi", value: KISHI_BONUS, max: 0 };
    default:
      return null;
  }
}

export const synchronizeLateEnemies = (state: CombatState) =>
  followLastCard(feedValravns(splitMatryoshkas(state)));
