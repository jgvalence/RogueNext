import { describe, expect, it } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import {
  computeMetaBonuses,
  getResourcesForCombat,
  planStoryPayment,
} from "@/game/engine/meta";
import { createRNG } from "@/game/engine/rng";
import { completeCombat } from "@/game/engine/run";
import { ComputedMetaBonusesSchema } from "@/game/schemas/meta";

describe("meta progression bonuses", () => {
  it("grants each story once even if a legacy unlock list contains duplicates", () => {
    expect(
      computeMetaBonuses(["traite_de_lenergie", "traite_de_lenergie"])
        .startingInk
    ).toBe(2);
  });

  it("grants only +1 opening hand card from grimoire_des_index", () => {
    expect(computeMetaBonuses(["grimoire_des_index"]).extraHandAtStart).toBe(1);
  });

  it("keeps library action economy below the previous +2 draw spike", () => {
    const bonuses = computeMetaBonuses([
      "encyclopedie_du_savoir",
      "traite_de_lenergie",
      "grimoire_des_index",
      "le_codex_infini",
    ]);

    expect(bonuses.extraDraw).toBe(1);
    expect(bonuses.extraEnergyMax).toBe(0);
    expect(bonuses.startingInk).toBe(2);
    expect(bonuses.extraHandAtStart).toBe(1);
    expect(bonuses.lootLuck).toBe(1);
  });

  it("uses the current Celtic branch sustain bonuses", () => {
    const bonuses = computeMetaBonuses(["mabinogion", "cycle_d_ulster"]);

    expect(bonuses.healAfterCombatFlat).toBe(3);
    expect(bonuses.startingRegen).toBe(1);
  });

  it("keeps the Cauldron's healing separate from unconditional recovery", () => {
    const bonuses = computeMetaBonuses(["le_chaudron_de_dagda"]);

    expect(bonuses.healAfterEliteOrBoss).toBe(10);
    expect(bonuses.healAfterCombat).toBe(0);
    const saved = ComputedMetaBonusesSchema.parse({ healAfterCombat: 5 });
    expect(saved).toMatchObject({
      healAfterCombat: 5,
      healAfterEliteOrBoss: 0,
    });
  });

  it.each([
    ["ordinary", false, 47],
    ["elite", false, 57],
    ["boss", false, 57],
    ["ordinary", true, 49],
    ["elite", true, 64],
  ] as const)(
    "applies Dagda on the selected %s room (charm %s)",
    (kind, charm, expectedHp) => {
      const run = makeTestRunState({
        playerMaxHp: 100,
        selectedDifficultyLevel: 5,
        relicIds: charm ? ["menders_charm"] : [],
        metaBonuses: {
          ...computeMetaBonuses(["le_chaudron_de_dagda", "mabinogion"]),
          healAfterCombat: 4,
        },
      });
      run.currentRoom = kind === "boss" ? run.map.length - 1 : 0;
      const room = run.map[run.currentRoom]![0]!;
      // The unchosen lane has the opposite elite flag.
      run.map[run.currentRoom] = [
        { ...room, completed: false, isElite: kind !== "elite" },
        { ...room, completed: true, isElite: kind === "elite" },
      ];
      const result = makeTestCombat({ phase: "COMBAT_WON" });
      result.player.currentHp = 40;
      result.player.maxHp = 100;
      const next = completeCombat(run, result, 0, createRNG("dagda-heal"));
      expect(next.playerCurrentHp).toBe(expectedHp);
    }
  );

  it("distributes ally slots across trees and caps them at 3", () => {
    const bonuses = computeMetaBonuses([
      "epopee_de_soundiata",
      "le_banquet",
      "le_griot_immortel",
      "epopee_de_soundiata",
    ]);

    expect(bonuses.allySlots).toBe(3);
  });

  it("keeps greek tier-1 on card reward quality instead of ally slots", () => {
    const bonuses = computeMetaBonuses(["la_republique"]);

    expect(bonuses.extraCardRewardChoices).toBe(1);
    expect(bonuses.allySlots).toBe(0);
  });

  it("uses the updated African tier-2 bonus", () => {
    expect(computeMetaBonuses(["rites_de_passage"]).allyHp).toBe(6);
    expect(computeMetaBonuses(["rites_de_passage"]).allySlots).toBe(0);
  });

  it("shifts African reward quality from extra card choices to loot luck", () => {
    const bonuses = computeMetaBonuses(["contes_d_anansi"]);

    expect(bonuses.lootLuck).toBe(1);
    expect(bonuses.extraCardRewardChoices).toBe(0);
  });

  it("gives Lovecraftian ink, focus, and loot quality", () => {
    const bonuses = computeMetaBonuses([
      "necronomicon_fragment",
      "cultes_innommables",
      "le_signe_des_anciens",
    ]);

    expect(bonuses.extraInkMax).toBe(1);
    expect(bonuses.startingFocus).toBe(1);
    expect(bonuses.lootLuck).toBe(1);
  });

  it("lets the Aztec capstone lighten the deck instead of adding strength", () => {
    const bonuses = computeMetaBonuses(["le_sacrifice_cosmique"]);

    expect(bonuses.startingCardRemoval).toBe(true);
    expect(bonuses.startingStrength).toBe(0);
    expect(bonuses.extraHp).toBe(0);
  });

  it("keeps only one flat post-combat heal in the Aztec branch", () => {
    const bonuses = computeMetaBonuses([
      "calendrier_de_pierre",
      "rite_du_soleil_noir",
    ]);

    expect(bonuses.healAfterCombatFlat).toBe(3);
    expect(bonuses.cardRefusalGold).toBe(8);
  });

  it("turns max HP and healing past their cap into starting gold", () => {
    const heals = ["hymne_a_re", "calendrier_de_pierre", "mabinogion"];
    expect(computeMetaBonuses(heals)).toMatchObject({
      healAfterCombatFlat: 4,
      startingGold: 10,
    });
    expect(
      computeMetaBonuses(["edda_des_berserkers", "livre_des_morts"])
    ).toMatchObject({ extraHp: 15, startingGold: 5 });
  });
});

