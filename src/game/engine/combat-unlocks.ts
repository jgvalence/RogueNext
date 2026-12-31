import { GAME_CONSTANTS } from "../constants";
import { enemyDefinitions } from "../data/enemies";
import { relicDefinitions } from "../data/relics";
import type { CardDefinition } from "../schemas/cards";
import type { CombatState } from "../schemas/combat-state";
import type { RunState } from "../schemas/run-state";
import {
  addInitialCharacterCardUnlocks,
  computeUnlockedCardIds,
  onBossKilled,
  onEliteKilled,
  type CardUnlockProgress,
} from "./card-unlocks";
import { computeEnemyKillUnlockedRelicIds } from "./difficulty";
import { getDefeatedEnemyId } from "./late-enemies";

const TRACKED_ENEMY_DEFINITION_IDS = new Set(
  enemyDefinitions
    .filter((enemy) => !enemy.isScriptedOnly)
    .map((enemy) => enemy.id)
);

/** Enemies met only in a scripted scene count for nothing. */
export function isTrackedEnemy(definitionId: string): boolean {
  return TRACKED_ENEMY_DEFINITION_IDS.has(definitionId);
}

/**
 * An endless run gives the account what a normal one can: past the last floor
 * of a normal run, it only plays for the ranking.
 */
export const countsForAccount = ({ floor }: Pick<RunState, "floor">): boolean =>
  floor <= GAME_CONSTANTS.MAX_FLOORS;

export interface CombatUnlocks {
  enemyKillCounts: Record<string, number>;
  cardUnlockProgress: CardUnlockProgress;
  unlockedCardIds: string[];
  unlockedRelicIds: string[];
}

/**
 * What a won fight unlocks. The victory records it, and the rewards of that same
 * fight already draw from it: a card a boss unlocks can be offered by that boss.
 */
export function getCombatUnlocks(
  runState: RunState,
  combat: Pick<CombatState, "enemies" | "encounterContext">,
  allCards: CardDefinition[]
): CombatUnlocks {
  const enemyKillCounts = { ...(runState.enemyKillCounts ?? {}) };
  const isCounted = countsForAccount(runState);
  for (const definitionId of combat.enemies.map(getDefeatedEnemyId)) {
    if (!isCounted || !isTrackedEnemy(definitionId)) continue;
    enemyKillCounts[definitionId] = (enemyKillCounts[definitionId] ?? 0) + 1;
  }

  const biome = combat.encounterContext?.biome ?? runState.currentBiome;
  const roomChoices = runState.map[runState.currentRoom];
  const room = roomChoices?.find((r) => r.completed) ?? roomChoices?.[0];
  let cardUnlockProgress: CardUnlockProgress = runState.cardUnlockProgress ?? {
    enteredBiomes: {},
    biomeRunsCompleted: {},
    eliteKillsByBiome: {},
    bossKillsByBiome: {},
    byCharacter: {},
  };
  if (isCounted && room?.isElite) {
    cardUnlockProgress = onEliteKilled(
      cardUnlockProgress,
      biome,
      runState.characterId
    );
  }
  if (isCounted && runState.currentRoom === runState.map.length - 1) {
    cardUnlockProgress = onBossKilled(
      cardUnlockProgress,
      biome,
      runState.characterId
    );
  }

  const unlockedCardIds = addInitialCharacterCardUnlocks(
    computeUnlockedCardIds(
      allCards,
      cardUnlockProgress,
      runState.unlockedStoryIdsSnapshot ?? [],
      enemyKillCounts
    ),
    runState.characterId
  );

  return {
    enemyKillCounts,
    cardUnlockProgress,
    unlockedCardIds:
      unlockedCardIds.length > 0 ? unlockedCardIds : runState.unlockedCardIds,
    unlockedRelicIds: Array.from(
      new Set([
        ...(runState.unlockedRelicIds ?? []),
        ...computeEnemyKillUnlockedRelicIds(
          relicDefinitions.map((relic) => relic.id),
          enemyKillCounts
        ),
      ])
    ),
  };
}
