import { GAME_CONSTANTS } from "@/game/constants";
import { relicDefinitions } from "@/game/data/relics";
import { getUnlockedMaxDifficultyForCharacter } from "@/game/engine/difficulty";
import { getFirstRunScriptedEndResources } from "@/game/engine/first-run-script";
import { SHORT_FLOOR } from "@/game/engine/floor-format";
import { RESOURCES_PER_ELITE } from "@/game/engine/meta";
import { getCombatGoldRange } from "@/game/engine/rewards";
import {
  getRunConditionById,
  getRunConditionMapRules,
  isInfiniteRunConditionId,
} from "@/game/engine/run-conditions";
import { BiomeResource } from "@/game/schemas/enums";
import type { RunState } from "@/game/schemas/run-state";

/**
 * The browser plays the run and tells the server how it went. These checks only
 * rely on what the browser cannot change: the server's clock and the account.
 * They set a run aside from the ranking, they never take it from its player.
 */
export type RunDoubt =
  | "TOO_FAST"
  | "SKIPPED_ROOMS"
  | "LOCKED_DIFFICULTY"
  | "IMPOSSIBLE_NUMBERS";

/** Older runs followed other rules, with longer floors: they end unchecked. */
export const CHECKED_SINCE = new Date("2027-01-02T00:00:00Z");

/** The fastest real run took 62 seconds per room: nobody plays one in 10. */
const MIN_ROOM_MS = 10_000;
/** A fight that pays is an elite or a boss. */
const MIN_PAYING_FIGHT_MS = 30_000;
/** Two on the way, then the guardian of the antechamber. One more, for safety. */
const MAX_ELITES_PER_FLOOR = 4;

export interface RunEvidence {
  state: RunState;
  /** Creation of the run, from the database. */
  startedAt: Date;
  /** Server time at which the run ends. */
  endedAt: Date;
  /** The account before this run is added to it. */
  accountResources: Record<string, number>;
}

const isChecked = ({ startedAt }: RunEvidence) => startedAt >= CHECKED_SINCE;

const getElapsedMs = ({ startedAt, endedAt }: RunEvidence) =>
  Math.max(0, endedAt.getTime() - startedAt.getTime());

/** Rooms already left, from the start of the run. */
function getRoomsDone({ floor, currentRoom }: RunState): number {
  return (
    (floor - 1) * SHORT_FLOOR.rooms + Math.min(currentRoom, SHORT_FLOOR.rooms)
  );
}

/** Every floor of a won run ends on the boss it was won against. */
function beatABossOnEachFloor(state: RunState): boolean {
  const floors = new Set(
    state.analytics.combats
      .filter((combat) => combat.won && combat.encounterType === "BOSS")
      .map((combat) => combat.floor)
  );
  return Array.from({ length: state.floor }, (_, index) => index + 1).every(
    (floor) => floors.has(floor)
  );
}

const getRewardMultiplier = (state: RunState): number =>
  getRunConditionById(state.selectedRunConditionId)?.effects
    .combatRewardMultiplier ?? 1;

/**
 * Far above what a run reaches, so that only an invented number passes: 172
 * simulated wins ended with 125 HP and 563 gold at most.
 */
function hasImpossibleNumbers(state: RunState, roomsDone: number): boolean {
  const richestRoom = getCombatGoldRange({
    floor: state.floor,
    room: SHORT_FLOOR.rooms,
    isBoss: true,
    isElite: false,
    enemyCount: 4,
    relicIds: state.relicIds,
    rewardMultiplier: getRewardMultiplier(state),
  }).max;
  const knownRelics = new Set(relicDefinitions.map((relic) => relic.id));
  return (
    Math.max(state.gold, state.maxGoldReached) >
      1000 + roomsDone * richestRoom ||
    state.playerMaxHp > 250 + roomsDone * 10 ||
    new Set(state.relicIds).size !== state.relicIds.length ||
    state.relicIds.some((id) => !knownRelics.has(id))
  );
}

