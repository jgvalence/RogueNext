import type { CombatState } from "../schemas/combat-state";
import type { EnemyState } from "../schemas/entities";
import { endPlayerTurn } from "./combat";
import { shouldHideEnemyIntent } from "./difficulty";

/**
 * The enemy as it will act if the turn ends now, when that is not what it
 * announces. Ra drops his action for Solar Judgment once his sun is full, and
 * unspent Ink fills it. Null when the announced action stands.
 */
export function getActionAtEndOfTurn(
  state: CombatState,
  { instanceId }: Pick<EnemyState, "instanceId">,
  relicIds: string[] = []
): { state: CombatState; enemy: EnemyState } | null {
  const find = ({ enemies }: CombatState) =>
    enemies.find((enemy) => enemy.instanceId === instanceId);
  const announced = find(state);
  if (
    !announced ||
    announced.currentHp <= 0 ||
    shouldHideEnemyIntent(
      state.difficultyLevel ?? 0,
      state.turnNumber,
      announced,
      { playerHand: state.hand }
    )
  )
    return null;
  const ended = endPlayerTurn(state, relicIds);
  const enemy = find(ended);
  if (!enemy || enemy.currentHp <= 0) return null;
  return enemy.intentIndex === announced.intentIndex
    ? null
    : { state: ended, enemy };
}
