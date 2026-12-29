import type { CombatState } from "../schemas/combat-state";
import type { AllyDefinition, EnemyDefinition } from "../schemas/entities";
import { endPlayerTurn, isCombatWon } from "./combat";
import { isCancelledByFullBlock, resolveEffects } from "./effects";
import {
  executeAlliesTurn,
  executeOneEnemyTurn,
  finalizeEnemyRound,
  getEnemyTurnOrder,
  resolveEnemyAbilityTarget,
} from "./enemies";
import { getAnnouncedAbility } from "./intent-rewrite";
import {
  computeIncomingDamage,
  type IncomingDamagePreview,
} from "./incoming-damage";
import { createRNG } from "./rng";

interface EnemyTurnForecastInput {
  combat: CombatState;
  relicIds: string[];
  enemyDefs: Map<string, EnemyDefinition>;
  allyDefs: Map<string, AllyDefinition>;
  /** Intents the player may not read: those enemies are left out. */
  isIntentHidden?: (enemy: CombatState["enemies"][number]) => boolean;
}

/** The attack stops on the hero's Armor: nothing it brings along applies. */
function isFullyBlocked(
  state: CombatState,
  enemy: CombatState["enemies"][number],
  def: EnemyDefinition
): boolean {
  const ability = getAnnouncedAbility(enemy, def);
  if (
    !ability?.effects.some((effect) =>
      isCancelledByFullBlock(effect, ability.effects)
    ) ||
    resolveEnemyAbilityTarget(state, enemy, ability) !== "player"
  )
    return false;
  const hits = ability.effects.filter(
    ({ type }) => type === "DAMAGE" || type === "DAMAGE_PER_TARGET_BLOCK"
  );
  const struck = resolveEffects(
    state,
    hits,
    {
      source: { type: "enemy", instanceId: enemy.instanceId },
      target: "player",
    },
    createRNG("enemy-turn-forecast")
  );
  return struck.player.currentHp >= state.player.currentHp;
}

/**
 * HP the hero and allies would lose if the turn ended now.
 *
 * The engine plays the end of turn on the immutable state: end-of-turn relics,
 * allies, visible enemies by speed, then Poison and Bleed. Nothing has to be
 * described twice, so a relic or a boss rule cannot be forgotten.
 * `total` stays the raw damage announced by the intents, before Armor.
 */
export function forecastEnemyTurn({
  combat,
  relicIds,
  enemyDefs,
  allyDefs,
  isIntentHidden,
}: EnemyTurnForecastInput): IncomingDamagePreview {
  // A separate seed: the forecast must neither consume nor reveal the run's RNG.
  const rng = createRNG("enemy-turn-forecast");
  const hidden = new Set(
    combat.enemies
      .filter((enemy) => enemy.currentHp > 0 && isIntentHidden?.(enemy))
      .map((enemy) => enemy.instanceId)
  );

  const ended = endPlayerTurn(combat, relicIds);
  let after = executeAlliesTurn(
    { ...ended, enemies: ended.enemies.map((e) => ({ ...e, block: 0 })) },
    allyDefs,
    rng
  );
  const playerBlockGain = Math.max(0, after.player.block - combat.player.block);
  const blockedAttackerIds: string[] = [];
  const playerBlockWhenStruck: Record<string, number> = {};
  let won = isCombatWon(after);
  if (!won) {
    for (const instanceId of getEnemyTurnOrder(combat)) {
      if (hidden.has(instanceId)) continue;
      const enemy = after.enemies.find((e) => e.instanceId === instanceId);
      const def = enemy && enemyDefs.get(enemy.definitionId);
      if (!enemy || !def || enemy.currentHp <= 0) continue;
      playerBlockWhenStruck[instanceId] = after.player.block;
      if (isFullyBlocked(after, enemy, def))
        blockedAttackerIds.push(instanceId);
      after = executeOneEnemyTurn(after, enemy, def, rng, enemyDefs);
      won = isCombatWon(after);
      if (won) break;
    }
    if (!won) after = finalizeEnemyRound(after);
  }

  const announced = computeIncomingDamage(combat, enemyDefs, {
    isIntentHidden,
  });
  const entry = (total: number, before: number, now: number) => {
    const hpLoss = Math.max(0, before - now);
    return { total: Math.max(total, hpLoss), hpLoss };
  };
  return {
    player: entry(
      announced.player.total,
      combat.player.currentHp,
      after.player.currentHp
    ),
    allies: Object.fromEntries(
      combat.allies
        .filter((ally) => ally.currentHp > 0)
        .map((ally) => {
          const now =
            after.allies.find((a) => a.instanceId === ally.instanceId)
              ?.currentHp ?? 0;
          const blow = announced.allies[ally.instanceId];
          const { total, hpLoss } = entry(
            blow?.total ?? 0,
            ally.currentHp,
            now
          );
          return [
            ally.instanceId,
            {
              total,
              // The blows stop on a fallen ally, the announcement does not.
              hpLoss: now > 0 ? hpLoss : Math.max(hpLoss, blow?.hpLoss ?? 0),
            },
          ];
        })
    ),
    playerBlockGain,
    blockedAttackerIds,
    playerBlockWhenStruck,
    hasHiddenIntent: hidden.size > 0,
  };
}
