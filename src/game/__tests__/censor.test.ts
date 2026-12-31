// @vitest-environment node
import { describe, expect, it } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import {
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
  enemyDefinitions,
} from "../data";
import { bossGuides } from "../data/boss-guides";
import { CENSOR_ID, censorDefinition } from "../data/censor";
import { applyBuff } from "../engine/buffs";
import { playCard } from "../engine/cards";
import {
  beginFirstTurn,
  endPlayerTurn,
  initCombat,
  startPlayerTurn,
} from "../engine/combat";
import { getCounterplayStrike } from "../engine/counterplay";
import { applyDamage } from "../engine/damage";
import { synchronizeEliteRules } from "../engine/elite-rules";
import {
  CENSOR_STYLES,
  getCensorUiState,
  readDeckStyle,
  type CensorStyle,
} from "../engine/elite-rules/the-censor";
import { executeOneEnemyTurn } from "../engine/enemies";
import { computeIncomingDamage } from "../engine/incoming-damage";
import { createRNG } from "../engine/rng";
import { runConditionDefinitions } from "../engine/run-conditions";
import type { CombatState } from "../schemas/combat-state";

const enemyDefs = buildEnemyDefsMap(),
  cardDefs = buildCardDefsMap();

const cards = (definitionId: string, count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    instanceId: `${definitionId}${i}`,
    definitionId,
    upgraded: false,
  }));

/** The first turn of the fight, his first copy set to `style`. */
function fight(style: CensorStyle, level = 2, ability = "Red Pencil") {
  const rng = createRNG("censor");
  const combat = beginFirstTurn(
    initCombat(
      makeTestRunState({
        floor: 3,
        selectedDifficultyLevel: level,
        deck: cards("strike"),
      }),
      [CENSOR_ID],
      enemyDefs,
      buildAllyDefsMap(),
      cardDefs,
      rng
    ),
    rng
  );
  return synchronizeEliteRules({
    ...combat,
    enemyDamageScale: 1,
    openingTrait: undefined,
    allies: [],
    player: {
      ...makeTestCombat().player,
      currentHp: 90,
      maxHp: 90,
      block: 0,
      inkCurrent: 5,
      inkMax: 5,
      energyCurrent: 9,
    },
    enemies: combat.enemies.map((e) => ({
      ...e,
      mechanicFlags: {
        ...e.mechanicFlags,
        copy1: CENSOR_STYLES.indexOf(style) + 1,
      },
      intentIndex: enemyDefs
        .get(CENSOR_ID)!
        .abilities.findIndex(({ name }) => name === ability),
    })),
  });
}
const censor = (state: CombatState) => state.enemies[0]!;
const ui = (state: CombatState) => getCensorUiState(state, censor(state))!;
const rate = (state: CombatState) => ui(state).copies[0]!.rate;
const sync = (state: CombatState, change: Partial<CombatState>) =>
  synchronizeEliteRules({ ...state, ...change });
const act = (state: CombatState) =>
  executeOneEnemyTurn(
    state,
    censor(state),
    enemyDefs.get(CENSOR_ID)!,
    createRNG("act"),
    enemyDefs
  );
/** HP lost, after checking that the forecast announced the same number. */
function lose(state: CombatState): number {
  const lost = state.player.currentHp - act(state).player.currentHp;
  expect(computeIncomingDamage(state, enemyDefs).player.hpLoss).toBe(lost);
  return lost;
}
const nextTurn = (state: CombatState) =>
  startPlayerTurn(act(endPlayerTurn(state)), createRNG("turn"));
const withEnemy = (
  state: CombatState,
  change: (enemy: CombatState["enemies"][number]) => Partial<typeof enemy>
) =>
  sync(state, { enemies: state.enemies.map((e) => ({ ...e, ...change(e) })) });
const strike = (state: CombatState, damage: number) =>
  withEnemy(state, (e) => applyDamage({ ...e, block: 0 }, damage));

