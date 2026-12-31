import type { CardType } from "../../schemas/enums";
import type { CombatState } from "../../schemas/combat-state";
import type { EnemyState } from "../../schemas/entities";
import type { EnemyIntentExtraEffect } from "../enemy-intent-preview";
import type { RNG } from "../rng";

/** What the rule changes in the next attack, up to date until the turn ends. */
export interface EliteStrike {
  /** Share added to each blow, or taken off when negative. */
  percent?: number;
  /** Damage added to each blow. */
  hit?: number;
  /** Extra blows of a damaging attack, and what each one deals. */
  bites?: number;
  bite?: number;
}

/**
 * The rule of one elite. Its numbers live in `mechanicFlags`: an elite without
 * them, as in an older save, has no rule.
 */
export interface EliteRule {
  /** Before the opening hand. `full` from D2 on, softer numbers in D1. */
  start: (
    state: CombatState,
    enemy: EnemyState,
    context: { full: boolean; rng: RNG }
  ) => CombatState;
  /** Each turn of the hero, once the hand is drawn. */
  turn?: (state: CombatState, enemy: EnemyState, rng: RNG) => CombatState;
  /** Just before a card does its work. */
  begin?: (state: CombatState, enemy: EnemyState) => CombatState;
  /** After each card played. */
  card?: (
    state: CombatState,
    enemy: EnemyState,
    card: { instanceId: string; definitionId: string; type: CardType }
  ) => CombatState;
  /** After each blow that takes Block or HP from it. */
  blow?: (state: CombatState, enemy: EnemyState) => CombatState;
  /** Whenever something changed, also when the elite has just fallen. */
  sync?: (state: CombatState, enemy: EnemyState) => CombatState;
  /** When the hero ends the turn, with the cards left in hand. */
  end?: (state: CombatState, enemy: EnemyState) => CombatState;
  /** After its own action. `before` is the fight as this action found it. */
  act?: (
    state: CombatState,
    enemy: EnemyState,
    before: CombatState
  ) => CombatState;
  strike?: (state: CombatState, enemy: EnemyState) => EliteStrike;
  /** What it adds to the announced action. */
  intent?: (state: CombatState, enemy: EnemyState) => EnemyIntentExtraEffect[];
  /** Numbers of the text written on the elite, null once the rule is over. */
  badge: (
    state: CombatState,
    enemy: EnemyState
  ) => ({ value: number } & Record<string, number>) | null;
}
