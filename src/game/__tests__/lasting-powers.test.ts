import { describe, expect, it } from "vitest";
import { GAME_CONSTANTS } from "../constants";
import { buildCardDefsMap } from "../data";
import { playCard } from "../engine/cards";
import { endPlayerTurn, startPlayerTurn } from "../engine/combat";
import { drawCards } from "../engine/deck";
import { getLastingPower } from "../engine/lasting-powers";
import { createRNG } from "../engine/rng";
import type { CombatState } from "../schemas/combat-state";
import { makeTestCombat } from "@/test/factories/game-state";

const cardDefs = buildCardDefsMap();
const rng = () => createRNG("lasting-powers");
const cards = (prefix: string, ids: string[]) =>
  ids.map((definitionId, i) => ({
    instanceId: `${prefix}${i}`,
    definitionId,
    upgraded: false,
  }));

function scene(hand: string[], drawPile: string[] = []): CombatState {
  const base = makeTestCombat();
  const combat = makeTestCombat({
    enemies: ["a", "b"].map((instanceId) => ({
      ...base.enemies[0]!,
      instanceId,
      currentHp: 500,
      maxHp: 500,
      block: 0,
      buffs: [],
    })),
    turnNumber: 2,
    hand: cards("h", hand),
    drawPile: cards("d", drawPile),
    discardPile: [],
    exhaustPile: [],
  });
  combat.player = {
    ...combat.player,
    strength: 0,
    focus: 0,
    block: 0,
    inkCurrent: 0,
    inkMax: 5,
    inkPerCardChance: 0,
    energyCurrent: 20,
    drawCount: 0,
    buffs: [],
  };
  return combat;
}
const play = (state: CombatState, id: string) => {
  const card = state.hand.find((c) => c.instanceId === id)!;
  const self = cardDefs.get(card.definitionId)!.targeting === "SELF";
  return playCard(state, id, self ? null : "a", false, cardDefs, rng());
};
const nextTurn = (state: CombatState) =>
  startPlayerTurn(endPlayerTurn(state), rng());
const hp = (state: CombatState) => state.enemies.map((e) => e.currentHp);
const withBlock = (state: CombatState, block: number) => ({
  ...state,
  player: { ...state.player, block },
});

describe("Powers that last the whole fight", () => {
  it("Labyrinth keeps up to 8 Block, every turn", () => {
    const state = play(scene(["labyrinth"]), "h0");
    expect(state.player.focus).toBe(2);
    const second = nextTurn(withBlock(state, 20));
    expect(second.player.block).toBe(8);
    expect(nextTurn(withBlock(second, 5)).player.block).toBe(5);
    expect(nextTurn(withBlock(scene([]), 20)).player.block).toBe(0);
  });

  it("Eclipse Vow hurts every enemy for each exhausted card, not for itself", () => {
    const start = scene(["eclipse_vow", "griot_legacy", "dazed"]);
    const vowed = play(start, "h0");
    expect(vowed.player.strength).toBe(1);
    expect(hp(vowed)).toEqual([500, 500]);
    // Strength does not raise it; Vulnerable does, as for any damage.
    const again = play(vowed, "h1");
    expect(hp(again)).toEqual([496, 496]);
    expect(hp(endPlayerTurn(again))).toEqual([492, 492]);
    expect(hp(play(start, "h1"))).toEqual([500, 500]);
  });

  it("Eclipse Vow can win the fight at the start of a turn", () => {
    let state = play(scene(["eclipse_vow"]), "h0");
    state = {
      ...state,
      enemies: state.enemies.map((e) => ({ ...e, currentHp: 3 })),
      hand: cards(
        "k",
        Array(GAME_CONSTANTS.MAX_HAND_SIZE).fill("strike") as string[]
      ),
      retainedHandCardIds: Array.from(
        { length: GAME_CONSTANTS.MAX_HAND_SIZE },
        (_, i) => `k${i}`
      ),
      drawPile: cards("z", ["strike"]),
      player: { ...state.player, drawCount: 1 },
    };
    expect(nextTurn(state).phase).toBe("COMBAT_WON");
  });

  it("Ancient Grove gives Block and Thorns at the start of each turn", () => {
    const state = play(scene(["ancient_grove"]), "h0");
    expect(state.player.block).toBe(0);
    const second = nextTurn(state);
    expect(second.player.block).toBe(3);
    expect(second.player.buffs).toEqual([
      expect.objectContaining({ type: "THORNS", stacks: 1 }),
    ]);
    const third = nextTurn(second);
    expect(third.player.block).toBe(3);
    expect(third.player.buffs[0]!.stacks).toBe(2);
  });

  it("Starborn Omen replaces each Status or Curse that is drawn", () => {
    const clean = ["shrouded_omen", "strike", "defend", "strike"];
    const omen = play(scene(["starborn_omen"], clean), "h0");
    expect(omen.player.focus).toBe(1);
    expect(drawCards(omen, 1, rng()).hand.map((c) => c.definitionId)).toEqual([
      "shrouded_omen",
      "strike",
    ]);
    expect(drawCards(scene([], clean), 1, rng()).hand).toHaveLength(1);
    // Nothing but curses: the draw still ends.
    const flooded = play(
      scene(["starborn_omen"], Array(4).fill("shrouded_omen") as string[]),
      "h0"
    );
    expect(drawCards(flooded, 1, rng()).hand).toHaveLength(4);
  });

  it("Griot Legacy rewards the third card of each turn, once", () => {
    const hand = ["griot_legacy", "defend", "defend", "defend", "defend"];
    const pile = Array(8).fill("strike") as string[];
    let state = play(scene(hand, pile), "h0");
    state = play(state, "h1");
    expect(state.hand).toHaveLength(3);
    state = play(state, "h2");
    expect(state.player.inkCurrent).toBe(1);
    expect(state.hand).toHaveLength(3);
    state = play(state, "h3");
    expect(state.player.inkCurrent).toBe(1);
    expect(state.hand).toHaveLength(2);
    const next = { ...nextTurn(state), hand: cards("n", hand.slice(1)) };
    const third = ["n0", "n1", "n2"].reduce(play, next);
    expect(third.player.inkCurrent).toBe(2);
  });

  it("adds up when two copies are played", () => {
    const state = ["h0", "h1"].reduce(
      play,
      scene(["ancient_grove", "ancient_grove"])
    );
    expect(getLastingPower(state, "BLOCK_EACH_TURN")).toBe(6);
    expect(nextTurn(state).player.block).toBe(6);
  });
});