/** Why this run must stay out of the ranking. Empty for an honest run. */
export function findRunDoubts(
  evidence: RunEvidence,
  status: "VICTORY" | "DEFEAT" | "ABANDONED"
): RunDoubt[] {
  if (!isChecked(evidence)) return [];
  const { state, accountResources } = evidence;
  const doubts: RunDoubt[] = [];
  const roomsDone = getRoomsDone(state);
  const shortestMs = roomsDone * MIN_ROOM_MS;
  const isInfinite = isInfiniteRunConditionId(state.selectedRunConditionId);

  if (
    getElapsedMs(evidence) < shortestMs ||
    // The time shown in the ranking is the one counted by the browser.
    (status === "VICTORY" && state.activePlayMs < shortestMs)
  )
    doubts.push("TOO_FAST");

  const isComplete =
    isInfinite ||
    (state.floor === GAME_CONSTANTS.MAX_FLOORS &&
      state.currentRoom >= state.map.length &&
      beatABossOnEachFloor(state));
  if (
    state.map.length !== SHORT_FLOOR.rooms ||
    (!isInfinite && state.floor > GAME_CONSTANTS.MAX_FLOORS) ||
    (status === "VICTORY" && !isComplete)
  )
    doubts.push("SKIPPED_ROOMS");

  if (
    (state.selectedDifficultyLevel ?? 0) >
    getUnlockedMaxDifficultyForCharacter(accountResources, state.characterId)
  )
    doubts.push("LOCKED_DIFFICULTY");

  if (hasImpossibleNumbers(state, roomsDone)) doubts.push("IMPOSSIBLE_NUMBERS");
  return doubts;
}

/** The most this run could have earned for the Library, whatever it claims. */
function getMostResources(evidence: RunEvidence, isFirstRun: boolean): number {
  const { state, accountResources } = evidence;
  const roomsDone = Math.min(
    getRoomsDone(state),
    GAME_CONSTANTS.MAX_FLOORS * SHORT_FLOOR.rooms
  );
  const level = Math.min(
    state.selectedDifficultyLevel ?? 0,
    getUnlockedMaxDifficultyForCharacter(accountResources, state.characterId)
  );
  const perElite = RESOURCES_PER_ELITE[level] ?? RESOURCES_PER_ELITE[0];
  const perBoss = SHORT_FLOOR.resourcesPerBoss[level] ?? perElite;
  const conditionId = state.selectedRunConditionId;
  const hasOnlyBosses = getRunConditionMapRules(conditionId).bossOnlyCombats;

  const fights = Math.min(
    roomsDone,
    Math.floor(getElapsedMs(evidence) / MIN_PAYING_FIGHT_MS)
  );
  const bosses = hasOnlyBosses
    ? fights
    : Math.min(fights, Math.floor(roomsDone / SHORT_FLOOR.rooms));
  const elites = Math.min(
    fights - bosses,
    Math.ceil(roomsDone / SHORT_FLOOR.rooms) * MAX_ELITES_PER_FLOOR
  );
  // The guardian before the last boss also pays what a boss pays.
  const lastGuardian =
    fights > 0 && state.floor >= GAME_CONSTANTS.MAX_FLOORS ? perBoss : 0;
  const base = bosses * perBoss + elites * perElite + lastGuardian;
  // The Golden Canopic adds one resource out of five.
  const canopic = state.relicIds.includes("egypt_golden_canopic") ? 1.2 : 1;
  const guided =
    isFirstRun && roomsDone > 0
      ? (getFirstRunScriptedEndResources().PAGES ?? 0)
      : 0;
  return Math.ceil(base * getRewardMultiplier(state) * canopic) + guided;
}

const LIBRARY_RESOURCES = new Set<string>(BiomeResource.options);

/**
 * What the account receives. An honest run is never cut; a run that claims more
 * than it could have earned is brought back to that amount. The other keys are
 * discoveries, not a currency: they are left alone.
 */
export function capEarnedResources(
  earned: Record<string, number>,
  evidence: RunEvidence,
  isFirstRun: boolean
): Record<string, number> {
  if (!isChecked(evidence)) return earned;
  let left = getMostResources(evidence, isFirstRun);
  return Object.fromEntries(
    Object.entries(earned).map(([key, amount]) => {
      if (!LIBRARY_RESOURCES.has(key)) return [key, amount];
      const kept = Math.min(amount, left);
      left -= kept;
      return [key, kept];
    })
  );
}
