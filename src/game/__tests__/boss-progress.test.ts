import { describe, expect, it } from "vitest";
import { makeTestRunState } from "@/test/factories/game-state";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { playCard } from "../engine/cards";
import { getChapterGuardianUiState } from "../engine/chapter-guardian";
import { initCombat } from "../engine/combat";
import { drawCards } from "../engine/deck";
import { freezeCardsInHand } from "../engine/effects";
import { applyInkPower } from "../engine/ink";
import { rewriteIntent } from "../engine/rewrite-action";
import { createRNG } from "../engine/rng";
import type { CombatState } from "../schemas/combat-state";

const cards = buildCardDefsMap();
const enemies = buildEnemyDefsMap();
const rng = () => createRNG("boss-progress");
const card = (definitionId: string, instanceId = definitionId) => ({
  definitionId,
  instanceId,
  upgraded: false,
});

function fight(characterId = "scribe"): CombatState {
  const state = initCombat(
    makeTestRunState({ characterId, relicIds: [] }),
    ["chapter_guardian"],
    enemies,
    buildAllyDefsMap(),
    cards,
    rng()
  );
  state.player.inkMax = 10;
  state.player.inkCurrent = 6;
  state.player.energyCurrent = 9;
  state.rewritingEnabled = true;
  return state;
}
const bindings = (state: CombatState) =>
  getChapterGuardianUiState(state.enemies[0])!;
const boss = (state: CombatState) => state.enemies[0]!.instanceId;

describe("what counts toward a boss's goals", () => {
  it("counts the Ink of a power", () => {
    const state = fight();
    state.hand = [card("strike")];
    const next = applyInkPower(state, "CALLIGRAPHIE", null, cards, rng());
    expect(bindings(next).inkProgress).toBe(2);
    // Two Ink are not enough: the goal asks for three in the same turn.
    expect(bindings(next).inkActive).toBe(true);
    // The first spend of the turn still costs its penalty.
    expect(next.discardPile.map((c) => c.definitionId)).toContain(
      "haunting_regret"
    );
  });

  it("counts the Ink of a rewriting", () => {
    const state = fight();
    const next = rewriteIntent(state, enemies, boss(state), "NUMBER");
    const spent = state.player.inkCurrent - next.player.inkCurrent;
    expect(spent).toBeGreaterThan(0);
    expect(bindings(next).inkProgress).toBe(spent);
  });

  it("counts the Ink a card burns", () => {
    const state = fight("fou");
    state.hand = [card("frappe_folle")];
    const next = playCard(
      state,
      "frappe_folle",
      boss(state),
      false,
      cards,
      rng()
    );
    expect(next.player.inkCurrent).toBe(0);
    expect(bindings(next).inkActive).toBe(false);
  });

  it("counts the Block of the Seal", () => {
    const state = fight();
    state.hand = [];
    const next = applyInkPower(state, "SEAL", null, cards, rng());
    expect(next.player.block).toBeGreaterThan(0);
    expect(bindings(next).scriptProgress).toBe(next.player.block);
  });
});

describe("cards that freeze the hand", () => {
  it("never waste themselves on a Curse or a Status", () => {
    for (let seed = 0; seed < 20; seed++) {
      const state = fight();
      state.hand = [card("haunting_regret"), card("dazed"), card("strike")];
      state.drawPile = [card("binding_curse")];
      const next = drawCards(state, 1, createRNG(`freeze-${seed}`));
      expect(next.hand).toHaveLength(4);
      expect(next.playerDisruption.frozenHandCardIds).toEqual(["strike"]);
    }
    const state = fight();
    state.hand = [card("dazed"), card("strike")];
    expect(freezeCardsInHand(state, 1).playerDisruption).toMatchObject({
      frozenHandCardIds: ["strike"],
    });
  });

  it("does nothing when the hand holds no playable card", () => {
    const state = fight();
    state.hand = [];
    state.drawPile = [card("binding_curse")];
    const next = drawCards(state, 1, rng());
    expect(next.playerDisruption.frozenHandCardIds).toEqual([]);
  });

  it("keeps the freeze of Torn Index for the next playable card", () => {
    const state = fight();
    state.hand = [];
    state.drawPile = [card("torn_index"), card("dazed"), card("strike")];
    const next = drawCards(state, 3, rng());
    expect(next.playerDisruption.frozenHandCardIds).toEqual(["strike"]);
  });
});
