import { describe, expect, it } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { createGameReducer } from "@/app/game/_providers/game-reducer";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { getBuffStacks } from "../engine/buffs";
import {
  adjustOpeningHandForRelics,
  applyRelicsOnCombatStart,
} from "../engine/relics";
import {
  getCombatBiomeResources,
  getNextCanopicProgress,
} from "../engine/rewards";
import { completeCombat, createNewRun } from "../engine/run";
import { createRNG } from "../engine/rng";
import type { CombatState } from "../schemas/combat-state";
import { DEFAULT_META_BONUSES } from "../schemas/meta";

const cardDefs = buildCardDefsMap();
const starters = [...cardDefs.values()].filter((card) => card.isStarterCard);

function openCombat(relicIds: string[], extraHandAtStart = 0) {
  const rng = createRNG("relic-opening");
  const reducer = createGameReducer({
    cardDefs,
    enemyDefs: buildEnemyDefsMap(),
    allyDefs: buildAllyDefsMap(),
    rng,
  });
  const run = createNewRun("run", "relic-opening", starters, rng);
  const state = reducer(
    {
      ...run,
      relicIds,
      firstRunScript: null,
      metaBonuses: { ...DEFAULT_META_BONUSES, extraHandAtStart },
    },
    { type: "START_COMBAT", payload: { enemyIds: ["ink_slime"] } }
  );
  return { combat: state.combat!, deckSize: run.deck.length };
}

describe("relic effects are not lost", () => {
  it("adds Thorns, Poison and debuffs from several relics together", () => {
    const base = makeTestCombat();
    const combat = applyRelicsOnCombatStart(base, [
      "briar_codex",
      "warded_ribbon",
      "cernunnos_horn",
      "cultist_flayed_mask",
      "plague_vial",
      "apep_shadow_scale",
      "viking_hel_signet",
    ]);
    expect(getBuffStacks(combat.player.buffs, "THORNS")).toBe(6);
    const enemy = combat.enemies.find((entry) => entry.currentHp > 0)!;
    expect(getBuffStacks(enemy.buffs, "POISON")).toBe(9);
    expect(getBuffStacks(enemy.buffs, "VULNERABLE")).toBe(2);
    for (const buffs of [combat.player.buffs, enemy.buffs]) {
      const types = buffs.map((buff) => buff.type);
      expect(new Set(types).size).toBe(types.length);
    }
  });

  it("makes the Philosopher's Tome pay its Strength with one more Curse", () => {
    const base = makeTestCombat();
    const gain = (relicId: string) => {
      const { player, discardPile } = applyRelicsOnCombatStart(base, [relicId]);
      return {
        energy: player.energyMax - base.player.energyMax,
        strength: player.strength - base.player.strength,
        curses: discardPile
          .slice(base.discardPile.length)
          .map((card) => card.definitionId),
      };
    };
    const regret = "haunting_regret";
    expect(gain("cursed_diacrit")).toEqual({
      energy: 1,
      strength: 0,
      curses: [regret],
    });
    expect(gain("philosophers_tome")).toEqual({
      energy: 1,
      strength: 1,
      curses: [regret, regret],
    });
  });

  it("never shortens a longer debuff", () => {
    const base = makeTestCombat();
    const enemies = base.enemies.map((enemy) => ({
      ...enemy,
      buffs: [{ type: "VULNERABLE" as const, stacks: 1, duration: 4 }],
    }));
    const combat = applyRelicsOnCombatStart(
      { ...base, enemies } as CombatState,
      ["apep_shadow_scale"]
    );
    expect(combat.enemies[0]!.buffs).toEqual([
      { type: "VULNERABLE", stacks: 2, duration: 4 },
    ]);
  });

  it.each([0, 1])(
    "gives every opening hand change, with %i extra card from the Library",
    (extra) => {
      const none = openCombat([], extra);
      const size = none.combat.hand.length;
      for (const [relics, difference] of [
        [["bookmark"], 1],
        [["library_prep_satchel"], 2],
        [["energy_crystal"], -1],
        [["energy_crystal", "bookmark"], 0],
        [["solar_disc"], -2],
        [["solar_disc", "bookmark"], -1],
      ] as const) {
        const { combat, deckSize } = openCombat([...relics], extra);
        expect(combat.hand.length, relics.join()).toBe(size + difference);
        expect(combat.relicCounters?.turn_drawn_count).toBe(size + difference);
        const cards = [...combat.hand, ...combat.drawPile];
        expect(new Set(cards.map((card) => card.instanceId)).size).toBe(
          deckSize
        );
      }
    }
  );

  it("never puts back a curse that has already acted when drawn", () => {
    const card = (definitionId: string) => ({
      instanceId: definitionId,
      definitionId,
      upgraded: false,
    });
    const base = makeTestCombat({
      hand: ["strike", "defend", "haunting_regret"].map(card),
      drawPile: [],
    });
    base.player = { ...base.player, drawCount: 2 };
    const next = adjustOpeningHandForRelics(base, 3, createRNG("curse"));
    expect(next.hand.map((entry) => entry.definitionId)).toEqual([
      "strike",
      "haunting_regret",
    ]);
    expect(next.drawPile.map((entry) => entry.definitionId)).toEqual([
      "defend",
    ]);
  });

  it("gives Yaga's Mortar its Energy on the first turn only", () => {
    const base = makeTestCombat();
    const { player } = applyRelicsOnCombatStart(base, ["russian_yaga_mortar"]);
    expect(player.energyCurrent).toBe(base.player.energyCurrent + 1);
    expect(player.energyMax).toBe(base.player.energyMax);
  });

  it("makes Iron Binding work without any run modifier", () => {
    const base = makeTestCombat();
    base.player = { ...base.player, inkPerCardChance: 0, inkPerCardValue: 1 };
    const { player } = applyRelicsOnCombatStart(base, ["iron_binding"]);
    expect(player.inkPerCardChance).toBe(25);
    expect(player.inkPerCardValue).toBe(2);
  });

  it.each([
    ["LIBRARY", 0],
    ["VIKING", 3],
    ["LIBRARY", 5],
  ] as const)(
    "pays one Golden Canopic bonus per 5 resources in %s at D%i",
    (biome, difficulty) => {
      const total = (relics: string[]) => {
        let run = makeTestRunState({
          relicIds: relics,
          currentBiome: biome,
          selectedRunConditionId: null,
        });
        const before = Object.values(run.earnedResources).reduce(
          (sum, value) => sum + value,
          0
        );
        for (let fight = 0; fight < 20; fight++) {
          const shown = getCombatBiomeResources(
            biome,
            true,
            false,
            difficulty,
            relics,
            1,
            run.canopicProgress
          );
          const next = completeCombat(
            run,
            makeTestCombat(),
            0,
            createRNG("canopic"),
            shown
          );
          run = {
            ...run,
            earnedResources: next.earnedResources,
            canopicProgress: next.canopicProgress,
          };
        }
        return (
          Object.values(run.earnedResources).reduce(
            (sum, value) => sum + value,
            0
          ) - before
        );
      };
      const plain = total([]);
      expect(plain).toBeGreaterThanOrEqual(20);
      expect(total(["egypt_golden_canopic"])).toBe(
        plain + Math.floor(plain / 5)
      );
    }
  );

  it("keeps the Golden Canopic count untouched without the relic", () => {
    expect(getNextCanopicProgress([], 3, 4)).toBe(3);
  });
});
