import type { CombatState } from "../../schemas/combat-state";
import type { CardInstance } from "../../schemas/cards";
import type { EnemyState } from "../../schemas/entities";
import { buildCardDefsMap } from "../../data";
import { CENSOR_ID } from "../../data/censor";
import { getBuffStacks } from "../buffs";
import { getDeckArchetypeCounts } from "../card-archetypes";
import { PHASE_GATE_FLAG } from "../damage";
import { alive, flag, setFlags, updateElite } from "./shared";
import { MISBOUND_LEVEL, sewStoriesBack } from "./the-misbound";
import type { EliteRule } from "./types";

/*
 * The Censor was an Archivist too: he copies what the hero does best. A copy
 * never switches a deck off, it grows with it. He reads the deck first, then
 * judges the fight itself, and at last erases every card played.
 */

/** Saved by position (`copy1`, `copy2`): add new styles at the end. */
export const CENSOR_STYLES = [
  "BLOCK",
  "STRENGTH",
  "POISON",
  "BLEED",
  "INK",
  "DRAW",
  "EXHAUST",
] as const;
export type CensorStyle = (typeof CENSOR_STYLES)[number];

/**
 * Share of a winning deck that belongs to each style, and how much it varies:
 * 1,512 simulated victories from D1 to D5, December 31, 2026.
 */
const USUAL_SHARE: Record<CensorStyle, { mean: number; spread: number }> = {
  BLOCK: { mean: 0.227, spread: 0.072 },
  STRENGTH: { mean: 0.08, spread: 0.069 },
  POISON: { mean: 0.162, spread: 0.122 },
  BLEED: { mean: 0.154, spread: 0.094 },
  INK: { mean: 0.24, spread: 0.097 },
  DRAW: { mean: 0.181, spread: 0.091 },
  EXHAUST: { mean: 0.11, spread: 0.067 },
};

interface Copy {
  /** What the copy gives him for each unit of the hero. */
  rate: number;
  /** `hit`: damage of each of his blows. `guard`: Block after his action. */
  gives: "hit" | "guard";
  /** What a hero of this style usually does in a turn, or has. */
  usual: number;
}
const COPIES: Record<CensorStyle, Copy> = {
  BLOCK: { rate: 0.35, gives: "hit", usual: 16 },
  STRENGTH: { rate: 0.4, gives: "hit", usual: 9 },
  POISON: { rate: 0.3, gives: "hit", usual: 30 },
  BLEED: { rate: 0.4, gives: "hit", usual: 14 },
  INK: { rate: 3, gives: "hit", usual: 3.5 },
  DRAW: { rate: 6, gives: "guard", usual: 2 },
  EXHAUST: { rate: 1, gives: "hit", usual: 3 },
};
/**
 * HP and damage by difficulty, so that the last fight stays as hard for the
 * decks that win in D5 as for those that win in D1. There, what he becomes once
 * he has fallen makes the difference: see `the-misbound.ts`.
 */
const LEVEL_STRENGTH = [1, 1, 0.95, 0.95, 1, 1];

/** Damage each card erased adds to his blows, in his last phase. */
const ERASED_DAMAGE = 1;

export const CENSOR_LAST_PHASE = 3;

/** The style that stands out the most, compared with the usual deck. */
export function readDeckStyle(deck: readonly CardInstance[]): CensorStyle {
  const counts = getDeckArchetypeCounts([...deck], buildCardDefsMap());
  const standsOut = (style: CensorStyle) => {
    const { mean, spread } = USUAL_SHARE[style];
    const share = (counts[style] ?? 0) / Math.max(1, deck.length);
    return (share - mean) / spread;
  };
  return CENSOR_STYLES.reduce((best, style) =>
    standsOut(style) > standsOut(best) ? style : best
  );
}

