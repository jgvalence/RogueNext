import { describe, expect, it } from "vitest";
import { histoireDefinitions } from "@/game/data/histoires";
import type { MetaProgress } from "@/game/schemas/meta";
import {
  getMissingResources,
  getSlotState,
  getStoryExchange,
} from "./story-state";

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
      (h) => h.prerequis.length === 0 && Object.keys(h.cout).length === 1
    )!;
    const [[resource, cost]] = Object.entries(target.cout) as [
      [string, number],
    ];
    const other = Object.keys(RICH).find((key) => key !== resource)!;
    expect(
      getStoryExchange(target, account([], { [other]: 2 * cost }))
    ).not.toBeNull();
    expect(
      getStoryExchange(target, account([], { [other]: 2 * cost - 1 }))
    ).toBeNull();
    // Already affordable: nothing to exchange.
    expect(getStoryExchange(target, account([], RICH))).toBeNull();
  });
});
