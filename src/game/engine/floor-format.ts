import { GAME_CONSTANTS } from "../constants";
import type { RoomNode, RunState } from "../schemas/run-state";
import { isFirstRunGuidedRoom } from "./first-run-script";
import { createRNG } from "./rng";

/** Floors 1, 2 and 3. The next ones (infinite mode) keep the last value. */
type ByFloor = readonly [number, number, number];
export type EnemyKind = "normal" | "elite" | "boss";
type ByKind<T> = Readonly<Record<EnemyKind, T>>;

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
   * HP and damage of the ordinary fights of the first floor, from D0 to D5.
   * Most of them ended on turn 1 on the first difficulties. D3 and above need
   * nothing: their groups are larger. The guided first floor is left alone.
   */
  firstFloorFights: { hp: readonly number[]; damage: readonly number[] };
  /** Permanent resources paid by a boss, from D0 to D5. */
  resourcesPerBoss: readonly number[];
  /** The antechamber's guardian can be tougher, and only then holds a relic. */
  hasToughGuardians: boolean;
  /** Relics follow the pace of the rooms: a visit sells one at most. */
  oneRelicPerMerchantVisit: boolean;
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
  firstFloorFights: {
    hp: [1.6, 1.5, 1.25, 1, 1, 1],
    damage: [1.5, 1.2, 1.1, 1, 1, 1],
  },
  resourcesPerBoss: [2, 3, 4, 5, 6, 7],
  hasToughGuardians: true,
  oneRelicPerMerchantVisit: true,
};

/** Runs started before the 8-room floors keep these rules until they end. */
export const LONG_FLOOR: FloorFormat = {
  rooms: 16,
  enemyHpPerFloor: 0.15,
  enemyDamagePerFloor: 0.18,
  hpShare: { normal: [1, 1, 1], elite: [1, 1, 1], boss: [1, 1, 1] },
  minimumHp: { normal: [0, 0, 0], elite: [0, 0, 0], boss: [0, 0, 0] },
  damageShare: { normal: [1, 1, 1], elite: [1, 1, 1], boss: [1, 1, 1] },
  firstFloorFights: { hp: [1, 1, 1, 1, 1, 1], damage: [1, 1, 1, 1, 1, 1] },
  resourcesPerBoss: [4, 6, 8, 9, 11, 13],
  hasToughGuardians: false,
  oneRelicPerMerchantVisit: false,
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

/** The two rooms that teach the game to a new player keep their base values. */
export function getFloorStrength(
  runState: Pick<
    RunState,
    | "floor"
    | "currentRoom"
    | "map"
    | "firstRunScript"
    | "selectedDifficultyLevel"
  >,
  kind: EnemyKind
): FloorStrength {
  if (isFirstRunGuidedRoom(runState)) return BASE_STRENGTH;
  const { hpShare, minimumHp, damageShare, firstFloorFights } = getFloorFormat(
    runState.map
  );
  const at = (values: ByKind<ByFloor>) =>
    values[kind][Math.min(runState.floor, 3) - 1] ?? values[kind][0];
  const isFirstFloorFight =
    kind === "normal" &&
    runState.floor === 1 &&
    !runState.firstRunScript?.enabled;
  const level = runState.selectedDifficultyLevel ?? 0;
  const hpBoost = isFirstFloorFight ? (firstFloorFights.hp[level] ?? 1) : 1;
  const damageBoost = isFirstFloorFight
    ? (firstFloorFights.damage[level] ?? 1)
    : 1;
  return {
    hpShare: at(hpShare) * hpBoost,
    minimumHp: at(minimumHp) * hpBoost,
    damageShare: at(damageShare) * damageBoost,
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

/** Whether this guardian holds a relic. `undefined`: the usual elite rule. */
export function guardianHoldsRelic(
  runState: GuardianRoomState
): boolean | undefined {
  if (!getFloorFormat(runState.map).hasToughGuardians) return undefined;
  return isGuardianRoom(runState) ? isToughGuardian(runState) : undefined;
}
