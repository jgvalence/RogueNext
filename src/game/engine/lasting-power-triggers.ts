import type { CombatState } from "../schemas/combat-state";
import { applyBuff, getBuffStacks } from "./buffs";
import { drawCards } from "./deck";
import {
  applyBlockToTarget,
  damageAllEnemies,
  damageEnemy,
  poisonAllEnemies,
  resolveEffect,
} from "./effects";
import { rememberDeadEnemies, returnScheduledCards } from "./creature-effects";
import { getLivingAllies } from "./ally-actions";
import { collectDueStains, repayInk } from "./ink-gambles";
import { gainInk } from "./ink-gain";
import { getLastingPower, takePowerUses } from "./lasting-powers";
import { rewardCostlyCard } from "./pillar-effects";
import type { RNG } from "./rng";
import {
  addTurnCounter,
  forgetTurnCounters,
  getTurnCounter,
} from "./turn-counters";

const PLAYS = "plays";
/** Read by DAMAGE_IF_ATTACK_PLAYED. */
export const ATTACKS_PLAYED = "attacks";
const REWARDED_PLAY = 3;
/** From this printed price on, the Lectern answers a card. */
export const COSTLY_ENERGY = 3;
/** Most cards the hero may play in a turn for the next one to count as quiet. */
const QUIET_TURN_PLAYS = 3;
const THORNS_ON_EXHAUST_USES = 3;

function gainThorns(state: CombatState, stacks: number): CombatState {
  return stacks <= 0
    ? state
    : {
        ...state,
        player: {
          ...state.player,
          buffs: applyBuff(state.player.buffs, "THORNS", stacks),
        },
      };
}

function gainStrength(state: CombatState, strength: number): CombatState {
  return strength <= 0
    ? state
    : {
        ...state,
        player: {
          ...state.player,
          strength: state.player.strength + strength,
        },
      };
}

function heal(state: CombatState, hp: number): CombatState {
  const { player } = state;
  return {
    ...state,
    player: {
      ...player,
      // Never lowers HP that are already above the maximum.
      currentHp: Math.max(
        player.currentHp,
        Math.min(player.maxHp, player.currentHp + hp)
      ),
    },
  };
}

/**
 * What powers do with each card exhausted between two states. They are read
 * before the change: the card that grants one does not set it off itself.
 */
export function triggerExhaustPowers(
  before: CombatState,
  after: CombatState
): CombatState {
  const exhausted = after.exhaustPile.length - before.exhaustPile.length;
  if (exhausted <= 0) return after;
  let current = after;

  const strength = takePowerUses(
    current,
    "STRENGTH_ON_EXHAUST",
    exhausted,
    getLastingPower(before, "STRENGTH_ON_EXHAUST")
  );
  current = gainStrength(strength.state, strength.uses);

  const thorns = getLastingPower(before, "THORNS_ON_EXHAUST");
  if (thorns > 0) {
    const { state, uses } = takePowerUses(
      current,
      "THORNS_ON_EXHAUST",
      exhausted,
      THORNS_ON_EXHAUST_USES
    );
    current = heal(gainThorns(state, thorns * uses), uses);
  }

  const poison = getLastingPower(before, "POISON_ON_EXHAUST");
  if (poison > 0) current = poisonAllEnemies(current, poison * exhausted);

  const damage = getLastingPower(before, "DAMAGE_ON_EXHAUST");
  for (let i = 0; damage > 0 && i < exhausted; i += 1) {
    current = damageAllEnemies(current, damage);
  }
  return current;
}

/** Counts the play, and rewards the third card of a turn once. */
export function registerCardPlay(
  before: CombatState,
  after: CombatState,
  rng: RNG,
  isAttack: boolean,
  baseCost = 0
): CombatState {
  let counted = addTurnCounter(after, PLAYS, 1);
  if (isAttack) counted = addTurnCounter(counted, ATTACKS_PLAYED, 1);
  if (baseCost >= COSTLY_ENERGY)
    counted = rewardCostlyCard(before, counted, rng);
  const reward = getLastingPower(before, "THIRD_CARD_REWARD");
  if (reward <= 0 || getTurnCounter(counted, PLAYS) !== REWARDED_PLAY)
    return counted;
  return drawCards(
    gainInk(counted, reward),
    reward,
    rng,
    "PLAYER",
    "POWER:THIRD_CARD_REWARD"
  );
}

const gainArmor = (state: CombatState, block: number) =>
  block > 0 ? applyBlockToTarget(state, "player", block, 0, "player") : state;

/** Gifts received at the start of each player turn. */
export function applyTurnStartPowers(
  state: CombatState,
  rng: RNG
): CombatState {
  const playsLastTurn = getTurnCounter(state, PLAYS);
  let current = returnScheduledCards(
    state,
    rememberDeadEnemies(forgetTurnCounters(repayInk(state)))
  );

  const stains = collectDueStains(current);
  current = stains.due.reduce(
    (struck, { instanceId, damage }) => damageEnemy(struck, instanceId, damage),
    stains.state
  );

  const block = getLastingPower(state, "BLOCK_EACH_TURN");
  if (block > 0) {
    current = applyBlockToTarget(current, "player", block, 0, "player");
  }
  current = gainThorns(current, getLastingPower(state, "THORNS_EACH_TURN"));

  const blood = getLastingPower(state, "BLOOD_EACH_TURN");
  if (blood > 0) current = gainInk(gainStrength(current, blood), 1);

  // Road companion alone on the road: Ink every other turn.
  const company = getLastingPower(state, "INK_ON_ALLY_ACTION");
  if (
    company > 0 &&
    current.turnNumber % 2 === 0 &&
    getLivingAllies(current).length === 0
  )
    current = gainInk(current, company);

  if (getLivingAllies(current).length === 0)
    current = gainArmor(
      current,
      getLastingPower(state, "HERO_BLOCK_ON_ALLY_ACTION")
    );

  const frost = getLastingPower(state, "FROST_EACH_TURN");
  if (frost > 0) {
    current = resolveEffect(
      current,
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      { source: "player", target: "all_enemies" },
      rng
    );
    const weakened = current.enemies.filter(
      (enemy) => enemy.currentHp > 0 && getBuffStacks(enemy.buffs, "WEAK") > 0
    );
    current = gainThorns(current, frost * weakened.length);
  }

  const quiet = getLastingPower(state, "QUIET_TURN_REWARD");
  if (quiet > 0 && playsLastTurn <= QUIET_TURN_PLAYS) {
    current = drawCards(
      heal(current, quiet),
      1,
      rng,
      "PLAYER",
      "POWER:QUIET_TURN_REWARD"
    );
  }
  return current;
}

/** Blows struck once the hero is done, before the enemies act. */
export function applyTurnEndPowers(state: CombatState): CombatState {
  const damage = getLastingPower(state, "DAMAGE_EACH_TURN");
  return damage > 0 ? damageAllEnemies(state, damage) : state;
}
