import { GAME_CONSTANTS } from "../constants";
import type { RoomNode, RunState } from "../schemas/run-state";
import { isFirstRunGuidedRoom } from "./first-run-script";
import { createRNG } from "./rng";
import { getRunConditionMapRules } from "./run-conditions";

/** Floors 1, 2 and 3. The next ones (infinite mode) keep the last value. */
type ByFloor = readonly [number, number, number];
export type EnemyKind = "normal" | "elite" | "boss";
type ByKind<T> = Readonly<Record<EnemyKind, T>>;

/** Multiplies the HP and the damage of one kind of fight, floor by floor. */
interface FightTuning {
  hp: ByFloor;
  damage: ByFloor;
}

/** Numbers that depend on how long a floor is. */
export interface FloorFormat {
  rooms: number;
  /** Enemy HP and damage gained on each floor after the first. */
  enemyHpPerFloor: number;
  enemyDamagePerFloor: number;
  /** Share of the HP set by the difficulty, for each kind of enemy. */
  hpShare: ByKind<ByFloor>;
  /**
   * Whatever the difficulty, an enemy keeps this share of its own HP. D0 lowers
   * them so much that a fight could end before the enemy did anything.
   */
  minimumHp: ByKind<ByFloor>;
  /** Share of the damage, for a fight named after its strongest enemy. */
  damageShare: ByKind<ByFloor>;
  /**
   * What one difficulty changes on top of the shares above. On D0, D1 and D2,
   * most ordinary fights of the first floor ended on turn 1. On D1 and D2,
   * elites, guardians and bosses hurt less and less from floor to floor. On D0,
   * they were no threat at all: most of its extra strength goes to them. On D0
   * and D1, a single Defend stopped the first enemies, with energy left to
   * attack: they hit harder, within what the next difficulty does. On D3, the
   * larger groups of the first floor had no more HP in all than those of D2,
   * then D4 was a big step. From D1 on, the bosses of the first two floors were
   * hardly a threat: they got stronger and, from D3 on, the ordinary fights of
   * the last floor got softer in exchange. The two guided rooms of the first
   * run are left alone.
   */
  tuningByDifficulty: Readonly<
    Record<number, Partial<Record<EnemyKind, FightTuning>>>
  >;
  /** Permanent resources paid by a boss, from D0 to D5. */
  resourcesPerBoss: readonly number[];
  /** The antechamber's guardian can be tougher, and only then holds a relic. */
  hasToughGuardians: boolean;
  /** Relics follow the pace of the rooms: a visit sells one at most. */
  oneRelicPerMerchantVisit: boolean;
  /**
   * Share of the missing HP given back on the way to the next floor, from D0 to
   * D5. A floor opens with fights: entered half dead, it was lost before the
   * first stop. From D4 on, looking after one's HP is part of the challenge.
   */
  healBetweenFloors: readonly number[];
}

export const SHORT_FLOOR: FloorFormat = {
  rooms: GAME_CONSTANTS.ROOMS_PER_FLOOR,
  enemyHpPerFloor: 0.09,
  enemyDamagePerFloor: 0.108,
  hpShare: {
    normal: [1, 1, 1],
    elite: [1, 1, 1],
    boss: [0.75, 0.95, 1],
  },
  minimumHp: {
    normal: [1, 1, 1],
    elite: [0.7, 0.85, 1.05],
    boss: [0, 0.82, 1.05],
  },
  damageShare: {
    normal: [0.95, 0.95, 1],
    elite: [1, 0.95, 0.95],
    boss: [0.85, 0.8, 0.8],
  },
  tuningByDifficulty: {
    0: {
      normal: { hp: [1.6, 1.1, 1], damage: [2.05, 1.5, 1.15] },
      elite: { hp: [1.2, 1.2, 1.2], damage: [1.45, 1.35, 1.3] },
      boss: { hp: [1.25, 1.25, 1.25], damage: [1.4, 1.4, 1.35] },
    },
    1: {
      normal: { hp: [1.5, 1, 1], damage: [1.3, 1.1, 1] },
      elite: { hp: [1, 1, 1], damage: [0.9, 1.1, 1.15] },
      boss: { hp: [1.05, 1.1, 1], damage: [0.98, 1.15, 1] },
    },
    2: {
      normal: { hp: [1.25, 1, 1], damage: [1.1, 1.06, 1.06] },
      elite: { hp: [1, 1.05, 1.08], damage: [1.05, 1.1, 1.12] },
      boss: { hp: [1.19, 1.12, 1.05], damage: [1.32, 1.22, 1.08] },
    },
    3: {
      normal: { hp: [1.25, 1.05, 1.06], damage: [1.05, 1.05, 0.95] },
      elite: { hp: [1.07, 1.06, 1.08], damage: [1.04, 1.07, 1.08] },
      boss: { hp: [1.17, 1.17, 1.14], damage: [1.26, 1.21, 1.13] },
    },
    4: {
      normal: { hp: [1.17, 1.03, 1.03], damage: [1.02, 1.04, 0.94] },
      elite: { hp: [1.03, 1.03, 1.03], damage: [1.02, 1.04, 1.05] },
      boss: { hp: [1.12, 1.13, 1.03], damage: [1.22, 1.2, 1.04] },
    },
    5: {
      normal: { hp: [1.07, 1, 1], damage: [1.01, 1.03, 0.93] },
      elite: { hp: [1, 1, 1], damage: [1.01, 1.03, 1.04] },
      boss: { hp: [1.1, 1.1, 1], damage: [1.19, 1.18, 1] },
    },
  },
  resourcesPerBoss: [2, 3, 4, 5, 6, 7],
  hasToughGuardians: true,
  oneRelicPerMerchantVisit: true,
  healBetweenFloors: [0.3, 0.3, 0.3, 0.3, 0, 0],
};

