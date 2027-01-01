import type { CardDefinition, CardInstance } from "../src/game/schemas/cards";
import type { CombatState } from "../src/game/schemas/combat-state";
import type {
  AllyDefinition,
  EnemyDefinition,
  RewriteWord,
} from "../src/game/schemas/entities";
import type { InkPowerType } from "../src/game/schemas/enums";
import { getBuffStacks } from "../src/game/engine/buffs";
import {
  canPlayCard,
  canPlayCardInked,
  playCard,
} from "../src/game/engine/cards";
import { checkCombatEnd } from "../src/game/engine/combat";
import { resolveHandDiscard } from "../src/game/engine/creature-effects";
import { forecastEnemyTurn } from "../src/game/engine/enemy-turn-forecast";
import { computeIncomingDamage } from "../src/game/engine/incoming-damage";
import { applyInkPower, canUseInkPower } from "../src/game/engine/ink";
import { getRewriteOptions } from "../src/game/engine/intent-rewrite";
import { rewriteIntent } from "../src/game/engine/rewrite-action";
import { createRNG } from "../src/game/engine/rng";
import { getObservedCombat } from "./simulation-combat-policy";
import {
  DRAFT_SAMPLE,
  scorePowersPlayed,
  scoreSetups,
} from "./simulation-lasting-powers";
import { getUsualCost, getWorstCard } from "./simulation-policy";

/**
 * Plays a whole turn in its head before the first card, as a player does:
 * Vulnerable, then Strength or Block, then the big inked attack. The one-step
 * pilot of simulation-combat-policy.ts never saw such a sequence.
 *
 * It only knows what the screen shows: hidden intents are guessed, and the
 * draw pile is shuffled again before each plan.
 */
export type PlannedAction =
  | {
      kind: "card";
      instanceId: string;
      targetId: string | null;
      useInked: boolean;
    }
  | { kind: "power"; power: InkPowerType; targetId: string | null }
  | {
      kind: "rewrite";
      enemyInstanceId: string;
      word: RewriteWord;
      targetId?: string;
    };

export interface TurnPlannerData {
  cards: Map<string, CardDefinition>;
  enemies: Map<string, EnemyDefinition>;
  allies: Map<string, AllyDefinition>;
  powers: InkPowerType[];
  relicIds: string[];
}

const BEAM_WIDTH = 8;
const MAX_ACTIONS = 12;
const WIN = 10000;
/** One HP saved is worth more than one HP taken from an enemy. */
const HP_WEIGHT = 1.8;
const LOW_HP_WEIGHT = 3;
const KILL = 10;
const INK = 1.7;
/** Once per fight: worth keeping for a turn that needs it. */
const REWRITE_COST = 5;

const POWERS_ON_DISCARD: ReadonlySet<InkPowerType> = new Set([
  "INDEX",
  "REWRITE",
]);
const POWERS_ON_ENEMY: ReadonlySet<InkPowerType> = new Set([
  "SAIGNEMENT",
  "GRISGRIS",
  "SILENCE",
]);

