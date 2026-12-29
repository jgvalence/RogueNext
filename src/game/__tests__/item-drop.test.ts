import { describe, expect, it } from "vitest";
import { allCardDefinitions } from "@/game/data";
import { characterDefinitions } from "@/game/data/characters";
import { resolveItemDrop } from "@/game/engine/items";
import { generateShopInventory } from "@/game/engine/merchant";
import type { HeroKit } from "@/game/engine/relic-needs";
import { generateCombatRewards } from "@/game/engine/rewards";
import { createRNG } from "@/game/engine/rng";
import { canRelicStillServe } from "@/game/engine/relics";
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

describe("relics about potions", () => {
  const serves = (relicId: string, carried?: number, relicIds?: string[]) =>
    canRelicStillServe(relicId, {
      floor: 1,
      usableItems: carried === undefined ? undefined : bag(carried),
      relicIds,
    });

  it("are only offered to a hero who carries potions", () => {
    expect(serves("alchemists_bandolier", 0)).toBe(false);
    expect(serves("alchemists_bandolier", 1)).toBe(false);
    expect(serves("alchemists_bandolier", 2)).toBe(true);
    expect(serves("distillers_prism", 0)).toBe(false);
    expect(serves("distillers_prism", 1)).toBe(true);
  });

  it("stay on offer with the cork, which fills the bag, and at the merchant", () => {
    expect(serves("alchemists_bandolier", 0, [CORK])).toBe(true);
    expect(serves("distillers_prism", 0, [CORK])).toBe(true);
    // The merchant sells potions: he does not look into the bag.
    expect(serves("alchemists_bandolier")).toBe(true);
    expect(serves("phoenix_ash", 0)).toBe(true);
  });
});

describe("relics that feed on something", () => {
  const card = (definitionId: string) => ({
    instanceId: definitionId,
    definitionId,
    upgraded: false,
  });
  const starter = characterDefinitions
    .find(({ id }) => id === "scribe")!
    .starterDeckIds.map(card);
  const serves = (relicId: string, kit: Partial<HeroKit> = {}) =>
    canRelicStillServe(relicId, {
      floor: 1,
      deck: starter,
      characterId: "scribe",
      ...kit,
    });

  it("wait for a source of Thorns in the deck or among the relics", () => {
    expect(serves("celtic_grove_compass")).toBe(false);
    expect(serves("celtic_grove_compass", { relicIds: ["briar_codex"] })).toBe(
      true
    );
    const thorny = allCardDefinitions.find(({ effects }) =>
      effects.some(({ buff }) => buff === "THORNS")
    )!;
    expect(
      serves("celtic_grove_compass", { deck: [...starter, card(thorny.id)] })
    ).toBe(true);
  });

  it("count the ink powers of the hero and the allies", () => {
    expect(serves("venom_grimoire")).toBe(false);
    expect(serves("venom_grimoire", { characterId: "griot" })).toBe(true);
    expect(serves("venom_grimoire", { allyIds: ["venom_familiar"] })).toBe(
      true
    );
    expect(serves("hemorrhage_codex")).toBe(false);
    expect(serves("hemorrhage_codex", { allyIds: ["copyist_mummy"] })).toBe(
      true
    );
  });

  it("tell a card that applies a debuff from a relic that does", () => {
    const relicIds = ["wyrm_venom_signet"];
    expect(serves("aztec_jaguar_fang", { relicIds })).toBe(true);
    expect(serves("celtic_morrigan_feather", { relicIds })).toBe(false);
  });

  it("leave Powers aside for the lantern only", () => {
    const power = allCardDefinitions.find(
      ({ type, effects, inkedVariant }) =>
        type === "POWER" &&
        ![...effects, ...(inkedVariant?.effects ?? [])].some(
          (effect) => effect.type === "EXHAUST"
        )
    )!;
    const deck = [card("strike"), card(power.id)];
    expect(serves("spawn_void_ichor", { deck })).toBe(true);
    expect(serves("love_migo_lantern", { deck })).toBe(false);
    expect(serves("love_migo_lantern")).toBe(true);
  });

  it("never rule a relic out without knowing the deck", () => {
    expect(serves("celtic_grove_compass", { deck: undefined })).toBe(true);
  });

  it("never show up in the rewards, the shop and the events of such a hero", () => {
    for (let i = 0; i < 60; i++) {
      const rng = createRNG(`kit-${i}`);
      const rewards = generateCombatRewards(
        1,
        3,
        true,
        false,
        1,
        allCardDefinitions,
        rng,
        "CELTIC",
        [],
        undefined,
        [],
        0,
        0,
        undefined,
        0,
        0,
        0,
        ["celtic_grove_compass", "phoenix_ash", "briar_codex"],
        1,
        false,
        "scribe",
        starter
      );
      expect(rewards.relicChoices.map(({ id }) => id)).not.toContain(
        "celtic_grove_compass"
      );
      const shop = (deck?: typeof starter) =>
        generateShopInventory(
          1,
          allCardDefinitions,
          [],
          createRNG(`kit-shop-${i}`),
          undefined,
          0,
          0,
          0,
          [],
          3,
          ["celtic_grove_compass"],
          [],
          0,
          "scribe",
          0,
          {},
          deck
        ).flatMap(({ relicId }) => relicId ?? []);
      expect(shop()).toContain("celtic_grove_compass");
      expect(shop(starter)).not.toContain("celtic_grove_compass");
    }
  });
});

describe("Mender's Charm", () => {
  const serves = (metaBonuses?: Record<string, number>) =>
    canRelicStillServe("menders_charm", { floor: 1, metaBonuses });

  it("is only offered with a heal in % to multiply", () => {
    expect(serves({})).toBe(false);
    expect(serves({ healAfterCombat: 0, healAfterCombatFlat: 4 })).toBe(false);
    expect(serves({ healAfterCombat: 5 })).toBe(true);
    expect(serves({ healAfterEliteOrBoss: 4 })).toBe(true);
  });

  it("is never among the rewards and the goods of a run without one", () => {
    const offered = (healAfterCombat: number) => {
      const ids = new Set<string>();
      for (let index = 0; index < 150; index += 1) {
        for (const item of generateShopInventory(
          1,
          allCardDefinitions,
          [],
          createRNG(`shop-${index}`),
          undefined,
          0,
          0,
          0,
          [],
          3,
          undefined,
          [],
          0,
          "scribe",
          0,
          { healAfterCombat }
        ))
          if (item.relicId) ids.add(item.relicId);
      }
      return ids.has("menders_charm");
    };
    expect(offered(0)).toBe(false);
    expect(offered(5)).toBe(true);
  });
});
