import { describe, expect, it } from "vitest";
import { makeTestCombat } from "@/test/factories/game-state";
import { GAME_CONSTANTS } from "../constants";
import { buildCardDefsMap } from "../data";
import { getBuildProfile } from "../engine/build-profile";
import { getCardPlayDetails, playCard } from "../engine/cards";
import { startPlayerTurn } from "../engine/combat";
import { drawCards } from "../engine/deck";
import { resolveEffect } from "../engine/effects";
import { applyInkPower } from "../engine/ink";
import { createRNG } from "../engine/rng";
import { CombatStateSchema, type CombatState } from "../schemas/combat-state";

const defs = buildCardDefsMap();
const rng = () => createRNG("library-attack");
const card = (definitionId: string, instanceId = definitionId) => ({
  definitionId,
  instanceId,
  upgraded: false,
});
const damage = (state: CombatState, id: string) =>
  getCardPlayDetails(state, defs.get(id)!, false, false, 0).effects[0]!.value;

function prepare(
  state: CombatState,
  type: "ARCHIVE_AND_DRAW" | "TOPDECK_FROM_DISCARD"
) {
  return resolveEffect(
    state,
    { type, value: 1 },
    { source: "player", target: "player" },
    rng()
  );
}

describe("Bibliothécaire attacks", () => {
  it("counts actual player draws only, caps them at three and resets next turn", () => {
    const state = makeTestCombat({
      drawPile: Array.from({ length: 10 }, (_, i) => card("strike", String(i))),
    });
    let next = drawCards(state, 2, rng(), "SYSTEM");
    next = drawCards(next, 1, rng(), "ENEMY");
    next.playerDisruption.drawsToDiscardRemaining = 1;
    next = drawCards(next, 1, rng(), "PLAYER");
    expect(damage(next, "oral_history")).toBe(10);
    next.player.inkCurrent = 10;
    next = applyInkPower(next, "VISION", null, defs, rng());
    expect(damage(next, "oral_history")).toBe(14);
    next = drawCards(next, 3, rng(), "PLAYER");
    expect(damage(next, "oral_history")).toBe(16);
    expect(damage(next, "obsidian_ward")).toBe(24);
    expect(damage(next, "strike")).toBe(8);
    expect(damage(startPlayerTurn(next, rng()), "oral_history")).toBe(10);
  });

  it("hits the whole group once, before the attack itself draws a card", () => {
    const state = makeTestCombat({ hand: [card("oral_history")] });
    state.enemies[0]!.currentHp = 20;
    state.enemies.push({ ...state.enemies[0]!, instanceId: "e2" });
    state.player.strength = 1;
    const before = drawCards(state, 1, rng(), "PLAYER");
    const after = playCard(before, "oral_history", null, false, defs, rng(), {
      attackBonus: 1,
    });
    expect(after.enemies.map((e) => e.currentHp)).toEqual([6, 6]);
    expect(after.relicCounters?.turn_player_drawn_count).toBe(2);
  });

  it("rewards both archiving and the return to hand, even after reloading", () => {
    const state = makeTestCombat({ hand: [card("defend")] });
    const archived = prepare(state, "ARCHIVE_AND_DRAW");
    expect(damage(archived, "apollos_archive")).toBe(12);
    const returned = startPlayerTurn(archived, rng());
    expect(returned.hand.find((c) => c.instanceId === "defend")?.upgraded).toBe(
      true
    );
    const loaded = CombatStateSchema.parse(
      JSON.parse(JSON.stringify(returned))
    );
    expect(damage(loaded, "apollos_archive")).toBe(12);
    expect(damage(startPlayerTurn(loaded, rng()), "apollos_archive")).toBe(6);
    const full = {
      ...archived,
      hand: Array.from({ length: GAME_CONSTANTS.MAX_HAND_SIZE }, (_, i) =>
        card("strike", String(i))
      ),
    };
    expect(damage(startPlayerTurn(full, rng()), "apollos_archive")).toBe(6);
  });

  it("requires a real recovery and does not stack multiple preparations", () => {
    const state = makeTestCombat();
    expect(damage(prepare(state, "ARCHIVE_AND_DRAW"), "apollos_archive")).toBe(
      6
    );
    expect(
      damage(prepare(state, "TOPDECK_FROM_DISCARD"), "apollos_archive")
    ).toBe(6);
    state.player.inkCurrent = 10;
    state.discardPile = [card("defend"), card("strike")];
    const index = applyInkPower(state, "INDEX", "defend", defs, rng());
    expect(damage(index, "apollos_archive")).toBe(12);
    expect(
      damage(prepare(state, "TOPDECK_FROM_DISCARD"), "apollos_archive")
    ).toBe(12);
    const ready = prepare(index, "ARCHIVE_AND_DRAW");
    expect(damage(ready, "apollos_archive")).toBe(12);
    const attack = { ...ready, hand: [...ready.hand, card("apollos_archive")] };
    const after = playCard(attack, "apollos_archive", "e1", false, defs, rng());
    expect(after.enemies[0]!.currentHp).toBe(2);
  });

  it("pays the full price for an archive created by its own attack", () => {
    const id = "necronomicon_page";
    const state = makeTestCombat({ hand: [card(id), card("defend")] });
    state.player.energyCurrent = 4;
    state.enemies[0]!.currentHp = 40;
    const after = playCard(state, id, null, false, defs, rng());
    expect(after.enemies[0]!.currentHp).toBe(14);
    expect(after.archivedCards).toHaveLength(1);
    expect(after.player.energyCurrent).toBe(0);
    expect(getBuildProfile(defs.get(id)!).archive).toContain("payoff");
  });

  it.each([
    ["oral_history", "draw"],
    ["obsidian_ward", "draw"],
    ["apollos_archive", "archive"],
  ] as const)(
    "keeps %s's payoff in both upgrade branches and ink variants",
    (id, path) => {
      const def = defs.get(id)!;
      expect(def.isCollectible).not.toBe(false);
      expect(getBuildProfile(def)[path]).toContain("payoff");
      const state = makeTestCombat();
      const ready = drawCards(state, 3, rng(), "PLAYER");
      ready.relicFlags = { turn_archive_recovered: true };
      for (const branch of ["A", "B"] as const) {
        for (const inked of def.inkedVariant ? [false, true] : [false]) {
          const firstHit = (combat: CombatState) =>
            getCardPlayDetails(combat, def, true, inked, 0, branch).effects[0]!
              .value;
          expect(firstHit(ready)).toBe(firstHit(state) + 6);
        }
      }
    }
  );
});
