import { buildEnemyDefsMap } from "@/game/data";
import type { CombatState, TurnDisruption } from "@/game/schemas/combat-state";
import type { EnemyState } from "@/game/schemas/entities";

/** Smallest fight the combat screens can draw. For tests only. */
export const enemyDefs = buildEnemyDefsMap();

const noDisruption = (): TurnDisruption => ({
  extraCardCost: 0,
  drawPenalty: 0,
  drawsToDiscardRemaining: 0,
  freezeNextDrawsRemaining: 0,
  frozenHandCardIds: [],
  disabledInkPowers: [],
});

export function makeEnemy(
  definitionId: string,
  overrides: Partial<EnemyState> = {}
): EnemyState {
  const { name, isBoss, isElite, maxHp, speed } = enemyDefs.get(definitionId)!;
  return {
    instanceId: `${definitionId}-1`,
    definitionId,
    name,
    isBoss,
    isElite,
    currentHp: maxHp,
    maxHp,
    block: 0,
    speed,
    buffs: [],
    intentIndex: 0,
    ...overrides,
  };
}

export function makeCombat(
  enemies: EnemyState[],
  overrides: Partial<CombatState> = {}
): CombatState {
  return {
    floor: 1,
    difficultyLevel: 0,
    enemyDamageScale: 1,
    turnNumber: 1,
    phase: "PLAYER_TURN",
    player: {
      currentHp: 40,
      maxHp: 40,
      block: 0,
      energyCurrent: 3,
      energyMax: 3,
      inkCurrent: 0,
      inkMax: 10,
      inkPerCardChance: 100,
      inkPerCardValue: 1,
      regenPerTurn: 0,
      firstHitDamageReductionPercent: 0,
      drawCount: 5,
      speed: 0,
      strength: 0,
      focus: 0,
      buffs: [],
    },
    allies: [],
    enemies,
    drawPile: [],
    hand: [],
    discardPile: [],
    exhaustPile: [],
    pendingHandOverflowExhaust: 0,
    drawDebugHistory: [],
    inkPowerUsedThisTurn: false,
    firstHitReductionUsed: false,
    playerDisruption: noDisruption(),
    nextPlayerDisruption: noDisruption(),
    ...overrides,
  };
}
