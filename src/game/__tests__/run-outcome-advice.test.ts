import { describe, expect, it } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { getDefeatCause, getStoryOutlook } from "../engine/run-outcome-advice";

describe("defeat cause", () => {
  const lost = (startHp: number) => {
    const combat = makeTestCombat({
      phase: "COMBAT_LOST",
      turnNumber: 3,
      analyticsStartHp: startHp,
    });
    const enemy = combat.enemies[0]!;
    // A relic raised max HP for this fight only.
    combat.player = { ...combat.player, maxHp: 95, currentHp: 0 };
    combat.enemies = [
      { ...enemy, instanceId: "a", definitionId: "ink_slime", currentHp: 4 },
      { ...enemy, instanceId: "b", definitionId: "ink_slime", currentHp: 9 },
      { ...enemy, instanceId: "c", definitionId: "draugr", currentHp: 0 },
    ];
    return combat;
  };

  it("names living enemies and warns about a wounded start", () => {
    const state = makeTestRunState({
      combat: lost(20),
      playerMaxHp: 80,
      usableItems: [],
    });
    expect(getDefeatCause(state)).toEqual({
      enemyIds: ["ink_slime", "ink_slime"],
      turn: 3,
      entryHp: 20,
      maxHp: 80,
      hints: [{ kind: "LOW_ENTRY_HP", percent: 25, foughtElite: false }],
    });
    const map = state.map.map((row, depth) =>
      row.map((room) =>
        depth === 0 ? { ...room, completed: true, isElite: true } : room
      )
    );
    expect(getDefeatCause({ ...state, map })?.hints).toEqual([
      { kind: "LOW_ENTRY_HP", percent: 25, foughtElite: true },
    ]);
  });

  it("measures the start against max HP outside the fight", () => {
    const state = makeTestRunState({
      combat: lost(40),
      playerMaxHp: 80,
      usableItems: [],
    });
    expect(getDefeatCause(state)?.hints).toEqual([]);
  });

  it("gives no hint without a fact to support it", () => {
    const state = makeTestRunState({
      combat: lost(80),
      playerMaxHp: 80,
      usableItems: [],
    });
    expect(getDefeatCause(state)?.hints).toEqual([]);
    expect(getDefeatCause({ ...state, combat: null })).toBeNull();
  });

  it("counts the items left unused", () => {
    const state = makeTestRunState({
      combat: lost(80),
      usableItems: [
        { instanceId: "1", definitionId: "x" },
        { instanceId: "2", definitionId: "x" },
      ] as never,
    });
    expect(getDefeatCause(state)?.hints).toEqual([
      { kind: "UNUSED_ITEMS", count: 2 },
    ]);
  });
});

describe("stories affordable after the run", () => {
  const run = (overrides = {}) =>
    makeTestRunState({
      unlockedStoryIdsSnapshot: [],
      startMerchantResourcePool: { PAGES: 8 },
      startMerchantSpentResources: { PAGES: 2 },
      ...overrides,
    });
  const ids = (state: ReturnType<typeof run>, pages: number) =>
    getStoryOutlook(state, { PAGES: pages }).affordable.map(({ id }) => id);

  it("adds the run to what the start merchant left", () => {
    expect(ids(run(), 4)).toEqual([]);
    expect(ids(run(), 5)).toEqual(["encyclopedie_du_savoir"]);
  });

  it("otherwise names the closest story and what it lacks", () => {
    expect(getStoryOutlook(run(), { PAGES: 1 })).toMatchObject({
      affordable: [],
      next: {
        story: { id: "encyclopedie_du_savoir" },
        missing: { resource: "PAGES", amount: 4 },
      },
    });
    // Four Seals and four Masks stand for the four missing Pages.
    expect(
      getStoryOutlook(run(), { PAGES: 1, SCEAUX: 4, MASQUES: 4 }).next
    ).toMatchObject({
      story: { id: "encyclopedie_du_savoir" },
      missing: null,
    });
    expect(getStoryOutlook(run(), { PAGES: 5 }).next).toBeNull();
  });

  it("ignores owned stories and missing prerequisites", () => {
    const after = ids(
      run({ unlockedStoryIdsSnapshot: ["encyclopedie_du_savoir"] }),
      500
    );
    expect(after).not.toContain("encyclopedie_du_savoir");
    expect(after).toContain("grimoire_des_index");
    expect(after).not.toContain("le_codex_infini");
  });

  it("does not advertise a story whose bonus is already capped", () => {
    const rich = { startMerchantResourcePool: { OBSIDIENNE: 999, RUNES: 999 } };
    expect(ids(run(rich), 0)).toContain("codex_fejerváry");
    expect(
      ids(
        run({ ...rich, unlockedStoryIdsSnapshot: ["edda_des_berserkers"] }),
        0
      )
    ).not.toContain("codex_fejerváry");
  });

  it("does not advertise a story that a cap reduces", () => {
    const rich = { startMerchantResourcePool: { OBSIDIENNE: 999, RUNES: 999 } };
    // 10 of the 15 max HP allowed are taken: only 5 of its 10 would count.
    expect(
      ids(run({ ...rich, unlockedStoryIdsSnapshot: ["livre_des_morts"] }), 0)
    ).not.toContain("codex_fejerváry");
  });
});
