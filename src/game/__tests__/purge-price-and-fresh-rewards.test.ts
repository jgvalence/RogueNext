// @vitest-environment node
import { describe, expect, it } from "vitest";
import { allCardDefinitions, buildCardDefsMap } from "@/game/data";
import { relicDefinitions } from "@/game/data/relics";
import { characterDefinitions, getCharacterById } from "@/game/data/characters";
import {
  addInitialCharacterCardUnlocks,
  computeUnlockedCardIds,
} from "@/game/engine/card-unlocks";
import {
  buyShopItem,
  generateShopInventory,
  getShopUnavailableReason,
  repricePurges,
  type ShopItem,
} from "@/game/engine/merchant";
import {
  generateCombatRewards,
  getRecentRewardCardIds,
} from "@/game/engine/rewards";
import { advanceFloor, createNewRun } from "@/game/engine/run";
import { createRNG } from "@/game/engine/rng";
import { RunStateSchema } from "@/game/schemas/run-state";

const cards = buildCardDefsMap();
const newRun = () => ({
  ...createNewRun(
    "purge",
    "purge",
    getCharacterById("scribe").starterDeckIds.map((id) => cards.get(id)!),
    createRNG("purge")
  ),
  gold: 1000,
  playerCurrentHp: 68,
  playerMaxHp: 68,
});
const shop = (floor: number, relicIds: string[] = [], purgesBought = 0) =>
  generateShopInventory(
    floor,
    allCardDefinitions,
    relicIds,
    createRNG("shop"),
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
    purgesBought
  );
const costs = (items: ShopItem[]) => ({
  gold: items.find((item) => item.type === "purge")!.price,
  hp: items.find((item) => item.type === "blood_purge")!.hpCost,
});

describe("purge prices", () => {
  it("starts at 18, 22 and 26 HP on the three floors", () => {
    expect([1, 2, 3].map((floor) => costs(shop(floor)).hp)).toEqual([
      18, 22, 26,
    ]);
  });

  it("adds 25 gold and 6 HP for every purge already bought", () => {
    const base = costs(shop(1));
    const third = costs(shop(1, [], 2));
    expect(third.gold - base.gold).toBe(50);
    expect(third.hp! - base.hp!).toBe(12);
  });

  it("counts gold and blood purges together, and nothing else", () => {
    let run = newRun();
    for (const type of ["purge", "blood_purge", "max_hp"] as const)
      run = buyShopItem(run, shop(1).find((item) => item.type === type)!)!;
    expect(run.merchantPurgesBought).toBe(2);
  });

  it("keeps the increase on the next floors, through a save", () => {
    let run = buyShopItem(
      { ...newRun(), currentRoom: 15 },
      shop(1).find((item) => item.type === "purge")!
    )!;
    for (const floor of [2, 3]) {
      run = RunStateSchema.parse(
        JSON.parse(
          JSON.stringify(
            advanceFloor(run, "VIKING", createRNG("next"), allCardDefinitions)
          )
        )
      );
      run = { ...run, currentRoom: 15 };
      expect(run.floor).toBe(floor);
      const before = costs(shop(floor));
      const after = costs(shop(floor, [], run.merchantPurgesBought));
      expect(after.gold - before.gold).toBe(25);
      expect(after.hp! - before.hp!).toBe(6);
    }
  });

  it("reprices the counter like a new one, half price relic included", () => {
    const relicIds = ["library_catalog_discount"];
    const repriced = repricePurges(shop(2, relicIds), {
      floor: 2,
      selectedDifficultyLevel: 0,
      relicIds,
      purgesBought: 3,
    });
    expect(costs(repriced)).toEqual(costs(shop(2, relicIds, 3)));
  });
});

describe("merchant counter", () => {
  it("offers two different relics", () => {
    const relics = shop(1).filter((item) => item.type === "relic");
    expect(new Set(relics.map((item) => item.relicId)).size).toBe(2);
  });

  it("never sells the relic that pays 300 gold", () => {
    const others = relicDefinitions
      .map((relic) => relic.id)
      .filter((id) => id !== "aztec_codex_market");
    expect(shop(1, others).some((item) => item.type === "relic")).toBe(false);
  });

  it("shows an item with a full bag, and says why it cannot be bought", () => {
    const run = {
      ...newRun(),
      usableItemCapacity: 1,
      usableItems: [{ instanceId: "held", definitionId: "potion_ink" }],
    };
    const items = generateShopInventory(
      1,
      allCardDefinitions,
      [],
      createRNG("full-bag"),
      undefined,
      0,
      0,
      0,
      run.usableItems,
      run.usableItemCapacity
    );
    const item = items.find((offer) => offer.type === "usable_item")!;
    expect(getShopUnavailableReason({ ...run, allySlots: 0 }, item)).toBe(
      "inventory"
    );
    expect(buyShopItem(run, item)).toBeNull();
  });
});

