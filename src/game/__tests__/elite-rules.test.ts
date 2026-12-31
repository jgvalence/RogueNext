// @vitest-environment node
import { describe, expect, it } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { getBuffStacks } from "../engine/buffs";
import { canPlayCard, playCard } from "../engine/cards";
import { getCardEnergyCost } from "../engine/card-cost";
import {
  beginFirstTurn,
  checkCombatEnd,
  endPlayerTurn,
  initCombat,
  startPlayerTurn,
} from "../engine/combat";
import {
  getEliteRule,
  SOUL_CARD_ID,
  synchronizeEliteRules,
} from "../engine/elite-rules";
import { executeOneEnemyTurn } from "../engine/enemies";
import { getEnemyIntentRuleExtras } from "../engine/enemy-intent-preview";
import { computeIncomingDamage } from "../engine/incoming-damage";
import { createRNG } from "../engine/rng";
import type { CombatState } from "../schemas/combat-state";

const enemyDefs = buildEnemyDefsMap(),
  cardDefs = buildCardDefsMap();

function fight(id: string, level: number, ability: string): CombatState {
  const deck = Array.from({ length: 12 }, (_, i) => ({
    instanceId: `s${i}`,
    definitionId: "strike",
    upgraded: false,
  }));
  const rng = createRNG("elite");
  const start = initCombat(
    makeTestRunState({ floor: 1, selectedDifficultyLevel: level, deck }),
    [id],
    enemyDefs,
    buildAllyDefsMap(),
    cardDefs,
    rng
  );
  const combat = beginFirstTurn(start, rng);
  return synchronizeEliteRules({
    ...combat,
    enemyDamageScale: 1,
    openingTrait: undefined,
    player: {
      ...makeTestCombat().player,
      currentHp: 60,
      maxHp: 60,
      block: 0,
      inkCurrent: 0,
      inkMax: 5,
      energyCurrent: 9,
    },
    allies: [],
    enemies: combat.enemies.slice(0, 1).map((e) => ({
      ...e,
      intentIndex: enemyDefs
        .get(id)!
        .abilities.findIndex(({ name }) => name === ability),
    })),
  });
}
const withPlayer = (
  state: CombatState,
  player: Partial<CombatState["player"]>
): CombatState =>
  synchronizeEliteRules({ ...state, player: { ...state.player, ...player } });
const withInk = (state: CombatState, inkCurrent: number) =>
  withPlayer(state, { inkCurrent });
const withHp = (state: CombatState, currentHp: number): CombatState => ({
  ...state,
  enemies: state.enemies.map((e, i) => (i === 0 ? { ...e, currentHp } : e)),
});
/** The hero has no Block left when the blow lands. */
const bare = (state: CombatState) =>
  withPlayer(state, { block: 0, buffs: [], energyCurrent: 9 });
const act = (state: CombatState) =>
  executeOneEnemyTurn(
    state,
    state.enemies[0]!,
    enemyDefs.get(state.enemies[0]!.definitionId)!,
    createRNG("act"),
    enemyDefs
  );
/** HP lost, after checking that the forecast announced the same number. */
function lose(state: CombatState): number {
  const lost = state.player.currentHp - act(state).player.currentHp;
  expect(computeIncomingDamage(state, enemyDefs).player.hpLoss).toBe(lost);
  return lost;
}
const play = (state: CombatState, definitionId: string, id = "played") =>
  playCard(
    {
      ...state,
      hand: [
        ...state.hand.filter(({ instanceId }) => instanceId !== id),
        { instanceId: id, definitionId, upgraded: false },
      ],
    },
    id,
    state.enemies[0]!.instanceId,
    false,
    cardDefs,
    createRNG("play")
  );
const badge = (state: CombatState) => getEliteRule(state, state.enemies[0]!);
const elite = (state: CombatState) => state.enemies[0]!;
const next = (state: CombatState) =>
  startPlayerTurn(act(endPlayerTurn(state)), createRNG("turn"));