/** What the turn has changed, apart from the blows still to come. */
function scoreBoard(
  before: CombatState,
  after: CombatState,
  cards: Map<string, CardDefinition>,
  hpWeight: number
): number {
  let score = after.phase === "COMBAT_WON" ? WIN : 0;
  score += (after.player.currentHp - before.player.currentHp) * hpWeight;
  for (const enemy of before.enemies) {
    if (enemy.currentHp <= 0) continue;
    const next = after.enemies.find((e) => e.instanceId === enemy.instanceId);
    const left = Math.max(0, next?.currentHp ?? 0);
    score += Math.max(0, enemy.currentHp - left);
    if (!next || left <= 0) {
      score += KILL;
      continue;
    }
    // Breaking the soul of the Herald saves its next recovery.
    score +=
      (enemy.mechanicFlags?.soulHeal ?? 0) -
      (next.mechanicFlags?.soulHeal ?? 0);
    for (const type of ["POISON", "BLEED"] as const) {
      const gained =
        getBuffStacks(next.buffs, type) - getBuffStacks(enemy.buffs, type);
      score += Math.min(left, Math.max(0, gained) * 2.2);
    }
    // Only the turns after this one: today's effect is already in the damage.
    for (const [type, value] of [
      ["VULNERABLE", 5],
      ["WEAK", 3],
    ] as const) {
      const turns = (buffs: typeof next.buffs) => {
        const buff = buffs.find((b) => b.type === type);
        return buff ? Math.min(3, (buff.duration ?? 4) - 1) : 0;
      };
      score +=
        Math.max(0, turns(next.buffs) - turns(enemy.buffs)) *
        Math.min(value, left / 6);
    }
  }
  const { player } = after;
  score += (player.strength - before.player.strength) * 5;
  score += (player.focus - before.player.focus) * 4;
  score += (player.inkCurrent - before.player.inkCurrent) * INK;
  score +=
    (getBuffStacks(player.buffs, "THORNS") -
      getBuffStacks(before.player.buffs, "THORNS")) *
    3;
  score -=
    ((after.pendingEnergyDebt ?? 0) - (before.pendingEnergyDebt ?? 0)) * 7;
  // Lasting powers are worth more than what they do this turn.
  return (
    score + scorePowersPlayed(before, after, cards) + scoreSetups(before, after)
  );
}

function getHpWeight({ player }: CombatState): number {
  return player.currentHp < player.maxHp * 0.4 ? LOW_HP_WEIGHT : HP_WEIGHT;
}

function scoreLoss(state: CombatState, hpLoss: number, hpWeight: number) {
  return hpLoss >= state.player.currentHp ? -WIN / 2 : -hpLoss * hpWeight;
}

/** The value of a turn that stops here: the engine plays what follows. */
function scoreEnd(
  before: CombatState,
  after: CombatState,
  data: TurnPlannerData,
  hpWeight: number
): number {
  const score = scoreBoard(before, after, data.cards, hpWeight);
  if (after.phase === "COMBAT_WON") return score;
  const { player } = forecastEnemyTurn({
    combat: after,
    relicIds: data.relicIds,
    enemyDefs: data.enemies,
    allyDefs: data.allies,
  });
  return score + scoreLoss(after, player.hpLoss, hpWeight);
}

/** Keeps in the search the setups whose value is still to come this turn. */
function scorePromise(
  before: CombatState,
  after: CombatState,
  data: TurnPlannerData,
  hpWeight: number
): number {
  const score = scoreBoard(before, after, data.cards, hpWeight);
  if (after.phase === "COMBAT_WON") return score;
  const { hpLoss } = computeIncomingDamage(after, data.enemies).player;
  const { energyCurrent, strength, block } = after.player;
  const playable = after.hand.filter((card) =>
    canPlayCard(after, card.instanceId, data.cards)
  );
  if (playable.length === 0) return score + scoreLoss(after, hpLoss, hpWeight);
  const isVulnerable = after.enemies.some(
    (enemy) =>
      enemy.currentHp > 0 && getBuffStacks(enemy.buffs, "VULNERABLE") > 0
  );
  const usesBlock = playable.some(({ definitionId }) => {
    const def = data.cards.get(definitionId);
    return [
      ...(def?.effects ?? []),
      ...(def?.inkedVariant?.effects ?? []),
    ].some(({ type }) => type === "DAMAGE_EQUAL_BLOCK");
  });
  return (
    score +
    scoreLoss(after, hpLoss, hpWeight) +
    energyCurrent * (6 + (isVulnerable ? 4 : 0) + Math.min(6, strength)) +
    (usesBlock ? block * 0.8 : 0) +
    after.player.inkCurrent
  );
}

