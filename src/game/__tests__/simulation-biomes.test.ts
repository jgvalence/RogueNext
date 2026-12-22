import { describe, expect, it } from "vitest";
import {
  chooseNextBiome,
  chooseOpeningBiome,
  parseBiomeRule,
  type BiomeRule,
} from "../../../scripts/simulation-biomes";
import { GAME_CONSTANTS } from "../constants";
import {
  allCardDefinitions,
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
} from "../data";
import { getCharacterById } from "../data/characters";
import { initCombat } from "../engine/combat";
import { ATLAS_OF_REALMS_RELIC_ID } from "../engine/relics";
import { createRNG } from "../engine/rng";
import {
  advanceFloor,
  applyDifficultyToRun,
  completeCombat,
  createNewRun,
  drawRandomBiomeChoices,
  getBossRoomIndexForMap,
} from "../engine/run";
import type { BiomeType } from "../schemas/enums";
import type { RunState } from "../schemas/run-state";

const cardDefs = buildCardDefsMap();
const enemyDefs = buildEnemyDefsMap();
const allyDefs = buildAllyDefsMap();

function startRun(seed: string, difficulty: number) {
  const rng = createRNG(seed);
  const starter = getCharacterById("scribe")
    .starterDeckIds.map((id) => cardDefs.get(id)!)
    .filter(Boolean);
  const created = createNewRun(
    seed,
    seed,
    starter,
    rng,
    undefined,
    [],
    undefined,
    allCardDefinitions,
    [],
    [difficulty],
    difficulty
  );
  return { rng, run: applyDifficultyToRun(created, difficulty), created };
}

/** Same calls as scripts/simulate.ts, the boss being won without playing. */
function winBoss(run: RunState, rng: ReturnType<typeof createRNG>): RunState {
  const bossRoom = getBossRoomIndexForMap(run.map);
  const atBoss = { ...run, currentRoom: bossRoom };
  const enemyIds = atBoss.map[bossRoom]![0]!.enemyIds ?? [];
  const combat = initCombat(
    atBoss,
    enemyIds,
    enemyDefs,
    allyDefs,
    cardDefs,
    rng
  );
  const won = {
    ...combat,
    phase: "COMBAT_WON" as const,
    enemies: combat.enemies.map((enemy) => ({ ...enemy, currentHp: 0 })),
  };
  return completeCombat(atBoss, won, 0, rng, {}, allCardDefinitions);
}

function playRoute(rule: BiomeRule, seed: string, difficulty: number) {
  const { rng, run: start } = startRun(seed, difficulty);
  let run = start;
  const opening = chooseOpeningBiome(rule, {
    seed,
    difficulty,
    forcedBiome: null,
    rng,
  });
  if (opening.biome)
    run = advanceFloor(run, opening.biome, rng, allCardDefinitions);
  const biomes: BiomeType[] = [run.currentBiome];
  const offers: BiomeType[][] = [opening.offered];
  const maps = [
    run.map.map((slot) =>
      slot.map((room) => `${room.type}:${(room.enemyIds ?? []).join("+")}`)
    ),
  ];
  while (run.floor < GAME_CONSTANTS.MAX_FLOORS) {
    run = winBoss(run, rng);
    const next = chooseNextBiome(rule, { run, forcedBiome: null, rng });
    run = advanceFloor(run, next.biome!, rng, allCardDefinitions);
    biomes.push(run.currentBiome);
    offers.push(next.offered);
    maps.push(
      run.map.map((slot) =>
        slot.map((room) => `${room.type}:${(room.enemyIds ?? []).join("+")}`)
      )
    );
  }
  return { biomes, offers, maps, floor: run.floor };
}