describe("rules of the elites", () => {
  it("each Ink kept calms Sekhmet's Chosen, three at most", () => {
    const losses = (level: number) =>
      [0, 1, 3, 5].map((ink) =>
        lose(withInk(fight("sekhmet_chosen", level, "Sun's Wrath"), ink))
      );
    expect(losses(0)).toEqual([14, 14, 14, 14]);
    expect(losses(1)).toEqual([17, 15, 11, 11]);
    expect(losses(2)).toEqual([19, 17, 13, 13]);
  });

  it("the exact number of cards softens the blow of Morrigan's Chosen", () => {
    const start = fight("morrigan_chosen", 2, "War Crow");
    const { value } = badge(start)!;
    expect(value).toBeGreaterThanOrEqual(2);
    let state = start;
    const losses = [lose(state)];
    for (let card = 1; card <= value + 1; card++) {
      state = play(state, "defend", `c${card}`);
      expect(badge(state)).toMatchObject({ value, max: card });
      losses.push(lose(bare(state)));
    }
    // 17 written: 24 when angry, 12 with the right number.
    expect(losses).toEqual([...Array<number>(value).fill(24), 12, 24]);
    // Another number each turn, counted from zero.
    const later = startPlayerTurn(act(state), createRNG("turn"));
    expect(badge(later)!.max).toBe(0);
    expect(badge(later)!.value).not.toBe(value);
    expect(lose(fight("morrigan_chosen", 1, "War Crow"))).toBe(24);
    expect(lose(fight("morrigan_chosen", 0, "War Crow"))).toBe(17);
  });

  it("Koschei's Herald recovers until its soul is played", () => {
    const start = fight("koschei_herald", 2, "Bone Lance");
    const cards = [...start.hand, ...start.drawPile];
    expect(cards.filter((c) => c.definitionId === SOUL_CARD_ID)).toHaveLength(
      1
    );
    const enemy = start.enemies[0]!;
    const heal = Math.ceil(enemy.maxHp * 0.12);
    const hurt = {
      ...start,
      enemies: [{ ...enemy, currentHp: 20 }],
    };
    expect(getEnemyIntentRuleExtras(hurt, hurt.enemies[0]!)).toContainEqual({
      source: "ability",
      type: "HEAL_SELF",
      value: heal,
    });
    expect(act(hurt).enemies[0]!.currentHp).toBe(20 + heal);
    const broken = play(hurt, SOUL_CARD_ID);
    expect(getBuffStacks(broken.enemies[0]!.buffs, "VULNERABLE")).toBe(1);
    expect(badge(broken)).toBeNull();
    expect(act(broken).enemies[0]!.currentHp).toBe(20);
  });

  it("the soul breaks when exhausted and leaves with the Herald", () => {
    const start = fight("koschei_herald", 1, "Bone Lance");
    const souls = ({ hand, drawPile, discardPile }: CombatState) =>
      [...hand, ...drawPile, ...discardPile].filter(
        (c) => c.definitionId === SOUL_CARD_ID
      ).length;
    const exhausted = play(
      {
        ...start,
        exhaustPile: [
          { instanceId: "x", definitionId: SOUL_CARD_ID, upgraded: false },
        ],
      },
      "defend"
    );
    expect(badge(exhausted)).toBeNull();
    const last = {
      ...start,
      enemies: [{ ...start.enemies[0]!, currentHp: 1 }],
    };
    const pile = { ...last, drawPile: [...last.hand, ...last.drawPile] };
    expect(souls(pile)).toBeGreaterThan(0);
    expect(souls(play(pile, "strike"))).toBe(0);
    // D0 plays without it.
    const calm = fight("koschei_herald", 0, "Bone Lance");
    expect(souls(calm)).toBe(0);
    expect(badge(calm)).toBeNull();
  });

  it("the Ink Archon strikes with the Ink it steals, and spills it", () => {
    const start = withInk(fight("ink_archon", 2, "Ink Flood"), 5);
    // 16 written, 2 Ink already stolen.
    expect(lose(start)).toBe(20);
    const robbed = act(start);
    expect(robbed.player.inkCurrent).toBe(3);
    expect(badge(robbed)!.value).toBe(4);
    const spill = Number(badge(robbed)!.spill);
    const full = elite(robbed).currentHp;
    const almost = synchronizeEliteRules(withHp(robbed, full - spill + 1));
    expect(badge(almost)!.value).toBe(4);
    const spilt = synchronizeEliteRules(withHp(robbed, full - spill));
    expect(badge(spilt)!.value).toBe(0);
    expect(spilt.player.inkCurrent).toBe(5);
    // A heavy turn empties it, but the Ink it steals right after is kept.
    const after = synchronizeEliteRules(act(spilt));
    expect(after.player.inkCurrent).toBe(3);
    expect(badge(after)!.value).toBe(2);
  });

  it("the Tome Colossus hits harder while its cover holds", () => {
    const start = fight("tome_colossus", 2, "Titan Crush");
    const cover = Math.ceil(elite(start).maxHp * 0.12);
    expect(elite(start).block).toBe(cover);
    expect(getBuffStacks(elite(start).buffs, "THORNS")).toBe(2);
    // 17 written, a quarter more.
    expect(lose(start)).toBe(21);
    const broken = play(
      { ...start, enemies: [{ ...elite(start), block: 1 }] },
      "strike"
    );
    expect(getBuffStacks(elite(broken).buffs, "THORNS")).toBe(0);
    expect(lose(bare(broken))).toBe(17);
    expect(elite(next(broken)).block).toBe(cover);
  });

  it("the Venom Wyrm sheds its ailments once, at half its HP", () => {
    const start = fight("venom_wyrm", 1, "Serpent Strike");
    const buffs = [
      { type: "POISON" as const, stacks: 9 },
      { type: "WEAK" as const, stacks: 1, duration: 2 },
    ];
    const half = Math.floor(elite(start).maxHp / 2);
    const sick = (hp: number) =>
      synchronizeEliteRules({
        ...start,
        enemies: [{ ...elite(start), currentHp: hp, buffs }],
      });
    expect(elite(sick(half + 1)).buffs).toEqual(buffs);
    const molted = sick(half);
    expect(elite(molted).buffs.map(({ type }) => type)).toEqual(["STRENGTH"]);
    expect(badge(molted)).toBeNull();
    const again = {
      ...molted,
      enemies: [{ ...elite(molted), currentHp: 5, buffs }],
    };
    expect(elite(synchronizeEliteRules(again)).buffs).toEqual(buffs);
  });

  it("the Valkyrie takes the card she called, or lets it be played", () => {
    const start = fight("valkyrie", 2, "Divine Spear");
    const { cardId } = start.markedCard!;
    // 18 written, 40 % more until the card is played.
    expect(lose(start)).toBe(25);
    const answered = play(start, "strike", cardId);
    expect(answered.markedCard).toBeUndefined();
    expect(lose(bare(answered))).toBe(18);
    const ignored = endPlayerTurn(start);
    expect(ignored.exhaustPile.map((c) => c.instanceId)).toEqual([cardId]);
    expect(act(ignored).player.currentHp).toBe(60 - 25);
    expect(next(start).markedCard).toBeDefined();
  });

  it("the Jormungandr Spawn lets the card go once hurt enough", () => {
    const start = fight("jormungandr_spawn", 1, "Serpent Crush");
    const { cardId } = start.markedCard!;
    const grip = Number(badge(start)!.max);
    expect(canPlayCard(start, cardId, cardDefs)).toBe(false);
    expect(play(start, "strike", cardId).discardPile).toEqual([]);
    const hurt = (hp: number) =>
      synchronizeEliteRules(withHp(start, elite(start).maxHp - hp));
    expect(canPlayCard(hurt(grip - 1), cardId, cardDefs)).toBe(false);
    expect(badge(hurt(grip - 1))!.value).toBe(1);
    expect(canPlayCard(hurt(grip), cardId, cardDefs)).toBe(true);
    // The hand is discarded as usual at the end of the turn.
    const ended = endPlayerTurn(start);
    expect(ended.discardPile.map((c) => c.instanceId)).toContain(cardId);
    expect(ended.markedCard).toBeUndefined();
  });

  it("the last card of the turn decides the charge of the Minotaur", () => {
    const start = fight("minotaur", 2, "Axe Swing");
    expect(lose(start)).toBe(21);
    const guarded = play(start, "defend", "c1");
    expect(lose(bare(guarded))).toBe(15);
    const rash = play(guarded, "strike", "c2");
    expect(lose(bare(rash))).toBe(21);
    expect(getBuffStacks(elite(act(rash)).buffs, "VULNERABLE")).toBe(1);
    expect(getBuffStacks(elite(act(guarded)).buffs, "VULNERABLE")).toBe(0);
    expect(getEnemyIntentRuleExtras(rash, elite(rash))).toHaveLength(1);
  });

  it("a heavy card gives the Lernaean Broodling another head", () => {
    const start = fight("lernaean_broodling", 2, "Acid Spew");
    expect(badge(start)!.cut).toBe(Math.ceil(elite(start).maxHp * 0.15));
    const withCut = (state: CombatState, cut: number): CombatState => ({
      ...state,
      enemies: [
        {
          ...elite(state),
          currentHp: 90,
          mechanicFlags: { ...elite(state).mechanicFlags, cut },
        },
      ],
    });
    // Strike deals 8. What an Ink power dealt before the card does not count.
    const light = play(withHp(withCut(start, 8), 60), "strike", "c1");
    expect(elite(light).currentHp).toBe(52);
    expect(badge(light)!.value).toBe(0);
    let state = play(withCut(light, 7), "strike", "c2");
    expect(badge(state)!.value).toBe(1);
    const buffs = { ...bare(state), enemies: [{ ...elite(state) }] };
    // 11 written and one bite of 4.
    expect(lose(buffs)).toBe(15);
    // The bite lands before the Vulnerable of this attack: 13 and 4.
    const overwhelm = fight("lernaean_broodling", 2, "Venomous Overwhelm");
    const headed = play(withCut(overwhelm, 7), "strike", "c1");
    expect(lose(bare(headed))).toBe(17);
    for (const id of ["c3", "c4", "c5"])
      state = play(withCut(state, 7), "strike", id);
    expect(badge(state)!.value).toBe(3);
  });

  it("Anubis' Champion rises unless the last blow is heavy enough", () => {
    const start = fight("anubis_champion", 1, "Judgment");
    const { value, max } = badge(start)!;
    const risen = checkCombatEnd(
      synchronizeEliteRules(withHp(start, 1 - Number(max)))
    );
    expect(elite(risen).currentHp).toBe(value);
    expect(risen.phase).not.toBe("COMBAT_WON");
    expect(badge(risen)).toBeNull();
    const dead = (state: CombatState, hp: number) =>
      checkCombatEnd(synchronizeEliteRules(withHp(state, hp))).phase;
    expect(dead(start, -Number(max))).toBe("COMBAT_WON");
    expect(dead(risen, 0)).toBe("COMBAT_WON");
    // The engine does leave the excess of a real blow below zero.
    expect(elite(play(withHp(start, 1), "strike")).currentHp).toBe(value);
  });

  it("the Elder Hybrid learns from cards of the same type in a row", () => {
    let state = fight("elder_hybrid", 2, "Rend Reality");
    const losses = [lose(state)];
    for (const [id, card] of [
      ["c1", "strike"],
      ["c2", "strike"],
      ["c3", "defend"],
      ["c4", "defend"],
      ["c5", "strike"],
    ] as const) {
      state = play(state, card, id);
      losses.push(lose(bare(state)));
    }
    expect(losses).toEqual([19, 19, 21, 21, 23, 23]);
    expect(badge(next(state))!.value).toBe(0);
  });

  it("the Mi-Go Surgeon gives the cards back when Ink is spent", () => {
    const start = fight("mi_go_surgeon", 1, "Psychic Scalpel");
    expect(start.swallowedCards).toHaveLength(1);
    const { card } = start.swallowedCards![0]!;
    expect(start.hand).not.toContainEqual(card);
    // Only one jar in D1.
    expect(next(start).swallowedCards).toHaveLength(1);
    const spent = synchronizeEliteRules({ ...start, analyticsInkSpent: 1 });
    expect(spent.swallowedCards).toEqual([]);
    expect(spent.hand).toContainEqual(card);
    const won = play(withHp(start, 1), "strike");
    expect(won.swallowedCards).toEqual([]);
    expect(won.hand).toContainEqual(card);
    const two = next(fight("mi_go_surgeon", 2, "Psychic Scalpel"));
    expect(two.swallowedCards).toHaveLength(2);
  });

  it("each blow takes a feather off the Quetzal Harbinger", () => {
    let state = fight("quetzal_harbinger", 2, "Solar Talon");
    // 18 written, 2 for each of the 4 feathers.
    const losses = [lose(state)];
    for (const id of ["c1", "c2"]) {
      state = play(state, "strike", id);
      losses.push(lose(bare(state)));
    }
    expect(losses).toEqual([26, 24, 22]);
    expect(badge(next(state))!.value).toBe(4);
  });

  it("the Enforcer takes a card in tribute, or bleeds", () => {
    const start = fight("huitzilopochtli_enforcer", 2, "Sun Cleave");
    // 18 written, and the tribute of this turn already counts.
    expect(lose(start)).toBe(20);
    const paid = endPlayerTurn(start);
    expect(paid.exhaustPile).toHaveLength(1);
    expect(act(paid).player.currentHp).toBe(60 - 20);
    const later = next(start);
    expect(badge(later)!.value).toBe(2);
    const empty = synchronizeEliteRules({ ...start, hand: [] });
    expect(lose(empty)).toBe(18);
    const bled = endPlayerTurn(empty);
    expect(elite(bled).currentHp).toBe(
      elite(start).currentHp - Number(badge(start)!.wound)
    );
    expect(elite(endPlayerTurn(withHp(empty, 2))).currentHp).toBe(1);
  });

  it("the heaviest elites are softer in D1", () => {
    const colossus = fight("tome_colossus", 1, "Titan Crush");
    expect(badge(colossus)).toMatchObject({
      cover: Math.ceil(elite(colossus).maxHp * 0.1),
      thorns: 1,
      anger: 25,
    });
    // 4 feathers worth 1 each, and a tribute of 1.
    expect(lose(fight("quetzal_harbinger", 1, "Solar Talon"))).toBe(22);
    expect(lose(fight("huitzilopochtli_enforcer", 1, "Sun Cleave"))).toBe(19);
  });

  it("each card played is a step away from the Wild Hunt Hound", () => {
    let state = fight("wild_hunt_hound", 1, "Hunt Strike");
    const losses = [lose(state)];
    for (const id of ["c1", "c2", "c3", "c4", "c5"]) {
      state = play(state, "defend", id);
      losses.push(lose(bare(state)));
    }
    expect(losses).toEqual([25, 23, 21, 19, 17, 17]);
    expect(badge(next(state))!.steps).toBe(0);
  });

  it("the Domovoi Titan wants 1 Energy left", () => {
    const start = fight("domovoi_titan", 1, "Hearth Smash");
    expect(lose(withPlayer(start, { energyCurrent: 1 }))).toBe(18);
    expect(lose(withPlayer(start, { energyCurrent: 0 }))).toBe(21);
  });

  it("the first card picks the road of Legba's Emissary", () => {
    const start = fight("legba_emissary", 1, "Crossroad Spear");
    expect(lose(start)).toBe(20);
    const war = play(start, "strike", "c1");
    expect(lose(bare(war))).toBe(20);
    expect(elite(war).block).toBe(0);
    const peace = play(start, "defend", "c1");
    expect(elite(peace).block).toBe(7);
    expect(lose(bare(play(peace, "strike", "c2")))).toBe(18);
  });

  it("the wind of Oya's Harbinger weighs on the right of the hand", () => {
    const start = fight("oya_harbinger", 2, "Storm Spear");
    const cost = (state: CombatState, id: string) =>
      getCardEnergyCost(state, {}, 1, id);
    const ids = start.hand.map(({ instanceId }) => instanceId);
    expect(ids.map((id) => cost(start, id))).toEqual([
      ...ids.slice(2).map(() => 1),
      2,
      2,
    ]);
    const played = play(start, "strike", ids.at(-1)!);
    expect(played.player.energyCurrent).toBe(9 - 2);
    const won = play(withHp(start, 1), "strike");
    expect(cost(won, ids.at(-1)!)).toBe(1);
  });

  it.each([...enemyDefs.values()].filter((e) => e.isElite).map(({ id }) => id))(
    "%s has a rule from D1 on, and none in an older save",
    (id) => {
      const ability = enemyDefs.get(id)!.abilities[0]!.name;
      expect(badge(fight(id, 1, ability))).not.toBeNull();
      expect(badge(fight(id, 0, ability))).toBeNull();
      const start = fight(id, 2, ability);
      const old = {
        ...start,
        markedCard: undefined,
        enemies: [{ ...elite(start), mechanicFlags: {}, buffs: [], block: 0 }],
      };
      expect(badge(old)).toBeNull();
      const after = next(old);
      expect(elite(after).mechanicFlags?.strikeHit).toBeUndefined();
      expect(after.markedCard).toBeUndefined();
    }
  );
});