function getActions(
  state: CombatState,
  data: TurnPlannerData
): PlannedAction[] {
  const living = state.enemies.filter((enemy) => enemy.currentHp > 0);
  const actions: PlannedAction[] = [];
  const seen = new Set<string>();
  for (const card of state.hand) {
    const def = data.cards.get(card.definitionId);
    if (!def || !canPlayCard(state, card.instanceId, data.cards)) continue;
    // Two identical cards lead to the same turn.
    const twin = `${card.definitionId}:${card.upgraded}:${card.upgradeBranch ?? ""}`;
    if (seen.has(twin)) continue;
    seen.add(twin);
    const getTargets = (targeting: CardDefinition["targeting"]) =>
      targeting === "SINGLE_ENEMY"
        ? living.map((enemy) => enemy.instanceId)
        : targeting === "SINGLE_ALLY"
          ? state.allies
              .filter((ally) => ally.currentHp > 0)
              .map((ally) => ally.instanceId)
          : [null];
    const { instanceId } = card;
    for (const targetId of getTargets(def.targeting))
      actions.push({ kind: "card", instanceId, targetId, useInked: false });
    if (!canPlayCardInked(state, instanceId, data.cards)) continue;
    for (const targetId of getTargets(
      def.inkedVariant?.targeting ?? def.targeting
    ))
      actions.push({ kind: "card", instanceId, targetId, useInked: true });
  }
  for (const power of data.powers) {
    if (!canUseInkPower(state, power)) continue;
    if (
      power === "PACTE_SANG" &&
      state.player.currentHp <= state.player.maxHp * 0.5
    )
      continue;
    const targets = POWERS_ON_DISCARD.has(power)
      ? state.discardPile.map((card) => card.instanceId)
      : POWERS_ON_ENEMY.has(power)
        ? living.map((enemy) => enemy.instanceId)
        : [null];
    for (const targetId of targets)
      actions.push({ kind: "power", power, targetId });
  }
  for (const enemy of living)
    for (const option of getRewriteOptions(
      state,
      enemy,
      data.enemies.get(enemy.definitionId)
    )) {
      if (option.obstacle) continue;
      const targets = option.targetIds.length ? option.targetIds : [undefined];
      for (const targetId of targets)
        actions.push({
          kind: "rewrite",
          enemyInstanceId: enemy.instanceId,
          word: option.word,
          targetId,
        });
    }
  return actions;
}

function play(
  state: CombatState,
  action: PlannedAction,
  data: TurnPlannerData
): CombatState {
  const rng = createRNG(`plan-${state.turnNumber}`);
  switch (action.kind) {
    case "card": {
      const played = playCard(
        state,
        action.instanceId,
        action.targetId,
        action.useInked,
        data.cards,
        rng
      );
      return checkCombatEnd(
        played.pendingHandDiscard
          ? resolveHandDiscard(
              played,
              getWorstCard(played.hand, data.cards).instanceId
            )
          : played
      );
    }
    case "power":
      return checkCombatEnd(
        applyInkPower(state, action.power, action.targetId, data.cards, rng)
      );
    case "rewrite":
      return rewriteIntent(
        state,
        data.enemies,
        action.enemyInstanceId,
        action.word,
        action.targetId
      );
  }
}

/** Two orders of the same cards often meet: explore the position once. */
function getPositionKey(state: CombatState): string {
  const { player, hand, enemies, allies } = state;
  return JSON.stringify([
    state.nextCardDoubleDamage,
    state.pendingEnergyDebt,
    state.usedInkPowersThisTurn,
    state.relicCounters,
    player.energyCurrent,
    player.inkCurrent,
    player.block,
    player.strength,
    player.focus,
    player.currentHp,
    hand.map((card: CardInstance) => card.definitionId + card.upgraded).sort(),
    enemies.map((e) => [
      e.currentHp,
      e.block,
      e.rewrite?.word,
      e.buffs.map((b) => [b.type, b.stacks, b.duration]),
      e.mechanicFlags,
    ]),
    allies.map((ally) => [ally.currentHp, ally.block, ally.intentIndex]),
  ]);
}

