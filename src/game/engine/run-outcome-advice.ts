import { histoireDefinitions } from "../data/histoires";
import type { Histoire } from "../schemas/meta";
import type { RunState } from "../schemas/run-state";
import { getRemainingStartMerchantResources } from "./merchant";
import { getStoryBonusGain, isReducedByCap, planStoryPayment } from "./meta";

/** Below this share of max HP, a lost fight was already in danger at the start. */
const LOW_ENTRY_HP_RATIO = 0.5;

export type DefeatHint =
  | {
      kind: "LOW_ENTRY_HP";
      percent: number;
      /** An elite was fought on this floor, or won this very fight. */
      foughtElite: boolean;
    }
  | { kind: "UNUSED_ITEMS"; count: number };

export interface DefeatCause {
  /** Definition ids of the enemies still standing, one per enemy. */
  enemyIds: string[];
  turn: number;
  entryHp: number;
  maxHp: number;
  hints: DefeatHint[];
}

/** What ended the run, from facts of the lost fight only. */
export function getDefeatCause(
  state: Pick<
    RunState,
    "combat" | "usableItems" | "playerCurrentHp" | "playerMaxHp" | "map"
  >
): DefeatCause | null {
  const combat = state.combat;
  if (combat?.phase !== "COMBAT_LOST") return null;

  const entryHp = combat.analyticsStartHp ?? state.playerCurrentHp;
  // Relics may raise max HP for the fight only: compare what was known before it.
  const maxHp = Math.max(1, state.playerMaxHp);
  const hints: DefeatHint[] = [];
  if (entryHp / maxHp < LOW_ENTRY_HP_RATIO) {
    hints.push({
      kind: "LOW_ENTRY_HP",
      percent: Math.max(1, Math.round((100 * entryHp) / maxHp)),
      foughtElite:
        combat.enemies.some((enemy) => enemy.isElite) ||
        state.map.flat().some((room) => room.completed && room.isElite),
    });
  }
  const unusedItems = state.usableItems?.length ?? 0;
  if (unusedItems > 0) hints.push({ kind: "UNUSED_ITEMS", count: unusedItems });

  return {
    enemyIds: combat.enemies
      .filter((enemy) => enemy.currentHp > 0)
      .map((enemy) => enemy.definitionId),
    turn: Math.max(1, combat.turnNumber),
    entryHp,
    maxHp,
    hints,
  };
}

export interface StoryGoal {
  story: Histoire;
  /** The resource it lacks most, and how much; none once it can be exchanged. */
  missing: { resource: string; amount: number } | null;
}

export interface StoryOutlook {
  /** Stories paid with their own resources, cheapest first. */
  affordable: Histoire[];
  /** The one closest to being bought, when none is affordable. */
  next: StoryGoal | null;
}

/**
 * What the account can buy once this run is credited. Stories that would add
 * nothing under the bonus caps, or only a part of their bonus, are left out.
 */
export function getStoryOutlook(
  state: RunState,
  creditedResources: Record<string, number>
): StoryOutlook {
  const owned = state.unlockedStoryIdsSnapshot ?? [];
  const balance = getRemainingStartMerchantResources(state);
  for (const [resource, amount] of Object.entries(creditedResources)) {
    balance[resource] = (balance[resource] ?? 0) + amount;
  }
  const cost = (story: Histoire) =>
    Object.values(story.cout).reduce((sum, amount) => sum + (amount ?? 0), 0);
  const getMissing = (story: Histoire) =>
    Object.entries(story.cout)
      .map(([resource, amount]) => ({
        resource,
        amount: (amount ?? 0) - (balance[resource] ?? 0),
      }))
      .filter(({ amount }) => amount > 0)
      .sort((a, b) => b.amount - a.amount);

  const isWorthIt = (story: Histoire) => {
    const gain = getStoryBonusGain(owned, story);
    return gain !== null && !isReducedByCap(story, gain);
  };

  const goals = histoireDefinitions
    .filter(
      (story) =>
        !owned.includes(story.id) &&
        story.prerequis.every((id) => owned.includes(id)) &&
        isWorthIt(story)
    )
    .map((story) => ({ story, missing: getMissing(story) }));
  const affordable = goals
    .filter(({ missing }) => missing.length === 0)
    .map(({ story }) => story)
    .sort((a, b) => cost(a) - cost(b));
  if (affordable.length > 0) return { affordable, next: null };

  const total = ({ missing }: (typeof goals)[number]) =>
    missing.reduce((sum, { amount }) => sum + amount, 0);
  const [closest] = goals.sort(
    (a, b) => total(a) - total(b) || cost(a.story) - cost(b.story)
  );
  if (!closest) return { affordable, next: null };
  return {
    affordable,
    next: {
      story: closest.story,
      missing: planStoryPayment(balance, closest.story.cout)
        ? null
        : closest.missing[0]!,
    },
  };
}
