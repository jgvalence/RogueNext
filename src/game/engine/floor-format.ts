import { GAME_CONSTANTS } from "../constants";
import type { RoomNode, RunState } from "../schemas/run-state";
import { createRNG } from "./rng";

/** Numbers that depend on how long a floor is. */
export interface FloorFormat {
  rooms: number;
  /** Enemy HP and damage gained on each floor after the first. */
  enemyHpPerFloor: number;
  enemyDamagePerFloor: number;
  /** Boss HP on the first floor, then on every later one. */
  firstBossHpMultiplier: number;
  bossHpMultiplier: number;
  bossDamageMultiplier: number;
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
  firstBossHpMultiplier: 0.75,
  bossHpMultiplier: 0.85,
  bossDamageMultiplier: 0.85,
  resourcesPerBoss: [2, 3, 4, 5, 6, 7],
  hasToughGuardians: true,
  oneRelicPerMerchantVisit: true,
};

/** Runs started before the 8-room floors keep these rules until they end. */
export const LONG_FLOOR: FloorFormat = {
  rooms: 16,
  enemyHpPerFloor: 0.15,
  enemyDamagePerFloor: 0.18,
  firstBossHpMultiplier: 1,
  bossHpMultiplier: 1,
  bossDamageMultiplier: 1,
  resourcesPerBoss: [4, 6, 8, 9, 11, 13],
  hasToughGuardians: false,
  oneRelicPerMerchantVisit: false,
};

/** The length of the saved map is what tells the two formats apart. */
export function getFloorFormat(map: readonly RoomNode[][]): FloorFormat {
  return map.length > SHORT_FLOOR.rooms ? LONG_FLOOR : SHORT_FLOOR;
}

export const TOUGH_GUARDIAN_HP_MULTIPLIER = 1.8;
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