describe("card rewards without repeats", () => {
  const offer = (room: number, ids: string[], key = "initial") => ({
    key: `1:${room}:${key}`,
    floor: 1,
    room,
    cards: ids,
    relics: [],
    chosen: [],
    skipped: false,
  });
  const reward = (unlocked: string[], recent: string[], seed: string) =>
    generateCombatRewards(
      1,
      3,
      false,
      false,
      1,
      allCardDefinitions,
      createRNG(seed),
      "GREEK",
      [],
      unlocked,
      [],
      0,
      0,
      undefined,
      0,
      0,
      0,
      undefined,
      1,
      false,
      "scribe",
      [],
      undefined,
      undefined,
      0,
      recent
    ).cardChoices.map((card) => card.id);

  it("remembers the last two rewards, rerolls included, not the current one", () => {
    expect(
      getRecentRewardCardIds(
        [
          offer(0, ["a"]),
          offer(1, ["b"]),
          offer(2, []),
          offer(3, ["c"]),
          offer(3, ["d"], "reroll-1"),
          offer(4, ["e"]),
        ],
        1,
        4
      ).sort()
    ).toEqual(["b", "c", "d"]);
  });

  it("never offers a recent card while enough others remain", () => {
    const unlocked = allCardDefinitions
      .filter((card) => !card.isStarterCard && !card.characterId)
      .map((card) => card.id)
      .slice(0, 20);
    const recent = unlocked.slice(0, 6);
    for (let i = 0; i < 60; i += 1) {
      const shown = reward(unlocked, recent, `fresh-${i}`);
      expect(shown).toHaveLength(3);
      expect(shown.filter((id) => recent.includes(id))).toEqual([]);
    }
  });

  it("still fills the reward when the collection is too small", () => {
    const unlocked = ["heavy_strike", "ink_flow", "iron_will", "ink_surge"];
    expect(reward(unlocked, unlocked, "small")).toHaveLength(3);
  });
});

describe("rare cards of a new account", () => {
  const openingPool = (hero: string) => {
    const progress = {
      enteredBiomes: { LIBRARY: 1 },
      biomeRunsCompleted: {},
      eliteKillsByBiome: {},
      bossKillsByBiome: {},
      byCharacter: {},
    };
    const unlocked = new Set(
      addInitialCharacterCardUnlocks(
        computeUnlockedCardIds(allCardDefinitions, progress, []),
        hero
      )
    );
    return allCardDefinitions.filter(
      (card) =>
        unlocked.has(card.id) &&
        !card.isStarterCard &&
        card.isCollectible !== false &&
        (!card.characterId || card.characterId === hero)
    );
  };
  const isRare = (id: string) => cards.get(id)?.rarity === "RARE";
  const reward = (
    kind: "boss" | "elite" | "ordinary",
    hero: string,
    seed: string,
    offered: string[] = [],
    biome: "EGYPTIAN" | "LIBRARY" = "EGYPTIAN"
  ) =>
    generateCombatRewards(
      1,
      3,
      kind === "boss",
      kind === "elite",
      1,
      allCardDefinitions,
      createRNG(seed),
      biome,
      [],
      openingPool(hero).map((card) => card.id),
      [],
      0,
      0,
      undefined,
      0,
      0,
      0,
      undefined,
      1,
      false,
      hero,
      [],
      undefined,
      undefined,
      0,
      [],
      { holdsRelic: false, offeredCardIds: offered }
    ).cardChoices.map((card) => card.id);

  it("gives every hero at least five rare cards from the first run", () => {
    for (const { id } of characterDefinitions)
      expect(
        openingPool(id).filter((card) => card.rarity === "RARE").length,
        id
      ).toBeGreaterThanOrEqual(5);
  });

  it("does not bring back the only rare of a realm at every boss", () => {
    const shown = Array.from({ length: 60 }, (_, i) =>
      reward("boss", "scribe", `boss-${i}`)
    );
    const eye = shown.filter((ids) => ids.includes("eye_of_ra")).length;
    const counts = new Map<string, number>();
    for (const id of shown.flat()) counts.set(id, (counts.get(id) ?? 0) + 1);
    expect(shown.every((ids) => ids.every(isRare))).toBe(true);
    expect(Math.max(...counts.values())).toBeLessThan(shown.length);
    expect(eye).toBeLessThan(shown.length);
  });

  it("shows no rare twice in a run while others are waiting", () => {
    for (let i = 0; i < 20; i += 1) {
      const offered = reward("boss", "griot", `first-${i}`);
      const guardian = reward("elite", "griot", `second-${i}`, offered);
      const rares = guardian.filter(isRare);
      expect(rares.length).toBeGreaterThan(0);
      expect(rares.filter((id) => offered.includes(id))).toEqual([]);
    }
  });

  it("still gives a rare once all of them have been shown", () => {
    const all = openingPool("griot").map((card) => card.id);
    expect(reward("boss", "griot", "all-seen", all).every(isRare)).toBe(true);
  });

  it("shows the Griot a Rhythm Attack until one has been offered", () => {
    const rhythmAttacks = ["codex_strike", "drum_strike"];
    const has = (ids: string[]) => ids.some((id) => rhythmAttacks.includes(id));
    const seeds = Array.from({ length: 20 }, (_, i) => `rhythm-${i}`);
    expect(seeds.every((s) => has(reward("ordinary", "griot", s)))).toBe(true);
    expect(
      seeds.every((s) => has(reward("ordinary", "griot", s, rhythmAttacks)))
    ).toBe(false);
  });
});