/** The next action of the best turn found, or null to end the turn. */
export function planNextAction(
  state: CombatState,
  data: TurnPlannerData
): PlannedAction | null {
  const observed = getObservedCombat(state, data.enemies);
  const start: CombatState = {
    ...observed,
    drawPile: createRNG(`plan-draw-${state.turnNumber}`).shuffle([
      ...observed.drawPile,
    ]),
  };
  const hpWeight = getHpWeight(start);
  let best = {
    score: scoreEnd(start, start, data, hpWeight),
    first: null as PlannedAction | null,
  };
  let frontier = [{ state: start, first: null as PlannedAction | null }];
  const known = new Set([getPositionKey(start)]);
  for (let depth = 0; depth < MAX_ACTIONS && frontier.length > 0; depth += 1) {
    const reached: {
      state: CombatState;
      first: PlannedAction;
      promise: number;
      cost: number;
    }[] = [];
    for (const node of frontier)
      for (const action of getActions(node.state, data)) {
        const next = play(node.state, action, data);
        if (next === node.state || next.phase === "COMBAT_LOST") continue;
        const key = getPositionKey(next);
        if (known.has(key)) continue;
        known.add(key);
        const cost = action.kind === "rewrite" ? REWRITE_COST : 0;
        reached.push({
          state: next,
          first: node.first ?? action,
          promise: scorePromise(start, next, data, hpWeight) - cost,
          cost,
        });
      }
    reached.sort((a, b) => b.promise - a.promise);
    frontier = [];
    for (const node of reached.slice(0, BEAM_WIDTH)) {
      const score = scoreEnd(start, node.state, data, hpWeight) - node.cost;
      if (score > best.score + 0.01) best = { score, first: node.first };
      if (
        node.state.phase !== "COMBAT_WON" &&
        (node.state.pendingHandOverflowExhaust ?? 0) === 0
      )
        frontier.push(node);
    }
  }
  return best.first;
}

const SAMPLE_ENERGY = 3;
/** Middle of a fight: three realms visited, and 1 Energy borrowed. */
const SAMPLE_COUNTERS = {
  [DRAFT_SAMPLE]: 1,
  "realm_played:GREEK": 1,
  "realm_played:VIKING": 1,
  "realm_played:AZTEC": 1,
  power_turn_energy_borrowed: 1,
};
const measuredCards = new Map<string, number>();

/**
 * What a card really does in an ordinary fight, inked half of the time. The
 * draft of the one-step pilot only read the plain version of a card.
 */
export function measureCard(
  card: CardDefinition,
  sample: CombatState,
  data: TurnPlannerData,
  version = "base"
): number {
  const measuredKey = `${card.id}:${version}`;
  const known = measuredCards.get(measuredKey);
  if (known !== undefined) return known;
  const cards = new Map(data.cards).set(card.id, card);
  const energy = Math.max(SAMPLE_ENERGY, card.energyCost);
  const state: CombatState = {
    ...sample,
    player: {
      ...sample.player,
      energyCurrent: energy,
      inkCurrent: 3,
      block: 6,
      strength: 1,
    },
    relicCounters: { ...sample.relicCounters, ...SAMPLE_COUNTERS },
    enemies: sample.enemies.map((enemy, index) => ({
      ...enemy,
      currentHp: 60,
      maxHp: 60,
      block: 0,
      buffs:
        index === 0 ? [{ type: "VULNERABLE", stacks: 1, duration: 2 }] : [],
    })),
    hand: [
      { instanceId: "measured", definitionId: card.id, upgraded: false },
      { instanceId: "other", definitionId: "defend", upgraded: true },
      { instanceId: "last", definitionId: "strike", upgraded: false },
    ],
  };
  const target = state.enemies[0]!.instanceId;
  const value = (useInked: boolean) => {
    const after = play(
      state,
      { kind: "card", instanceId: "measured", targetId: target, useInked },
      { ...data, cards }
    );
    if (after === state) return -Infinity;
    const drawn = after.hand.length - (state.hand.length - 1);
    const { hpLoss } = computeIncomingDamage(after, data.enemies).player;
    return (
      scoreBoard(state, after, cards, HP_WEIGHT) -
      hpLoss * HP_WEIGHT +
      Math.max(0, drawn) * 4 -
      (energy -
        after.player.energyCurrent -
        (card.energyCost - getUsualCost(card))) *
        7
    );
  };
  const nothing =
    -computeIncomingDamage(state, data.enemies).player.hpLoss * HP_WEIGHT;
  const plain = value(false);
  const inked = card.inkedVariant ? value(true) : -Infinity;
  const score = Math.max(plain, (plain + inked) / 2) - nothing;
  measuredCards.set(measuredKey, score);
  return score;
}
