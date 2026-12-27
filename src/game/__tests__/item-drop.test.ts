import { describe, expect, it } from "vitest";
import { resolveItemDrop } from "@/game/engine/items";
import { createRNG } from "@/game/engine/rng";
import { completeCombat } from "@/game/engine/run";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";

const CORK = "quartermaster_cork";
const bag = (size: number) =>
  Array.from({ length: size }, (_, index) => ({
    instanceId: `i${index}`,
    definitionId: "potion_heal",
  }));

describe("the item found after a fight", () => {
  it("is the one that dropped, or the one a relic guarantees", () => {
    const run = makeTestRunState({ relicIds: [] });
    const rng = createRNG("drop");
    expect(resolveItemDrop(run, "potion_energy", rng)).toBe("potion_energy");
    expect(resolveItemDrop(run, null, rng)).toBeNull();
    expect(resolveItemDrop({ ...run, relicIds: [CORK] }, null, rng)).toMatch(
      /\w/
    );
  });

  it("is not announced when the bag has no room for it", () => {
    const run = makeTestRunState({
      relicIds: [CORK],
      usableItems: bag(3),
      usableItemCapacity: 3,
    });
    expect(resolveItemDrop(run, "potion_energy", createRNG("a"))).toBeNull();
    expect(resolveItemDrop(run, null, createRNG("a"))).toBeNull();
  });

  it("is exactly the one the player receives", () => {
    const run = makeTestRunState({ relicIds: [CORK] });
    const won = makeTestCombat({ phase: "COMBAT_WON" });
    const announced = resolveItemDrop(run, null, createRNG("cork"));
    const after = completeCombat(
      run,
      won,
      0,
      createRNG("other"),
      undefined,
      undefined,
      undefined,
      announced
    );
    expect(after.usableItems.map((item) => item.definitionId)).toEqual([
      announced,
    ]);
  });
});