/** Runs started before the 8-room floors keep these rules until they end. */
export const LONG_FLOOR: FloorFormat = {
  rooms: 16,
  enemyHpPerFloor: 0.15,
  enemyDamagePerFloor: 0.18,
  hpShare: { normal: [1, 1, 1], elite: [1, 1, 1], boss: [1, 1, 1] },
  minimumHp: { normal: [0, 0, 0], elite: [0, 0, 0], boss: [0, 0, 0] },
  damageShare: { normal: [1, 1, 1], elite: [1, 1, 1], boss: [1, 1, 1] },
  tuningByDifficulty: {},
  resourcesPerBoss: [4, 6, 8, 9, 11, 13],
  hasToughGuardians: false,
  oneRelicPerMerchantVisit: false,
  healBetweenFloors: [0, 0, 0, 0, 0, 0],
};

/** The length of the saved map is what tells the two formats apart. */
export function getFloorFormat(map: readonly RoomNode[][]): FloorFormat {
  return map.length > SHORT_FLOOR.rooms ? LONG_FLOOR : SHORT_FLOOR;
}

/** What an enemy, or a whole fight for the damage, gets on this floor. */
export interface FloorStrength {
  hpShare: number;
  minimumHp: number;
  damageShare: number;
}

export const BASE_STRENGTH: FloorStrength = {
  hpShare: 1,
  minimumHp: 0,
  damageShare: 1,
};

/**
 * Boss Rush puts a boss in every room. At full strength, the first one fell on
 * a starting deck: 1 run won out of 240. Those met on the way are weaker, and
 * the last one of each floor keeps all its strength. The mode stays clearly
 * harder than an ordinary run: it doubles the rewards.
 */
const PASSING_BOSS_HP: ByFloor = [0.55, 0.6, 0.65];
const PASSING_BOSS_DAMAGE: ByFloor = [0.7, 0.8, 0.9];

function isPassingBoss(
  runState: Pick<RunState, "currentRoom" | "map" | "selectedRunConditionId">,
  kind: EnemyKind
): boolean {
  return (
    kind === "boss" &&
    runState.currentRoom < runState.map.length - 1 &&
    Boolean(
      getRunConditionMapRules(runState.selectedRunConditionId).bossOnlyCombats
    )
  );
}

/** The two rooms that teach the game to a new player keep their base values. */
export function getFloorStrength(
  runState: Pick<
    RunState,
    | "floor"
    | "currentRoom"
    | "map"
    | "firstRunScript"
    | "selectedDifficultyLevel"
    | "selectedRunConditionId"
  >,
  kind: EnemyKind
): FloorStrength {
  if (isFirstRunGuidedRoom(runState)) return BASE_STRENGTH;
  const { hpShare, minimumHp, damageShare, tuningByDifficulty } =
    getFloorFormat(runState.map);
  const at = (values: ByFloor) =>
    values[Math.min(runState.floor, 3) - 1] ?? values[0];
  const tuning =
    tuningByDifficulty[runState.selectedDifficultyLevel ?? 0]?.[kind];
  const isPassing = isPassingBoss(runState, kind);
  const hp =
    (tuning ? at(tuning.hp) : 1) * (isPassing ? at(PASSING_BOSS_HP) : 1);
  const damage =
    (tuning ? at(tuning.damage) : 1) *
    (isPassing ? at(PASSING_BOSS_DAMAGE) : 1);
  return {
    hpShare: at(hpShare[kind]) * hp,
    minimumHp: at(minimumHp[kind]) * hp,
    damageShare: at(damageShare[kind]) * damage,
  };
}

export const TOUGH_GUARDIAN_HP_MULTIPLIER = 1.4;
export const TOUGH_GUARDIAN_DAMAGE_MULTIPLIER = 1.3;

type GuardianRoomState = Pick<
  RunState,
  "seed" | "floor" | "currentRoom" | "map"
>;

function isGuardianRoom(runState: GuardianRoomState): boolean {
  return runState.map[runState.currentRoom]?.[0]?.type === "PRE_BOSS";
}

/**
 * One antechamber guardian out of two is much tougher. The screen announces the
 * odds, never the answer; the seed fixes it, so leaving changes nothing.
 */
export function isToughGuardian(runState: GuardianRoomState): boolean {
  return (
    getFloorFormat(runState.map).hasToughGuardians &&
    isGuardianRoom(runState) &&
    createRNG(`${runState.seed}-guardian-${runState.floor}`).next() < 0.5
  );
}

/**
 * The guardian of the last floor: gold and cards have little time left to serve,
 * so it also pays what a boss pays for the Library.
 */
export function isLastGuardian(runState: GuardianRoomState): boolean {
  return (
    getFloorFormat(runState.map).hasToughGuardians &&
    isGuardianRoom(runState) &&
    runState.floor === GAME_CONSTANTS.MAX_FLOORS
  );
}

/** Whether this guardian holds a relic. `undefined`: the usual elite rule. */
export function guardianHoldsRelic(
  runState: GuardianRoomState
): boolean | undefined {
  if (!getFloorFormat(runState.map).hasToughGuardians) return undefined;
  return isGuardianRoom(runState) ? isToughGuardian(runState) : undefined;
}
