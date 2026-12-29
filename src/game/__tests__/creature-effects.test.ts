import { describe, expect, it } from "vitest";
import { makeTestCombat } from "@/test/factories/game-state";
import { buildCardDefsMap, enemyDefinitions } from "../data";
import {
  canPlayCard,
  canPlayCardInked,
  getCardPlayDetails,
  playCard,
} from "../engine/cards";
import { endPlayerTurn, startPlayerTurn } from "../engine/combat";
import {
  getSappedDamage,
  resolveHandDiscard,
} from "../engine/creature-effects";
import { executeOneEnemyTurn } from "../engine/enemies";
import { getEnemyIntentStrength } from "../engine/enemy-intent-preview";
import { createRNG } from "../engine/rng";
import { CombatStateSchema, type CombatState } from "../schemas/combat-state";
import type { BuffInstance } from "../schemas/entities";

const cardDefs = buildCardDefsMap();
const rng = () => createRNG("creature-effects");
const cards = (prefix: string, ids: string[]) =>
  ids.map((definitionId, i) => ({
    instanceId: `${prefix}${i}`,
    definitionId,
    upgraded: false,
  }));
const dossier = (id: string) => `bestiary_normal_${id}`;
const trophy = (id: string) => `bestiary_elite_${id}`;
const debuff = (type: BuffInstance["type"], stacks = 1): BuffInstance => ({
  type,
  stacks,
  duration: 3,
});

function scene(hand: string[], drawPile: string[] = []): CombatState {
  const base = makeTestCombat();
  return makeTestCombat({
    player: {
      ...base.player,
      currentHp: 50,
      inkPerCardChance: 0,
      energyCurrent: 10,
      drawCount: 0,
    },
    enemies: ["a", "b"].map((instanceId) => ({
      ...base.enemies[0]!,
      instanceId,
      currentHp: 200,
      maxHp: 200,
    })),
    hand: cards("h", hand),
    drawPile: cards("d", drawPile),
    discardPile: [],
    exhaustPile: [],
  });
}
const play = (state: CombatState, id = "h0", useInked = false) => {
  const card = state.hand.find((c) => c.instanceId === id)!;
  const { targeting } = cardDefs.get(card.definitionId)!;
  const target = targeting === "SINGLE_ENEMY" ? "a" : null;
  return playCard(state, id, target, useInked, cardDefs, rng());
};
const nextTurn = (state: CombatState) =>
  startPlayerTurn(endPlayerTurn(state), rng());
const withBuffs = (state: CombatState, ...buffs: BuffInstance[]) => ({
  ...state,
  enemies: state.enemies.map((enemy) =>
    enemy.instanceId === "a" ? { ...enemy, buffs } : enemy
  ),
});
const enemy = (state: CombatState, id = "a") =>
  state.enemies.find((e) => e.instanceId === id)!;
const stacks = (state: CombatState, type: BuffInstance["type"], id = "a") =>
  enemy(state, id).buffs.find((b) => b.type === type)?.stacks ?? 0;
const slime = enemyDefinitions.find((e) => e.id === "ink_slime")!;
const attack = (state: CombatState, id = "a") =>
  executeOneEnemyTurn(state, enemy(state, id), slime, rng());