describe("simulation biome rules (BAL-03a)", () => {
  it("defaults to the legacy rule and rejects unknown rules", () => {
    expect(parseBiomeRule(undefined)).toBe("game");
    expect(parseBiomeRule("game")).toBe("game");
    expect(() => parseBiomeRule("library")).toThrow(/Unknown biome rule/);
  });

  it("legacy rule keeps the old draws: Library only at D0, never afterwards", () => {
    for (let i = 0; i < 120; i++) {
      const rng = createRNG(`legacy-${i}`);
      const d0 = chooseOpeningBiome("legacy", {
        seed: `s${i}`,
        difficulty: 0,
        forcedBiome: null,
        rng,
      });
      expect(d0.biome).toBe("LIBRARY");
      const d1 = chooseOpeningBiome("legacy", {
        seed: `s${i}`,
        difficulty: 1,
        forcedBiome: null,
        rng,
      });
      expect(d1.biome).not.toBe("LIBRARY");
      const next = chooseNextBiome("legacy", {
        run: { pendingBiomeChoices: ["LIBRARY", "GREEK"], relicIds: [] },
        forcedBiome: null,
        rng,
      });
      expect(next.biome).not.toBe("LIBRARY");
    }
    // Exact old formula: rng.pick(AVAILABLE_BIOMES).
    const a = createRNG("legacy-exact");
    const b = createRNG("legacy-exact");
    expect(
      chooseOpeningBiome("legacy", {
        seed: "x",
        difficulty: 3,
        forcedBiome: null,
        rng: a,
      }).biome
    ).toBe(b.pick(GAME_CONSTANTS.AVAILABLE_BIOMES));
  });

  it("game rule keeps the D0 Library map from createNewRun", () => {
    const { rng, run, created } = startRun("game-d0", 0);
    expect(run.pendingBiomeChoices).toBeNull();
    const opening = chooseOpeningBiome("game", {
      seed: "game-d0",
      difficulty: 0,
      forcedBiome: null,
      rng,
    });
    expect(opening).toEqual({ biome: null, offered: [] });
    expect(run.currentBiome).toBe("LIBRARY");
    expect(run.map).toBe(created.map);
  });

  it("game rule offers the server opening pair at D1-D5, Library included", () => {
    let library = 0;
    for (let i = 0; i < 270; i++) {
      const seed = `game-open-${i}`;
      const opening = chooseOpeningBiome("game", {
        seed,
        difficulty: 1 + (i % 5),
        forcedBiome: null,
        rng: createRNG(seed),
      });
      expect(opening.offered).toEqual(
        drawRandomBiomeChoices(createRNG(`${seed}-opening-biome`))
      );
      expect(opening.offered).toContain(opening.biome);
      if (opening.biome === "LIBRARY") library++;
    }
    // Uniform pick in a uniform pair: about 1/9 of the openings.
    expect(library).toBeGreaterThan(10);
    expect(library).toBeLessThan(55);
  });

  it("game rule uses the pair stored by completeCombat, or every biome with the Atlas", () => {
    const rng = createRNG("game-next");
    const plain = chooseNextBiome("game", {
      run: { pendingBiomeChoices: ["LIBRARY", "AZTEC"], relicIds: [] },
      forcedBiome: null,
      rng,
    });
    expect(plain.offered).toEqual(["LIBRARY", "AZTEC"]);
    expect(["LIBRARY", "AZTEC"]).toContain(plain.biome);
    const atlas = chooseNextBiome("game", {
      run: {
        pendingBiomeChoices: ["GREEK", "AZTEC"],
        relicIds: [ATLAS_OF_REALMS_RELIC_ID],
      },
      forcedBiome: null,
      rng,
    });
    expect(atlas.offered).toEqual(GAME_CONSTANTS.ALL_BIOMES);
    expect(() =>
      chooseNextBiome("game", {
        run: { pendingBiomeChoices: null, relicIds: [] },
        forcedBiome: null,
        rng,
      })
    ).toThrow();
    expect(
      chooseNextBiome("game", {
        run: { pendingBiomeChoices: null, relicIds: [] },
        forcedBiome: "CELTIC",
        rng,
      }).biome
    ).toBe("CELTIC");
  });

  it.each(["legacy", "game"] as const)(
    "replays the same %s route for the same seed",
    (rule) => {
      for (const difficulty of [0, 1, 5]) {
        const first = playRoute(rule, `replay-${difficulty}`, difficulty);
        const second = playRoute(rule, `replay-${difficulty}`, difficulty);
        expect(first.floor).toBe(GAME_CONSTANTS.MAX_FLOORS);
        expect(second).toEqual(first);
      }
    }
  );

  it("game routes follow the engine offers floor by floor", () => {
    let libraryOnFloorTwo = 0;
    for (let i = 0; i < 40; i++) {
      const route = playRoute("game", `route-${i}`, 2);
      expect(route.offers[0]).toHaveLength(2);
      for (let floor = 0; floor < route.biomes.length; floor++) {
        expect(route.offers[floor]).toContain(route.biomes[floor]);
      }
      // completeCombat: floor 1 -> any biome, floor 2 -> no Library.
      expect(route.offers[2]).not.toContain("LIBRARY");
      if (route.biomes[1] === "LIBRARY") libraryOnFloorTwo++;
    }
    expect(libraryOnFloorTwo).toBeLessThan(40);
  });
});

describe("climb profile provenance (BAL-03b)", () => {
  it("replays profiles that carry provenance metadata", async () => {
    const { historySchema, newHistory } =
      await import("../../../scripts/simulation-progression");
    const parsed = historySchema.parse({
      ...newHistory(),
      provenance: {
        rulesVersion: "2026-12-21.3",
        seed: "x",
        biomeRule: "game",
      },
    });
    expect(parsed).toEqual(newHistory());
  });
});
