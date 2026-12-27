import { describe, expect, it } from "vitest";
import { histoireDefinitions } from "@/game/data/histoires";
import { getStoryBonusGain } from "@/game/engine/meta";
import type { MetaProgress } from "@/game/schemas/meta";
import {
  getMissingResources,
  getSlotState,
  isWithinExchange,
  isWorthRestoring,
  leadsToBonus,
} from "./story-state";

const story = (id: string) => histoireDefinitions.find((h) => h.id === id)!;
const account = (
  unlockedStoryIds: string[],
  resources: Record<string, number> = {}
) => ({ unlockedStoryIds, resources }) as unknown as MetaProgress;
const RICH = Object.fromEntries(
  histoireDefinitions.flatMap((h) => Object.keys(h.cout)).map((k) => [k, 999])
);

describe("story state", () => {
  it("counts what is missing for each resource", () => {
    const target = histoireDefinitions.find(
      (h) => Object.keys(h.cout).length === 2
    )!;
    const [[first, cost], [second]] = Object.entries(target.cout) as [
      [string, number],
      [string, number],
    ];
    expect(
      getMissingResources(
        target,
        account([], { [first]: cost - 3, [second]: 999 })
      )
    ).toEqual([{ resource: first, amount: 3 }]);
    expect(getSlotState(target, account([], RICH))).toBe("LOCKED_PREREQS");
    expect(getSlotState(target, account(target.prerequis))).toBe(
      "LOCKED_RESOURCES"
    );
    expect(getSlotState(target, account(target.prerequis, RICH))).toBe(
      "AVAILABLE"
    );
  });

  it("counts a story paid with the resources of other realms", () => {
    const target = histoireDefinitions.find(
      (h) =>
        h.prerequis.length === 0 &&
        Object.keys(h.cout).length === 1 &&
        getStoryBonusGain([], h) !== null
    )!;
    const [[resource, cost]] = Object.entries(target.cout) as [
      [string, number],
    ];
    const other = Object.keys(RICH).find((key) => key !== resource)!;
    expect(isWithinExchange(target, account([], { [other]: 2 * cost }))).toBe(
      true
    );
    expect(
      isWithinExchange(target, account([], { [other]: 2 * cost - 1 }))
    ).toBe(false);
    // Already affordable: nothing to exchange.
    expect(isWithinExchange(target, account([], RICH))).toBe(false);
  });

  it("does not advertise a story that adds and opens nothing", () => {
    const all = histoireDefinitions.map((h) => h.id);
    const leaf = story("le_poeme_de_beowulf");
    const without = all.filter((id) => id !== leaf.id);
    expect(leadsToBonus(leaf, without, histoireDefinitions)).toBe(false);
    expect(getSlotState(leaf, account(without, RICH))).toBe("AVAILABLE");
    expect(
      isWorthRestoring(leaf, account(without, RICH), histoireDefinitions)
    ).toBe(false);
  });

  it("keeps a capped story that opens a useful one", () => {
    const edda = story("edda_des_berserkers");
    const progression = account(["livre_des_morts", "codex_fejerváry"], RICH);
    expect(getStoryBonusGain(progression.unlockedStoryIds, edda)).toBeNull();
    expect(isWorthRestoring(edda, progression, histoireDefinitions)).toBe(true);
  });
});