describe("the cards drawn from the creatures", () => {
  it("Tomb Priest takes 1 Ink off the next inked card of this turn", () => {
    const inked = [...cardDefs.values()].find(
      (def) => def.inkedVariant?.inkMarkCost === 2 && def.type === "SKILL"
    )!;
    const start = scene([dossier("tomb_priest"), inked.id, inked.id]);
    start.player.inkCurrent = 1;
    expect(canPlayCardInked(start, "h1", cardDefs)).toBe(false);
    const state = play(start);
    expect(stacks(state, "VULNERABLE")).toBe(1);
    expect(canPlayCardInked(state, "h1", cardDefs)).toBe(true);
    expect(getCardPlayDetails(state, inked, false, true, 0).inkCost).toBe(1);
    // A card played without Ink leaves the discount alone.
    expect(canPlayCardInked(play(state, "h2"), "h1", cardDefs)).toBe(true);
    const spent = play(state, "h1", true);
    expect(getCardPlayDetails(spent, inked, false, true, 0).inkCost).toBe(2);
    expect(canPlayCardInked(nextTurn(state), "h1", cardDefs)).toBe(false);
  });

  it("Frost Troll keeps its Block for one turn only", () => {
    const state = play(scene([dossier("frost_troll")]));
    expect(state.player.block).toBe(4);
    const second = nextTurn(state);
    expect(second.player.block).toBe(4);
    expect(nextTurn(second).player.block).toBe(0);
  });

  it("Satyr draws one more from a target that already had 8 Poison", () => {
    const pile = ["strike", "strike", "strike"];
    const start = scene([dossier("satyr")], pile);
    // The 3 Poison of the card itself do not count.
    expect(play(withBuffs(start, debuff("POISON", 7))).hand).toHaveLength(1);
    const state = play(withBuffs(start, debuff("POISON", 8)));
    expect(state.hand).toHaveLength(2);
    expect(stacks(state, "POISON")).toBe(11);
  });

  it("Morrigan Wisp poisons the Weak enemies that attack this turn", () => {
    const state = play(scene([dossier("morrigan_wisp")]));
    expect(stacks(attack(state), "POISON")).toBe(3);
    expect(stacks(attack(nextTurn(state)), "POISON")).toBe(0);
    const strong = {
      ...state,
      enemies: state.enemies.map((e) => ({ ...e, buffs: [] })),
    };
    expect(stacks(attack(strong), "POISON")).toBe(0);
  });

  it("Gorgon lowers the next attack of an enemy that had both ailments", () => {
    const start = withBuffs(
      scene([dossier("gorgon")]),
      debuff("WEAK"),
      debuff("VULNERABLE")
    );
    const state = play(start);
    expect(getSappedDamage(enemy(state))).toBe(6);
    expect(getSappedDamage(enemy(state, "b"))).toBe(0);
    // The announced number already counts it.
    expect(getEnemyIntentStrength(state, enemy(state))).toBe(-6);
    const hurt = (before: CombatState) =>
      before.player.currentHp - attack(before).player.currentHp;
    // 7 - 6, then a quarter less.
    expect(hurt(start)).toBe(5);
    expect(hurt(state)).toBe(0);
    expect(getSappedDamage(enemy(attack(state)))).toBe(0);
  });

  it("Cultist Scribe lets the hero choose, and pays for a Status", () => {
    const start = scene(
      [dossier("cultist_scribe"), "strike"],
      ["dazed", "defend"]
    );
    const state = play(start);
    expect(state.hand).toHaveLength(3);
    expect(state.pendingHandDiscard).toEqual({ ink: 1 });
    expect(CombatStateSchema.parse(state).pendingHandDiscard).toEqual({
      ink: 1,
    });
    const discard = (definitionId: string) =>
      resolveHandDiscard(
        state,
        state.hand.find((card) => card.definitionId === definitionId)!
          .instanceId
      );
    const paid = discard("dazed");
    expect(paid.pendingHandDiscard).toBeUndefined();
    expect(paid.hand).toHaveLength(2);
    expect(paid.player.energyCurrent).toBe(state.player.energyCurrent + 1);
    expect(paid.player.inkCurrent).toBe(1);
    const unpaid = discard("strike");
    expect(unpaid.player).toEqual(state.player);
    expect(resolveHandDiscard(paid, "h1")).toBe(paid);
    // Nothing else in hand: nothing to choose.
    expect(
      play(scene([dossier("cultist_scribe")])).pendingHandDiscard
    ).toBeUndefined();
  });

  it("Draugr comes back once if its target survives", () => {
    const has = (state: CombatState) =>
      state.hand.some((card) => card.instanceId === "h0");
    const state = play(scene([dossier("draugr")]));
    expect(has(state)).toBe(false);
    const second = nextTurn(state);
    expect(has(second)).toBe(true);
    expect(second.discardPile).toHaveLength(0);
    expect(has(nextTurn(play(second)))).toBe(false);
    const weak = scene([dossier("draugr")]);
    weak.enemies[0]!.currentHp = 5;
    expect(has(nextTurn(play(weak)))).toBe(false);
  });

  it("Valkyrie rewards a death of this turn, not an older one", () => {
    const start = scene([trophy("valkyrie"), "strike"]);
    start.enemies[0]!.currentHp = 6;
    const calm = play(start);
    expect(calm.player.energyCurrent).toBe(8);
    expect(calm.player.currentHp).toBe(50);
    const state = play(play(start, "h1"));
    expect(state.player.energyCurrent).toBe(8);
    expect(state.player.currentHp).toBe(55);
    const later = nextTurn(play(start, "h1"));
    const late = play({ ...later, hand: cards("h", [trophy("valkyrie")]) });
    expect(late.player.currentHp).toBe(50);
  });

  it("Elder Hybrid feeds on the clogs of the discard, then removes them", () => {
    const start = {
      ...scene([trophy("elder_hybrid")]),
      discardPile: cards("x", ["dazed", "strike", "shrouded_omen"]),
    };
    const state = play(start);
    expect(enemy(state).currentHp).toBe(200 - 5 - 10);
    expect(state.discardPile.map((c) => c.definitionId)).toEqual(["strike"]);
    expect(state.exhaustPile).toHaveLength(3);
  });

  it("Winter Wolf hits harder after an Attack of the same turn", () => {
    const start = scene([dossier("winter_wolf"), "strike", "defend"]);
    const lost = (state: CombatState) => 200 - enemy(state).currentHp;
    expect(lost(play(start))).toBe(5);
    expect(lost(play(play(start, "h2")))).toBe(5);
    const strike = play(start, "h1");
    expect(lost(play(strike)) - lost(strike)).toBe(8);
    expect(canPlayCard(strike, "h0", cardDefs)).toBe(true);
  });
});
