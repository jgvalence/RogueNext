import { histoireDefinitions } from "../data/histoires";
import type { Histoire } from "../schemas/meta";
import type { RunState } from "../schemas/run-state";
import { getRemainingStartMerchantResources } from "./merchant";
import { getStoryBonusGain } from "./meta";

/** Below this share of max HP, a lost fight was already in danger at the start. */
const LOW_ENTRY_HP_RATIO = 0.5;

export type DefeatHint =
  | { kind: "LOW_ENTRY_HP"; percent: number }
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
    "combat" | "usableItems" | "playerCurrentHp" | "playerMaxHp"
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

/**
 * Stories the account can buy once this run is credited, cheapest first.
 * Stories that would add nothing under the bonus caps are left out.
 */
export function getAffordableStories(
  state: RunState,
  creditedResources: Record<string, number>
): Histoire[] {
  const owned = state.unlockedStoryIdsSnapshot ?? [];
  const balance = getRemainingStartMerchantResources(state);
  for (const [resource, amount] of Object.entries(creditedResources)) {
    balance[resource] = (balance[resource] ?? 0) + amount;
  }
  const cost = (story: Histoire) =>
    Object.values(story.cout).reduce((sum, amount) => sum + (amount ?? 0), 0);

  return histoireDefinitions
    .filter(
      (story) =>
        !owned.includes(story.id) &&
        story.prerequis.every((id) => owned.includes(id)) &&
        Object.entries(story.cout).every(
          ([resource, amount]) => (balance[resource] ?? 0) >= (amount ?? 0)
        ) &&
        getStoryBonusGain(owned, story) !== null
    )
    .sort((a, b) => cost(a) - cost(b));
}
