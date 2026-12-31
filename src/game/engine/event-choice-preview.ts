import type { RunState } from "../schemas/run-state";
import { isEventChoiceAvailable, type EventChoice } from "./run-events";

export interface EventChoicePreview {
  /** Real HP change, already limited by the current and maximum HP. */
  hp: number;
  /** HP left after the choice, null when the choice is out of reach. */
  hpAfter: number | null;
  /** The HP asked for, when the hero has too few: the choice leaves 1 HP. */
  fullHpCost: number | null;
  /**
   * Current HP rises by the same amount when no HP is paid. When it is lost,
   * the HP above the new maximum belong to this price, not to `hp`.
   */
  maxHp: number;
  gold: number;
  relics: number;
  allies: number;
  /** Cards put in the deck by the choice itself, not those picked afterwards. */
  addedCards: Array<{ definitionId: string; count: number }>;
  /** Answer to the Erased Scribe: 1 weakens the last boss, -1 strengthens it. */
  scribeResponse: number;
}

export type EventChoiceBlock = "gold" | "deck" | "hp" | "other";

/**
 * Play a choice on the current run without committing it. Event effects are
 * pure and draw nothing at random, so what is shown is what will happen.
 */
export function previewEventChoice(
  state: RunState,
  choice: EventChoice
): EventChoicePreview {
  // A choice out of reach still shows its full price.
  const available = isEventChoiceAvailable(state, choice);
  const base: RunState = {
    ...state,
    scribeAttitude: state.scribeAttitude ?? 0,
    scribeChoices: state.scribeChoices ?? {},
    ...(available
      ? {}
      : {
          playerCurrentHp: state.playerMaxHp,
          gold: Math.max(state.gold, choice.goldCost ?? 0),
        }),
  };
  const next = choice.apply(base);
  const maxHp = next.playerMaxHp - base.playerMaxHp;
  const hp =
    next.playerCurrentHp - Math.min(base.playerCurrentHp, next.playerMaxHp);
  const healthy = choice.apply({ ...base, playerCurrentHp: base.playerMaxHp });
  const fullHpCost =
    base.playerMaxHp + Math.min(0, maxHp) - healthy.playerCurrentHp;
  const counts = new Map<string, number>();
  const known = new Set(base.deck.map((card) => card.instanceId));
  for (const card of next.deck) {
    if (known.has(card.instanceId)) continue;
    counts.set(card.definitionId, (counts.get(card.definitionId) ?? 0) + 1);
  }
  return {
    hp,
    fullHpCost: hp < 0 && fullHpCost > -hp ? fullHpCost : null,
    hpAfter: available ? next.playerCurrentHp : null,
    maxHp,
    gold: next.gold - base.gold,
    relics: next.relicIds.length - base.relicIds.length,
    allies: next.allyIds.length - base.allyIds.length,
    addedCards: [...counts].map(([definitionId, count]) => ({
      definitionId,
      count,
    })),
    scribeResponse: next.scribeAttitude - base.scribeAttitude,
  };
}

/** Why a choice is closed, so that the screen can say it. */
export function getEventChoiceBlock(
  state: RunState,
  choice: EventChoice
): EventChoiceBlock | null {
  if (isEventChoiceAvailable(state, choice)) return null;
  if ((choice.goldCost ?? 0) > state.gold) return "gold";
  if (choice.requiresPurge && state.deck.length <= 1) return "deck";
  const healthy = { ...state, playerCurrentHp: state.playerMaxHp };
  return isEventChoiceAvailable(healthy, choice) ? "hp" : "other";
}
