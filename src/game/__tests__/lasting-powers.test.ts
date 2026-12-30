import { describe, expect, it } from "vitest";
import { GAME_CONSTANTS } from "../constants";
import { buildCardDefsMap } from "../data";
import { playCard } from "../engine/cards";
import { endPlayerTurn, isCombatWon, startPlayerTurn } from "../engine/combat";
import { drawCards } from "../engine/deck";
import { getLastingPower, rewardReceivedClog } from "../engine/lasting-powers";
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

  it("Silent Study rewards a turn of 3 cards or fewer", () => {
    const pile = Array(6).fill("strike") as string[];
    const hand = ["meditation", "defend", "defend", "defend"];
    let state = scene(hand, pile);
    state.player.currentHp = 30;
    // Played, it draws a card at once.
    expect(play(state, "h0").hand).toHaveLength(hand.length);
    state = ["h0", "h1", "h2"].reduce(play, state);
    const quiet = nextTurn(state);
    expect(quiet.hand).toHaveLength(1);
    expect(quiet.player.currentHp).toBe(32);
    const busy = nextTurn(play(state, "h3"));
    expect(busy.hand).toHaveLength(0);
    expect(busy.player.currentHp).toBe(30);
  });

  it("Frost Witch weakens everyone each turn, and turns it into Thorns", () => {
    const thorns = (state: CombatState) =>
      state.player.buffs.find(({ type }) => type === "THORNS")?.stacks ?? 0;
    const isWeak = ({ buffs }: CombatState["enemies"][number]) =>
      buffs.some((b) => b.type === "WEAK");
    const state = play(scene(["frost_witch"]), "h0");
    expect(state.enemies.every(isWeak)).toBe(true);
    expect(thorns(state)).toBe(0);
    const second = nextTurn(state);
    expect(second.enemies.every(isWeak)).toBe(true);
    expect(thorns(second)).toBe(2);
    // One Thorns per Weak enemy, however many stacks they hold.
    expect(thorns(nextTurn(second))).toBe(4);
  });

  it("Cosmic Archive pays for the first card archived in a turn", () => {
    const hand = ["cosmic_archive", "temple_archive", "strike"];
    const pile = Array(9).fill("strike") as string[];
    const start = scene([...hand, "strike", "strike", "strike"], pile);
    const plain = play(start, "h1");
    const state = play(play(start, "h0"), "h1");
    expect(state.player.block - plain.player.block).toBe(4);
    expect(state.player.focus - plain.player.focus).toBe(1);
    // The archived card is picked at random: play the next one from a new hand.
    const again = { ...state, hand: cards("n", hand.slice(1)) };
    expect(play(again, "n0").player.focus).toBe(state.player.focus);
  });

  it("Saga Keeper gives Strength for the first exhausted card of a turn", () => {
    const hand = ["saga_keeper", "griot_legacy", "labyrinth"];
    let state = play(scene([...hand, "dazed"]), "h0");
    expect(state.player.strength).toBe(0);
    state = play(play(state, "h1"), "h2");
    expect(state.player.strength).toBe(1);
    // The Dazed leaves at the end of the same turn.
    expect(endPlayerTurn(state).player.strength).toBe(1);
    const next = { ...nextTurn(state), hand: cards("n", ["griot_legacy"]) };
    expect(play(next, "n0").player.strength).toBe(2);
  });

  it("Epic Saga strikes every enemy at the end of the turn, and can win", () => {
    const state = play(scene(["epic_saga"]), "h0");
    expect(hp(state)).toEqual([500, 500]);
    expect(hp(endPlayerTurn(state))).toEqual([496, 496]);
    const almost = {
      ...state,
      enemies: state.enemies.map((e) => ({ ...e, currentHp: 4 })),
    };
    expect(isCombatWon(endPlayerTurn(almost))).toBe(true);
  });

  it("Blood Codex costs 8 HP, then feeds the hero every turn", () => {
    const start = scene(["blood_codex"]);
    const state = play(start, "h0");
    expect(state.player.currentHp).toBe(start.player.currentHp - 8);
    expect(state.player.strength).toBe(0);
    const third = nextTurn(nextTurn(state));
    expect(third.player.strength).toBe(2);
    expect(third.player.inkCurrent).toBe(2);
  });

  it("Green Man Verse answers three exhausted cards a turn at most", () => {
    const powers = ["griot_legacy", "labyrinth", "starborn_omen", "epic_saga"];
    let state = scene(["green_man_verse", ...powers]);
    state.player.currentHp = 30;
    state = ["h0", "h1", "h2", "h3", "h4"].reduce(play, state);
    expect(state.player.buffs).toEqual([
      expect.objectContaining({ type: "THORNS", stacks: 3 }),
    ]);
    expect(state.player.currentHp).toBe(33);
  });

  it("Anansi Codex pays once a turn, for a drawn or a received Status", () => {
    const state = play(
      scene(["cosmic_spider"], ["dazed", "dazed", "strike"]),
      "h0"
    );
    const drawn = drawCards(state, 2, rng());
    expect(drawn.player.strength).toBe(1);
    expect(drawn.player.inkCurrent).toBe(1);
    const received = {
      ...state,
      discardPile: cards("r", ["shrouded_omen"]),
    };
    const paid = rewardReceivedClog(state, received);
    expect(paid.player.strength).toBe(1);
    expect(rewardReceivedClog(state, paid)).toBe(paid);
    expect(rewardReceivedClog(state, state)).toBe(state);
    expect(drawCards(nextTurn(drawn), 1, rng()).player.strength).toBe(1);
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