describe("paying a story with the resources of other realms", () => {
  it("spends its own resource first, then two others for one", () => {
    expect(
      planStoryPayment({ PAGES: 7, RUNES: 3, LAURIERS: 6 }, { PAGES: 11 })
    ).toEqual({
      debit: { PAGES: 7, LAURIERS: 6, RUNES: 2 },
      exchanged: { LAURIERS: 6, RUNES: 2 },
    });
  });

  it("exchanges nothing when nothing is missing", () => {
    expect(planStoryPayment({ PAGES: 20, RUNES: 9 }, { PAGES: 11 })).toEqual({
      debit: { PAGES: 11 },
      exchanged: {},
    });
  });

  it("refuses when even the exchange falls short", () => {
    expect(planStoryPayment({ PAGES: 7, RUNES: 7 }, { PAGES: 11 })).toBeNull();
  });

  // The account keeps its counters and flags next to its resources.
  it("never pays with a counter of the account", () => {
    expect(
      planStoryPayment(
        { PAGES: 7, __LIBRARY_INTRO_SEEN: 50, BEST_TIME: 900 },
        { PAGES: 11 }
      )
    ).toBeNull();
  });
});

describe("permanent resources", () => {
  it("come only from elites and bosses, and grow with the difficulty", () => {
    let previous = 0;
    for (let level = 0; level <= 5; level++) {
      expect(getResourcesForCombat("LIBRARY", false, false, level)).toEqual({});
      const elite = getResourcesForCombat("VIKING", true, false, level).RUNES!;
      const boss = getResourcesForCombat("VIKING", false, true, level).RUNES!;
      expect(boss).toBeGreaterThan(elite);
      // A usual run on 8-room floors: four elites and three bosses.
      const run = 4 * elite + 3 * boss;
      expect(run).toBeGreaterThan(previous);
      previous = run;
    }
    expect(getResourcesForCombat("GREEK", false, true, 0)).toEqual({
      LAURIERS: 2,
    });
  });
});
