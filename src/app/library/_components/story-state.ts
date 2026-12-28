import {
  getStoryBonusGain,
  planStoryPayment,
  type StoryPayment,
} from "@/game/engine/meta";
import type { Histoire, MetaProgress } from "@/game/schemas/meta";
import type { SlotState } from "./constants";

export function getSlotState(
  histoire: Histoire,
  progression: MetaProgress
): SlotState {
  if (progression.unlockedStoryIds.includes(histoire.id)) return "UNLOCKED";
  const prereqsMet = histoire.prerequis.every((id) =>
    progression.unlockedStoryIds.includes(id)
  );
  if (!prereqsMet) return "LOCKED_PREREQS";
  return getMissingResources(histoire, progression).length === 0
    ? "AVAILABLE"
    : "LOCKED_RESOURCES";
}

/** The stories to restore first, those already restored left out. */
export function getMissingPrerequisites(
  histoire: Histoire,
  progression: MetaProgress,
  histoires: Histoire[]
): Histoire[] {
  return histoires.filter(
    ({ id }) =>
      histoire.prerequis.includes(id) &&
      !progression.unlockedStoryIds.includes(id)
  );
}

export function getMissingResources(
  histoire: Histoire,
  progression: MetaProgress
): Array<{ resource: string; amount: number }> {
  return Object.entries(histoire.cout)
    .map(([resource, cost]) => ({
      resource,
      amount: (cost as number) - (progression.resources[resource] ?? 0),
    }))
    .filter(({ amount }) => amount > 0);
}

/** The payment that makes up for missing resources with those of other realms. */
export function getStoryExchange(
  histoire: Histoire,
  progression: MetaProgress
): StoryPayment | null {
  return getSlotState(histoire, progression) === "LOCKED_RESOURCES"
    ? planStoryPayment(progression.resources, histoire.cout)
    : null;
}

/** True when a story further down this branch would still add a bonus. */
export function leadsToBonus(
  histoire: Histoire,
  unlockedStoryIds: string[],
  histoires: Histoire[]
): boolean {
  return histoires.some(
    (next) =>
      next.prerequis.includes(histoire.id) &&
      !unlockedStoryIds.includes(next.id) &&
      (getStoryBonusGain(unlockedStoryIds, next) !== null ||
        leadsToBonus(next, unlockedStoryIds, histoires))
  );
}

/** Missing resources can be exchanged, and the story itself adds a bonus. */
export function isWithinExchange(
  histoire: Histoire,
  progression: MetaProgress
): boolean {
  return (
    getStoryBonusGain(progression.unlockedStoryIds, histoire) !== null &&
    getStoryExchange(histoire, progression) !== null
  );
}

/** Affordable now, and worth the resources: by itself or for what it opens. */
export function isWorthRestoring(
  histoire: Histoire,
  progression: MetaProgress,
  histoires: Histoire[]
): boolean {
  return (
    getSlotState(histoire, progression) === "AVAILABLE" &&
    (getStoryBonusGain(progression.unlockedStoryIds, histoire) !== null ||
      leadsToBonus(histoire, progression.unlockedStoryIds, histoires))
  );
}
