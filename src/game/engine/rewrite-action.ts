import type { CombatState } from "../schemas/combat-state";
import type { EnemyDefinition, RewriteWord } from "../schemas/entities";
import { registerBabaYagaInkSpent } from "./baba-yaga";
import { appendCombatFeedback } from "./combat-feedback";
import { spendInk } from "./ink";
import { getRewriteOptions, markRewrite } from "./intent-rewrite";
import { registerNyarlathotepInkSpent } from "./nyarlathotep";
import { applyRelicsOnInkSpent, applyRelicsOnRewrite } from "./relics";

/**
 * Pay Ink to change one word of an announced attack.
 * Returns the same state when the change is not allowed.
 */
export function rewriteIntent(
  state: CombatState,
  enemyDefs: Map<string, EnemyDefinition>,
  enemyInstanceId: string,
  word: RewriteWord,
  targetId?: string
): CombatState {
  if (state.phase !== "PLAYER_TURN") return state;
  const enemy = state.enemies.find((e) => e.instanceId === enemyInstanceId);
  if (!enemy) return state;
  const option = getRewriteOptions(
    state,
    enemy,
    enemyDefs.get(enemy.definitionId)
  ).find((o) => o.word === word);
  if (!option || option.obstacle) return state;
  if (word === "TARGET" && (!targetId || !option.targetIds.includes(targetId)))
    return state;

  const paid = spendInk(state, option.cost);
  if (!paid) return state;
  // Ink spent here counts for relics and bosses, like any other Ink.
  const next = registerNyarlathotepInkSpent(
    registerBabaYagaInkSpent(
      applyRelicsOnInkSpent(paid, option.cost),
      option.cost
    ),
    option.cost
  );
  return appendCombatFeedback(
    applyRelicsOnRewrite(markRewrite(next, enemyInstanceId, word, targetId)),
    [{ kind: "ink", target: enemyInstanceId, source: "player" }]
  );
}