const indexOf = (style: CensorStyle) => CENSOR_STYLES.indexOf(style) + 1;
/** The styles he copies now: none any more in his last phase. */
const copied = (enemy: EnemyState): CensorStyle[] =>
  flag(enemy, "censorPhase") >= CENSOR_LAST_PHASE
    ? []
    : [flag(enemy, "copy1"), flag(enemy, "copy2")].flatMap(
        (index) => CENSOR_STYLES[index - 1] ?? []
      );

/**
 * What the hero has done of this style since the turn started; for Strength,
 * Poison, Bleed and exhausted cards, what there is now.
 */
function getAmount(
  state: CombatState,
  enemy: EnemyState,
  style: CensorStyle
): number {
  const since = (now: number, mark: string) =>
    Math.max(0, now - flag(enemy, mark));
  switch (style) {
    case "BLOCK":
      return flag(enemy, "blockGained");
    case "STRENGTH":
      return Math.max(0, state.player.strength);
    case "POISON":
    case "BLEED":
      return getBuffStacks(enemy.buffs, style);
    case "INK":
      return since(state.analyticsInkSpent ?? 0, "inkAtTurn");
    case "DRAW":
      return since(state.relicCounters?.turn_drawn_count ?? 0, "drawnAtTurn");
    case "EXHAUST":
      return state.exhaustPile.length;
  }
}

const getCopyValue = (
  state: CombatState,
  enemy: EnemyState,
  style: CensorStyle
) => Math.floor(getAmount(state, enemy, style) * COPIES[style].rate);

const sumOf = (
  state: CombatState,
  enemy: EnemyState,
  gives: Copy["gives"]
): number =>
  copied(enemy)
    .filter((style) => COPIES[style].gives === gives)
    .reduce((sum, style) => sum + getCopyValue(state, enemy, style), 0);

/** What the hero has leaned on the most since the fight started. */
const judge = (enemy: EnemyState): CensorStyle =>
  CENSOR_STYLES.filter(
    (style) => indexOf(style) !== flag(enemy, "copy1")
  ).reduce((best, style) =>
    flag(enemy, `done_${style}`) / COPIES[style].usual >
    flag(enemy, `done_${best}`) / COPIES[best].usual
      ? style
      : best
  );

/** HP at which the next phase starts; no blow goes further before it does. */
export const getCensorPhaseHp = (enemy: EnemyState, phase: number) =>
  Math.floor((enemy.maxHp * (CENSOR_LAST_PHASE - phase)) / CENSOR_LAST_PHASE);

function enterNextPhase(state: CombatState, enemy: EnemyState): CombatState {
  const phase = flag(enemy, "censorPhase") + 1;
  if (
    phase > CENSOR_LAST_PHASE ||
    enemy.currentHp > getCensorPhaseHp(enemy, phase - 1)
  )
    return state;
  const next = getCensorPhaseHp(enemy, phase);
  return setFlags(state, enemy, {
    censorPhase: phase,
    [PHASE_GATE_FLAG]: enemy.currentHp > next ? next : 0,
    copy2: phase === 2 ? indexOf(judge(enemy)) : flag(enemy, "copy2"),
  });
}

/** In his last phase, a card played leaves the fight once it is put away. */
export function eraseCardPlayed(
  state: CombatState,
  cardInstanceId: string
): CombatState {
  const censor = state.enemies.find(
    (enemy) => flag(enemy, "censorPhase") >= CENSOR_LAST_PHASE && alive(enemy)
  );
  const isPlayed = (card: CardInstance) => card.instanceId === cardInstanceId;
  const piles = (["hand", "drawPile", "discardPile"] as const).filter((pile) =>
    state[pile].some(isPlayed)
  );
  if (!censor || piles.length === 0) return state;
  const erased = piles.flatMap((pile) => state[pile].filter(isPlayed));
  return piles.reduce(
    (current, pile) => ({
      ...current,
      [pile]: current[pile].filter((card) => !isPlayed(card)),
    }),
    setFlags(
      { ...state, erasedCards: [...(state.erasedCards ?? []), ...erased] },
      censor,
      { erased: flag(censor, "erased") + 1 }
    )
  );
}

