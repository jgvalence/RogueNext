import type { CombatState } from "../schemas/combat-state";
import type { Effect } from "../schemas/effects";
import type { BuffInstance } from "../schemas/entities";
import { getBuffStacks } from "./buffs";

export function getConditionalDamageBonus(
  state: CombatState,
  bonus: Effect["damageBonus"]
): number {
  if (!bonus) return 0;
  if (bonus.trigger === "PLAYER_DRAW") {
    const drawn = state.relicCounters?.turn_player_drawn_count ?? 0;
    return Math.min(drawn, bonus.limit) * bonus.value;
  }
  return state.archivedCards?.length || state.relicFlags?.turn_archive_recovered
    ? bonus.value
    : 0;
}

/** The hit written on a card: what the bonuses to attacks add to. */
export const isPrintedHit = ({ type }: Effect): boolean =>
  type === "DAMAGE" ||
  type === "COIN_FLIP" ||
  type === "DAMAGE_WITHOUT_BLOCK" ||
  type === "STRIKE_PER_UPGRADED_IN_HAND";

/** Changes the damage of an effect, whichever way its coin falls. */
export function raiseDamage(
  effect: Effect,
  change: (damage: number) => number
): Effect {
  const { otherwise } = effect;
  return {
    ...effect,
    value: change(effect.value),
    ...(otherwise
      ? { otherwise: { ...otherwise, damage: change(otherwise.damage) } }
      : {}),
  };
}

export interface DamageSource {
  strength: number;
  buffs: BuffInstance[];
}

export interface DamageTarget {
  currentHp: number;
  block: number;
  buffs: BuffInstance[];
}

/**
 * Calculate final damage after strength and vulnerability modifiers.
 * Weak reduces outgoing damage by 25%.
 * Vulnerable increases incoming damage by 50%.
 */
export function calculateDamage(
  baseDamage: number,
  attacker: DamageSource,
  target: { buffs: BuffInstance[] },
  options?: { vulnerableMultiplier?: number }
): number {
  let damage = baseDamage + attacker.strength;

  // Weak attacker: -25% damage
  if (getBuffStacks(attacker.buffs, "WEAK") > 0) {
    damage = Math.floor(damage * 0.75);
  }

  // Vulnerable target: +50% damage
  if (getBuffStacks(target.buffs, "VULNERABLE") > 0) {
    damage = Math.floor(damage * (options?.vulnerableMultiplier ?? 1.5));
  }

  return Math.max(0, damage);
}

export function computeDamageFromTargetBlock(
  targetBlock: number,
  divisor: number
): number {
  const safeDivisor = Math.max(1, Math.floor(divisor));
  return Math.max(0, Math.floor(Math.max(0, targetBlock) / safeDivisor));
}

/**
 * An enemy's printed damage once the difficulty is counted. A hit never drops
 * under 1, but a part worth nothing (no Block to break) stays at nothing.
 */
export function scaleEnemyDamage(baseDamage: number, scale = 1): number {
  return baseDamage <= 0 ? 0 : Math.max(1, Math.round(baseDamage * scale));
}

/** HP that a target cannot lose to the card being played. */
export const CARD_HP_FLOOR_FLAG = "card_hp_floor";
/** HP that no blow takes from a boss until it enters phase 2. */
export const PHASE_GATE_FLAG = "phase_gate";

interface StruckTarget {
  currentHp: number;
  block: number;
  mechanicFlags?: Record<string, number>;
}

const loseHp = (
  { currentHp, mechanicFlags }: StruckTarget,
  damage: number
): number =>
  Math.max(
    currentHp - damage,
    Math.min(
      currentHp,
      Math.max(
        mechanicFlags?.[CARD_HP_FLOOR_FLAG] ?? -Infinity,
        mechanicFlags?.[PHASE_GATE_FLAG] ?? -Infinity
      )
    )
  );

/**
 * Apply damage to a target, accounting for block.
 * Returns new HP, block, and overkill amount.
 */
export function applyDamage(
  target: StruckTarget,
  damage: number
): { currentHp: number; block: number; overkill: number } {
  const blockedDamage = Math.min(target.block, damage);
  const remainingDamage = damage - blockedDamage;
  const newBlock = target.block - blockedDamage;
  const newHp = loseHp(target, remainingDamage);

  return {
    currentHp: newHp,
    block: newBlock,
    overkill: Math.max(0, -newHp),
  };
}

export function applyDirectDamage(
  target: StruckTarget,
  damage: number
): { currentHp: number; block: number; overkill: number } {
  const newHp = loseHp(target, damage);
  return {
    currentHp: newHp,
    block: target.block,
    overkill: Math.max(0, -newHp),
  };
}

/**
 * Apply block to a target, accounting for focus bonus.
 */
export function applyBlock(
  currentBlock: number,
  amount: number,
  focus: number
): number {
  return currentBlock + amount + focus;
}
