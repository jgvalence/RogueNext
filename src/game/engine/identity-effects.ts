import type { CombatState } from "../schemas/combat-state";
import type { Effect } from "../schemas/effects";
import type { EffectType } from "../schemas/enums";
import type { EnemyState } from "../schemas/entities";
import { buildCardDefsMap } from "../data";
import { callAllyToAct, getLivingAllies } from "./ally-actions";
import { applyBleed, applyBuff, getBuffStacks } from "./buffs";
import { countOtherHandCards } from "./creature-effects";
import { drawCards } from "./deck";
import {
  applyBlockToTarget,
  applyDamageToTarget,
  type EffectContext,
} from "./effects";
import { gainInk } from "./ink-gain";
import type { RNG } from "./rng";
import { isClogCardDefinitionId } from "./status-cards";
import { getTurnCounter, setTurnCounter } from "./turn-counters";

/*
 * What twelve plain cards received on 2027-01-01: one idea each, that acts at
 * once, since most fights are over in two or three turns.
 */

export const IDENTITY_EFFECTS = [
  "BLOCK_PER_CARD_IN_HAND",
  "DRAW_AND_READ",
  "VULNERABLE_IF_ATTACK_READ",
  "BLOCK_IF_SKILL_READ",
  "ENERGY_IF_POWER_READ",
  "UPGRADE_HAND",
  "INK_PER_UPGRADE",
  "STRIKE_PER_UPGRADED_IN_HAND",
  "BLOCK_ALLIES",
  "BLOCK_IF_NO_ALLY",
  "ALLY_ACTS_OR_DRAW",
  "TRIGGER_BLEED",
  "THORNS_IF_TARGET_WEAK",
  "OFFER_CHEAPEST_DISCARD",
] as const satisfies readonly EffectType[];
export type IdentityEffect = (typeof IDENTITY_EFFECTS)[number];

export function isIdentityEffect(type: EffectType): type is IdentityEffect {
  return (IDENTITY_EFFECTS as readonly EffectType[]).includes(type);
}

/** Type of the card the Sphinx just showed. */
const READ = "card_read";
const READ_TYPES = ["ATTACK", "SKILL", "POWER"];
/** Cards the last effect of this kind upgraded. */
const UPGRADED = "hand_upgraded";
const READ_VULNERABLE_TURNS = 2;

const gainBlock = (
  state: CombatState,
  block: number,
  focus = 0
): CombatState =>
  block > 0
    ? applyBlockToTarget(state, "player", block, focus, "player")
    : state;

const mapEnemies = (
  state: CombatState,
  targetId: string | null,
  update: (enemy: EnemyState) => EnemyState
): CombatState => ({
  ...state,
  enemies: state.enemies.map((enemy) =>
    enemy.currentHp > 0 && (!targetId || enemy.instanceId === targetId)
      ? update(enemy)
      : enemy
  ),
});

/** Draws a card and remembers its type: a Status answers nothing. */
function drawAndRead(
  state: CombatState,
  count: number,
  reason: string,
  rng: RNG
): CombatState {
  const held = new Set(state.hand.map(({ instanceId }) => instanceId));
  const drawn = drawCards(state, count, rng, "PLAYER", reason);
  const read = drawn.hand.find(({ instanceId }) => !held.has(instanceId));
  const type = read && buildCardDefsMap().get(read.definitionId)?.type;
  return setTurnCounter(drawn, READ, READ_TYPES.indexOf(type ?? "") + 1);
}

const hasRead = (state: CombatState, type: string): boolean =>
  getTurnCounter(state, READ) === READ_TYPES.indexOf(type) + 1;

export const countUpgradedInHand = (
  state: Pick<CombatState, "hand">,
  playedCardId?: string
): number =>
  state.hand.filter(
    ({ instanceId, upgraded }) => upgraded && instanceId !== playedCardId
  ).length;

/** Wounds open at once, as they do at the end of the turn. */
export function openWounds(
  state: CombatState,
  targetId: string | null = null
): CombatState {
  const multiplier = state.relicModifiers?.enemyBleedDamageMultiplier ?? 1;
  return mapEnemies(state, targetId, (enemy) => ({
    ...enemy,
    currentHp: Math.max(0, applyBleed(enemy, multiplier).currentHp),
  }));
}