/** He copies the hero's strongest styles, then erases the cards played. */
export const THE_CENSOR: EliteRule = {
  start: (state, enemy) => {
    const strength = LEVEL_STRENGTH[state.difficultyLevel ?? 0] ?? 1;
    const maxHp = Math.round(enemy.maxHp * strength);
    const ready = { ...enemy, maxHp, currentHp: maxHp };
    return setFlags(
      updateElite(
        {
          ...state,
          enemyDamageScale: (state.enemyDamageScale ?? 1) * strength,
        },
        enemy,
        () => ready
      ),
      ready,
      {
        censorPhase: 1,
        [PHASE_GATE_FLAG]: getCensorPhaseHp(ready, 1),
        copy1: indexOf(readDeckStyle([...state.hand, ...state.drawPile])),
      }
    );
  },
  turn: (state, enemy) => {
    const current = enterNextPhase(state, enemy);
    return setFlags(current, enemy, {
      blockSeen: current.player.block,
      blockGained: 0,
      inkAtTurn: current.analyticsInkSpent ?? 0,
      drawnAtTurn: current.relicCounters?.turn_drawn_count ?? 0,
    });
  },
  sync: (state, enemy) => {
    if (!alive(enemy))
      return (state.difficultyLevel ?? 0) >= MISBOUND_LEVEL
        ? sewStoriesBack(state, enemy)
        : state;
    if (state.phase !== "PLAYER_TURN") return state;
    const gained = Math.max(0, state.player.block - flag(enemy, "blockSeen"));
    const seen = {
      ...enemy,
      mechanicFlags: {
        ...enemy.mechanicFlags,
        blockSeen: state.player.block,
        blockGained: flag(enemy, "blockGained") + gained,
      },
    };
    return setFlags(state, enemy, {
      blockSeen: flag(seen, "blockSeen"),
      blockGained: flag(seen, "blockGained"),
      guard: sumOf(state, seen, "guard"),
    });
  },
  end: (state, enemy) =>
    setFlags(
      state,
      enemy,
      Object.fromEntries(
        CENSOR_STYLES.map((style) => [
          `done_${style}`,
          flag(enemy, `done_${style}`) + getAmount(state, enemy, style),
        ])
      )
    ),
  act: (state, enemy) =>
    updateElite(state, enemy, (e) => ({
      ...e,
      block: e.block + flag(e, "guard"),
      mechanicFlags: { ...e.mechanicFlags, guard: 0 },
    })),
  strike: (state, enemy) => ({
    hit: sumOf(state, enemy, "hit") + flag(enemy, "erased") * ERASED_DAMAGE,
  }),
  intent: (_, enemy) =>
    flag(enemy, "guard")
      ? [
          {
            source: "ability",
            type: "GAIN_BLOCK_SELF",
            value: flag(enemy, "guard"),
          },
        ]
      : [],
  // His copies have markers of their own, see `getCensorUiState`.
  badge: () => null,
};

export interface CensorUiState {
  phase: number;
  /** HP at which the next phase starts, null in the last one. */
  nextPhaseHp: number | null;
  erased: number;
  copies: Array<{
    style: CensorStyle;
    /** Given for each unit; below 1, the same as a share in percent. */
    rate: number;
    percent: number;
    value: number;
  }>;
}

export function getCensorUiState(
  state: CombatState,
  enemy: EnemyState
): CensorUiState | null {
  const phase = flag(enemy, "censorPhase");
  if (enemy.definitionId !== CENSOR_ID || !phase) return null;
  return {
    phase,
    nextPhaseHp:
      phase < CENSOR_LAST_PHASE ? getCensorPhaseHp(enemy, phase) : null,
    erased: flag(enemy, "erased"),
    copies: copied(enemy).map((style) => ({
      style,
      rate: COPIES[style].rate,
      percent: Math.round(COPIES[style].rate * 100),
      value: getCopyValue(state, enemy, style),
    })),
  };
}