describe("the Censor", () => {
  it("is never met on the way, and has a guide", () => {
    expect(enemyDefinitions.find(({ id }) => id === CENSOR_ID)).toMatchObject({
      isBoss: true,
      isScriptedOnly: true,
    });
    expect(bossGuides[CENSOR_ID]).toBeDefined();
    expect(
      runConditionDefinitions.some(({ id }) => id.includes(CENSOR_ID))
    ).toBe(false);
  });

  it("reads what stands out in the deck", () => {
    const deckOf = (match: (id: string) => boolean) =>
      [...cardDefs.keys()]
        .filter(match)
        .slice(0, 8)
        .flatMap((id) => cards(id, 1));
    const poison = [...cardDefs.values()]
      .filter(({ effects }) =>
        effects.some((e) => "buff" in e && e.buff === "POISON")
      )
      .map(({ id }) => id);
    expect(readDeckStyle(deckOf((id) => poison.includes(id)))).toBe("POISON");
    expect(readDeckStyle(cards("defend", 10))).toBe("BLOCK");
    expect(CENSOR_STYLES).toContain(readDeckStyle([]));
  });

  it("turns the Armor gained into damage, kept or not", () => {
    const start = fight("BLOCK");
    const gained = sync(start, { player: { ...start.player, block: 20 } });
    const spent = sync(gained, { player: { ...gained.player, block: 4 } });
    const again = sync(spent, { player: { ...spent.player, block: 14 } });
    const bonus = Math.floor(30 * rate(start));
    expect(ui(again).copies[0]).toMatchObject({ style: "BLOCK", value: bonus });
    expect(bonus).toBeGreaterThan(0);
    const bare = { ...again, player: { ...again.player, block: 0 } };
    expect(lose(bare) - lose(start)).toBe(bonus);
    // Armor always protects more than it gives him, even against two blows.
    expect(2 * rate(start)).toBeLessThan(1);
  });

  it("hits harder with the Strength of the hero", () => {
    const start = fight("STRENGTH");
    const strong = sync(start, { player: { ...start.player, strength: 6 } });
    const bonus = Math.floor(6 * rate(start));
    expect(lose(strong) - lose(start)).toBe(bonus);
    // Each blow of a double attack gains it.
    const [weak2, strong2] = [0, 6].map((strength) => {
      const twice = fight("STRENGTH", 2, "Struck Lines");
      return lose(sync(twice, { player: { ...twice.player, strength } }));
    });
    expect(strong2! - weak2!).toBe(2 * bonus);
  });

  it.each(["POISON", "BLEED"] as const)("%s on him feeds his blows", (buff) => {
    const start = fight(buff);
    const sick = withEnemy(start, (e) => ({
      buffs: applyBuff(e.buffs, buff, 20, buff === "BLEED" ? 3 : undefined),
    }));
    expect(ui(sick).copies[0]!.value).toBe(Math.floor(20 * rate(start)));
    expect(lose(sick) - lose(start)).toBe(Math.floor(20 * rate(start)));
  });

  it("counts Ink spent and cards drawn this turn, and cards exhausted", () => {
    const ink = fight("INK");
    const spent = sync(ink, {
      analyticsInkSpent: (ink.analyticsInkSpent ?? 0) + 3,
    });
    expect(lose(spent) - lose(ink)).toBe(3 * rate(ink));
    expect(ui(nextTurn(spent)).copies[0]!.value).toBe(0);

    const draw = fight("DRAW");
    const counters = draw.relicCounters ?? {};
    const drawn = sync(draw, {
      relicCounters: {
        ...counters,
        turn_drawn_count: (counters.turn_drawn_count ?? 0) + 4,
      },
    });
    // The hand of the turn is not counted, only what the hero draws.
    expect(ui(draw).copies[0]!.value).toBe(0);
    expect(censor(act(drawn)).block).toBe(4 * rate(draw));

    const exhaust = fight("EXHAUST");
    const burnt = sync(exhaust, {
      exhaustPile: [...exhaust.exhaustPile, ...cards("defend", 2)],
    });
    expect(lose(burnt) - lose(exhaust)).toBe(2 * rate(exhaust));
  });

  it("remembers each card exhausted since the fight began", () => {
    const start = fight("EXHAUST");
    const burnt = sync(start, { exhaustPile: cards("defend", 4) });
    expect(ui(nextTurn(burnt)).copies[0]!.value).toBe(4 * rate(start));
  });

  it("judges the fight at two thirds of his HP, erases at one third", () => {
    let state = fight("STRENGTH");
    const { maxHp } = censor(state);
    expect(ui(state)).toMatchObject({
      phase: 1,
      nextPhaseHp: Math.floor((maxHp * 2) / 3),
    });
    // One huge blow stops at the threshold.
    state = strike(state, 9999);
    expect(censor(state).currentHp).toBe(Math.floor((maxHp * 2) / 3));
    state = sync(state, { player: { ...state.player, block: 60 } });
    state = nextTurn(state);
    expect(ui(state)).toMatchObject({
      phase: 2,
      nextPhaseHp: Math.floor(maxHp / 3),
    });
    expect(ui(state).copies.map(({ style }) => style)).toEqual([
      "STRENGTH",
      "BLOCK",
    ]);

    state = nextTurn(strike(state, 9999));
    expect(ui(state)).toMatchObject({
      phase: 3,
      nextPhaseHp: null,
      copies: [],
    });

    // Nothing is copied any more, but a card played is gone.
    const [card] = state.hand;
    const played = playCard(
      sync(state, { player: { ...state.player, energyCurrent: 9 } }),
      card!.instanceId,
      censor(state).instanceId,
      false,
      cardDefs,
      createRNG("play")
    );
    for (const pile of [
      "hand",
      "drawPile",
      "discardPile",
      "exhaustPile",
    ] as const)
      expect(played[pile]).not.toContainEqual(card);
    expect(ui(played).erased).toBe(1);
    const armed = (from: CombatState) =>
      lose({
        ...from,
        player: { ...from.player, block: 0, buffs: [], currentHp: 90 },
        enemies: from.enemies.map((e) => ({ ...e, intentIndex: 0, buffs: [] })),
      });
    // And it strengthens his blows.
    expect(armed(played) - armed(state)).toBe(1);

    expect(censor(strike(played, 9999)).currentHp).toBe(0);
  });

  it("keeps every card before his last phase", () => {
    const state = fight("BLOCK");
    const [card] = state.hand;
    const played = playCard(
      state,
      card!.instanceId,
      censor(state).instanceId,
      false,
      cardDefs,
      createRNG("play")
    );
    expect(played.discardPile).toContainEqual(card);
  });

  it("answers allies with two of his attacks, like the other bosses", () => {
    const answers = censorDefinition.abilities.filter(({ name }) =>
      getCounterplayStrike(name, 1)
    );
    expect(answers.map(({ name }) => name)).toEqual([
      "Struck Lines",
      "Placed on the Index",
    ]);
  });

  it("announces the second blow on a hero he has just made Vulnerable", () => {
    const state = fight("BLOCK", 2, "Placed on the Index");
    const allies = [...buildAllyDefsMap().values()].slice(0, 2).map((def) => ({
      ...def,
      instanceId: def.id,
      definitionId: def.id,
      currentHp: 300,
      maxHp: 300,
      block: 0,
      buffs: [],
      intentIndex: 0,
    }));
    expect(lose({ ...state, allies })).toBeGreaterThan(lose(state));
  });
});