/** The oldest of the cards that cost the least, wherever it comes from. */
function findCheapestDiscard(state: CombatState) {
  const defs = buildCardDefsMap();
  const costOf = (definitionId: string) =>
    defs.get(definitionId)?.energyCost ?? Infinity;
  return state.discardPile.reduce<CombatState["discardPile"][number] | null>(
    (cheapest, card) =>
      !cheapest || costOf(card.definitionId) < costOf(cheapest.definitionId)
        ? card
        : cheapest,
    null
  );
}

export function resolveIdentityEffect(
  state: CombatState,
  effect: Effect & { type: IdentityEffect },
  ctx: EffectContext,
  rng: RNG
): CombatState {
  const targetId =
    typeof ctx.target === "object" && ctx.target.type === "enemy"
      ? ctx.target.instanceId
      : null;
  const { value } = effect;

  switch (effect.type) {
    case "BLOCK_PER_CARD_IN_HAND":
      return gainBlock(
        state,
        value * countOtherHandCards(state, ctx.sourceCardInstanceId),
        state.player.focus
      );

    case "DRAW_AND_READ":
      return drawAndRead(
        state,
        value,
        ctx.drawReason ?? "PLAYER_EFFECT_DRAW",
        rng
      );

    case "VULNERABLE_IF_ATTACK_READ":
      return hasRead(state, "ATTACK")
        ? mapEnemies(state, null, (enemy) => ({
            ...enemy,
            buffs: applyBuff(
              enemy.buffs,
              "VULNERABLE",
              value,
              READ_VULNERABLE_TURNS
            ),
          }))
        : state;

    case "BLOCK_IF_SKILL_READ":
      return hasRead(state, "SKILL")
        ? gainBlock(state, value, state.player.focus)
        : state;

    case "ENERGY_IF_POWER_READ":
      return hasRead(state, "POWER")
        ? {
            ...state,
            player: {
              ...state.player,
              energyCurrent: state.player.energyCurrent + value,
            },
          }
        : state;

    case "UPGRADE_HAND": {
      const isPlain = ({
        instanceId,
        definitionId,
        upgraded,
      }: CombatState["hand"][number]) =>
        !upgraded &&
        instanceId !== ctx.sourceCardInstanceId &&
        !isClogCardDefinitionId(definitionId);
      return setTurnCounter(
        {
          ...state,
          hand: state.hand.map((card) =>
            isPlain(card) ? { ...card, upgraded: true } : card
          ),
        },
        UPGRADED,
        state.hand.filter(isPlain).length
      );
    }

    case "INK_PER_UPGRADE":
      return gainInk(state, value * getTurnCounter(state, UPGRADED));

    case "STRIKE_PER_UPGRADED_IN_HAND": {
      const strikes = Math.min(
        effect.limit ?? Infinity,
        countUpgradedInHand(state, ctx.sourceCardInstanceId)
      );
      let current = state;
      for (let i = 0; i < strikes; i += 1)
        current = applyDamageToTarget(current, ctx.target, value, ctx.source);
      return current;
    }

    case "BLOCK_ALLIES":
      return getLivingAllies(state).reduce(
        (current, { instanceId }) =>
          applyBlockToTarget(
            current,
            { type: "ally", instanceId },
            value,
            0,
            "player"
          ),
        state
      );

    case "BLOCK_IF_NO_ALLY":
      return getLivingAllies(state).length > 0
        ? state
        : gainBlock(state, value);

    case "ALLY_ACTS_OR_DRAW":
      return getLivingAllies(state).length > 0
        ? callAllyToAct(state, 0, rng)
        : drawCards(
            state,
            value,
            rng,
            "PLAYER",
            ctx.drawReason ?? "PLAYER_EFFECT_DRAW"
          );

    case "TRIGGER_BLEED":
      return targetId ? openWounds(state, targetId) : state;

    case "THORNS_IF_TARGET_WEAK": {
      const target = state.enemies.find(
        ({ instanceId }) => instanceId === targetId
      );
      return getBuffStacks(target?.buffs ?? [], "WEAK") > 0
        ? {
            ...state,
            player: {
              ...state.player,
              buffs: applyBuff(state.player.buffs, "THORNS", value),
            },
          }
        : state;
    }

    case "OFFER_CHEAPEST_DISCARD": {
      const offered = findCheapestDiscard(state);
      if (!offered) return state;
      return {
        ...state,
        discardPile: state.discardPile.filter((card) => card !== offered),
        exhaustPile: [...state.exhaustPile, offered],
        player: { ...state.player, strength: state.player.strength + value },
      };
    }
  }
}
