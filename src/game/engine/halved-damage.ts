import type { EnemyState } from "../schemas/entities";

/**
 * A rewritten number halves everything the announced attack deals,
 * including the extra strikes a boss adds after its main hit.
 */
export function halveIfRewritten(
  enemy: EnemyState | undefined,
  damage: number
): number {
  return enemy?.rewrite?.word === "NUMBER" &&
    enemy.rewrite.intentIndex === enemy.intentIndex
    ? Math.ceil(damage / 2)
    : damage;
}
