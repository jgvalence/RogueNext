import type {
  EnemyAbility,
  EnemyDefinition,
  EnemyState,
} from "../schemas/entities";

/** How much of the rise of an enemy's HP the Block of its actions follows. */
const BLOCK_SHARE_OF_HP_RISE = 0.5;

/**
 * An enemy with more HP than its base also protects itself better. An enemy
 * with fewer HP keeps the written Block. Block given by a rule of its own, such
 * as a pack or a late enemy, does not move: its label states the number.
 */
export function strengthenAbilityBlock(
  enemy: Pick<EnemyState, "maxHp">,
  def: Pick<EnemyDefinition, "maxHp">,
  ability: EnemyAbility
): EnemyAbility {
  const rise = enemy.maxHp / def.maxHp - 1;
  if (!(rise > 0) || !ability.effects.some(({ type }) => type === "BLOCK"))
    return ability;
  return {
    ...ability,
    effects: ability.effects.map((effect) =>
      effect.type === "BLOCK"
        ? {
            ...effect,
            value: Math.round(
              effect.value * (1 + rise * BLOCK_SHARE_OF_HP_RISE)
            ),
          }
        : effect
    ),
  };
}
