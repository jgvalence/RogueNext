import { histoireDefinitions } from "../data/histoires";
import type { CombatState } from "../schemas/combat-state";
import type { BiomeResource } from "../schemas/enums";
import type { RoomNode, RunState } from "../schemas/run-state";

export const FIRST_RUN_GUIDED_STORY_ID = "encyclopedie_du_savoir";
// Legacy outcome id kept for compatibility with runs already serialized.
export const FIRST_RUN_GUIDED_STORY_TUTORIAL_OUTCOME =
  "FIRST_RUN_ENERGY_TUTORIAL" as const;
export const FIRST_RUN_SCRIPT_MAP_ROOM_INDEX = 1;
export const FIRST_RUN_SCRIPT_FORCED_CHOICE_INDEX = 2;

const SCRIPTED_ELITE_ID = "tome_colossus";
/** The other elites of the Library, for the rooms drawn after the scripted one. */
const OTHER_ELITE_IDS = ["ink_archon", "venom_wyrm"] as const;

const FIRST_RUN_OPENING_ROOM: RoomNode[] = [
  {
    index: 0,
    nodeId: "script-room-0-0",
    lane: 2,
    nextNodeIds: ["script-room-1-0", "script-room-1-1", "script-room-1-2"],
    type: "COMBAT",
    enemyIds: ["ink_slime"],
    isElite: false,
    completed: false,
  },
];

const FIRST_RUN_GUIDED_MAP_ROOM: RoomNode[] = [
  {
    index: FIRST_RUN_SCRIPT_MAP_ROOM_INDEX,
    nodeId: "script-room-1-0",
    lane: 0,
    nextNodeIds: [],
    type: "SPECIAL",
    specialType: "EVENT",
    isElite: false,
    completed: false,
  },
  {
    index: FIRST_RUN_SCRIPT_MAP_ROOM_INDEX,
    nodeId: "script-room-1-1",
    lane: 2,
    nextNodeIds: [],
    type: "MERCHANT",
    isElite: false,
    completed: false,
  },
  {
    index: FIRST_RUN_SCRIPT_MAP_ROOM_INDEX,
    nodeId: "script-room-1-2",
    lane: 4,
    nextNodeIds: [],
    type: "COMBAT",
    enemyIds: [SCRIPTED_ELITE_ID],
    isElite: true,
    completed: false,
  },
];

type ScriptedOutcome = typeof FIRST_RUN_GUIDED_STORY_TUTORIAL_OUTCOME;

export function createFirstRunScriptedMap(baseMap: RoomNode[][]): RoomNode[][] {
  const nextMap = baseMap.map((slot) => slot.map((room) => ({ ...room })));
  const nextDepthIds = (nextMap[FIRST_RUN_SCRIPT_MAP_ROOM_INDEX + 1] ?? []).map(
    (room, index) => room.nodeId ?? `${room.index}-${index}`
  );
  nextMap[0] = FIRST_RUN_OPENING_ROOM.map((room) => ({ ...room }));
  nextMap[FIRST_RUN_SCRIPT_MAP_ROOM_INDEX] = FIRST_RUN_GUIDED_MAP_ROOM.map(
    (room) => ({
      ...room,
      nextNodeIds: [...nextDepthIds],
    })
  );
  return meetEachEliteOnce(nextMap);
}

/**
 * The elite of the second room, the one met later and the guardian are three
 * different enemies: a first floor must not show the same fight twice.
 */
function meetEachEliteOnce(map: RoomNode[][]): RoomNode[][] {
  const drawn = map.flat().find((room) => room.type === "PRE_BOSS")
    ?.enemyIds?.[0];
  const guardianId =
    OTHER_ELITE_IDS.find((id) => id === drawn) ?? OTHER_ELITE_IDS[0];
  const eliteId = OTHER_ELITE_IDS.find((id) => id !== guardianId)!;
  return map.map((depth, index) =>
    index <= FIRST_RUN_SCRIPT_MAP_ROOM_INDEX
      ? depth
      : depth.map((room) => {
          if (room.type === "PRE_BOSS") {
            return { ...room, enemyIds: [guardianId] };
          }
          return room.isElite ? { ...room, enemyIds: [eliteId] } : room;
        })
  );
}

export function isFirstRunScriptEnabled(runState: RunState): boolean {
  return Boolean(runState.firstRunScript?.enabled);
}

/** The first two rooms of the guided run are set by hand. */
export function isFirstRunGuidedRoom(
  runState: Pick<RunState, "floor" | "currentRoom" | "firstRunScript">
): boolean {
  return (
    Boolean(runState.firstRunScript?.enabled) &&
    runState.floor === 1 &&
    runState.currentRoom <= FIRST_RUN_SCRIPT_MAP_ROOM_INDEX
  );
}

export function shouldShowFirstRunMapTutorial(runState: RunState): boolean {
  return (
    isFirstRunScriptEnabled(runState) &&
    runState.firstRunScript?.step === "MAP_INTRO" &&
    runState.floor === 1 &&
    runState.currentRoom === FIRST_RUN_SCRIPT_MAP_ROOM_INDEX &&
    !runState.map[runState.currentRoom]?.some((room) => room.completed) &&
    runState.combat === null
  );
}

export function getFirstRunForcedMapChoiceIndex(
  runState: RunState
): number | null {
  void runState;
  return null;
}

/** On the reward screen the fight is over: the next room is already current. */
export function isFirstRewardOfRun(runState: RunState): boolean {
  return runState.floor === 1 && runState.currentRoom === 1;
}

export function isFirstRunScriptedEliteRoom(runState: RunState): boolean {
  return (
    isFirstRunScriptEnabled(runState) &&
    runState.firstRunScript?.step === "FORCED_ELITE" &&
    runState.floor === 1 &&
    runState.currentRoom === FIRST_RUN_SCRIPT_MAP_ROOM_INDEX
  );
}

export function applyFirstRunOpeningCombatAdvantage(
  combat: CombatState
): CombatState {
  if (combat.enemies.length === 0) return combat;

  return {
    ...combat,
    player: {
      ...combat.player,
      currentHp: combat.player.maxHp,
      block: combat.player.block + 8,
    },
    enemies: combat.enemies.map((enemy, index) =>
      index === 0
        ? {
            ...enemy,
            currentHp: Math.min(enemy.currentHp, 12),
          }
        : enemy
    ),
  };
}

export function getFirstRunScriptedEndResources(): Partial<
  Record<BiomeResource, number>
> {
  const guidedStory = histoireDefinitions.find(
    (story) => story.id === FIRST_RUN_GUIDED_STORY_ID
  );
  const pagesCost = guidedStory?.cout.PAGES ?? 11;

  return {
    PAGES: pagesCost,
  };
}

export function isFirstRunGuidedStoryTutorialOutcome(
  value: string | null | undefined
): value is ScriptedOutcome {
  return value === FIRST_RUN_GUIDED_STORY_TUTORIAL_OUTCOME;
}

export const FIRST_RUN_ENERGY_STORY_ID = FIRST_RUN_GUIDED_STORY_ID;
export const FIRST_RUN_ENERGY_TUTORIAL_OUTCOME =
  FIRST_RUN_GUIDED_STORY_TUTORIAL_OUTCOME;
export const isFirstRunEnergyTutorialOutcome =
  isFirstRunGuidedStoryTutorialOutcome;
