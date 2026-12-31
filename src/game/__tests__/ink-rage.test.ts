import { describe, expect, it } from "vitest";
import { buildCardDefsMap } from "../data";
import { playCard } from "../engine/cards";
import { applyInkPower } from "../engine/ink";
import { getInkRage, isInkRageReady } from "../engine/ink-rage";
import { createRNG } from "../engine/rng";
import type { CombatState } from "../schemas/combat-state";
import { makeTestCombat } from "@/test/factories/game-state";

const cardDefs = buildCardDefsMap();
const rng = () => createRNG("ink-rage");

function scene(hand: string[]): CombatState {
  const combat = makeTestCombat({
    // Sturdy enough to survive every hit below.
    enemies: makeTestCombat().enemies.map((e) => ({
      ...e,
      currentHp: 500,
      maxHp: 500,
    })),
    turnNumber: 2,
    hand: hand.map((definitionId, i) => ({
      instanceId: `h${i}`,
      definitionId,
      upgraded: false,
    })),
  });
  combat.player = {
    ...combat.player,
    strength: 0,
    inkCurrent: 10,
    inkMax: 10,
    energyCurrent: 10,
  };
  return combat;
}
const play = (state: CombatState, id: string, inked = false) => {
  const card = state.hand.find((c) => c.instanceId === id)!;
  const self = cardDefs.get(card.definitionId)!.targeting === "SELF";
  const target = self ? null : state.enemies[0]!.instanceId;
  return playCard(state, id, target, inked, cardDefs, rng());
};
const calligraphy = (state: CombatState) =>
  applyInkPower(
    { ...state, inkPowerUsedThisTurn: false, usedInkPowersThisTurn: [] },
    "CALLIGRAPHIE",
    null,
    cardDefs,
    rng()
  );

describe("Rage of Ages", () => {
  it("gives Strength once per turn when Ink is spent, not when played", () => {
    // Calligraphy upgrades two cards each time: enough of them for three uses.
    const strikes = Array.from({ length: 6 }, () => "strike");
    let state = play(scene(["rage_of_ages", ...strikes]), "h0");
    expect(state.player.strength).toBe(1);
    expect(isInkRageReady(state)).toBe(true);
    state = calligraphy(state);
    expect(state.player.strength).toBe(2);
    state = calligraphy(state);
    expect(state.player.strength).toBe(2);
    state = calligraphy({ ...state, turnNumber: 3 });
    expect(state.player.strength).toBe(3);
  });

  it("does nothing without the card, and leaves a card without Ink alone", () => {
    const state = scene(["strike", "strike"]);
    expect(calligraphy(state).player.strength).toBe(0);
    const raging = play(scene(["rage_of_ages", "strike"]), "h0");
    expect(play(raging, "h1").player.strength).toBe(1);
  });

  it("waits for the next Ink spend when played inked, and adds up", () => {
    let state = play(
      scene(["rage_of_ages", "rage_of_ages", "strike", "mythic_blow"]),
      "h0",
      true
    );
    expect(state.player.strength).toBe(3);
    state = play(state, "h1");
    expect(getInkRage(state)).toBe(2);
    expect(state.player.strength).toBe(4);
    // The Strength comes after the hit, so the damage shown was right.
    const calm = { ...state, relicCounters: {} };
    const hit = play(state, "h3", true);
    expect(hit.player.strength).toBe(6);
    expect(hit.enemies[0]!.currentHp).toBe(
      play(calm, "h3", true).enemies[0]!.currentHp
    );
  });
});
