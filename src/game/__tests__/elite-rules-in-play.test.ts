// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  createGameReducer,
  type GameAction,
} from "@/app/game/_providers/game-reducer";
import { makeTestRunState } from "@/test/factories/game-state";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { computeIncomingDamage } from "../engine/incoming-damage";
import { applyInkPower } from "../engine/ink";
import { createRNG } from "../engine/rng";
import type { CardInstance } from "../schemas/cards";
import type { CombatState } from "../schemas/combat-state";
import type { RunState } from "../schemas/run-state";

const enemyDefs = buildEnemyDefsMap(),
  cardDefs = buildCardDefsMap();
const card = (
  definitionId: string,
  instanceId: string,
  upgradeBranch?: "A" | "B"
): CardInstance => ({
  instanceId,
  definitionId,
  upgraded: upgradeBranch !== undefined,
  upgradeBranch,
});

/** A fight of the D2 as the game itself plays it, relics included. */
function fight(
  id: string,
  { relicIds = [], seed = id, deck }: Partial<RunState> = {},
  ability?: string
) {
  const reducer = createGameReducer({
    cardDefs,
    enemyDefs,
    allyDefs: buildAllyDefsMap(),
    rng: createRNG(seed),
  });
  const run = reducer(
    makeTestRunState({
      floor: 1,
      selectedDifficultyLevel: 2,
      relicIds,
      deck:
        deck ??
        Array.from({ length: 12 }, (_, i) =>
          card(i % 2 ? "defend" : "strike", `c${i}`)
        ),
      rewriting: { fights: 0, fightsWithRewrite: 0, words: {} },
    }),
    { type: "START_COMBAT", payload: { enemyIds: [id] } }
  );
  const combat = run.combat!;
  const intentIndex = ability
    ? enemyDefs.get(id)!.abilities.findIndex(({ name }) => name === ability)
    : 0;
  const start = (
    changes: Partial<CombatState>,
    player: Partial<CombatState["player"]>
  ): RunState => ({
    ...run,
    combat: {
      ...combat,
      openingTrait: undefined,
      enemies: combat.enemies.map((e) => ({ ...e, intentIndex })),
      ...changes,
      player: { ...combat.player, currentHp: 60, maxHp: 60, ...player },
    },
  });
  const play = (state: RunState, ...actions: GameAction[]) =>
    actions.reduce(reducer, state);
  return { combat, start, play };
}
const playCard = (instanceId: string, targetId = ""): GameAction => ({
  type: "PLAY_CARD",
  payload: { instanceId, targetId: targetId || null, useInked: false },
});
const announced = ({ combat }: RunState) =>
  computeIncomingDamage(combat!, enemyDefs).player.total;
const inHand = ({ hand }: CombatState, id: string | undefined) =>
  hand.some(({ instanceId }) => instanceId === id);

describe("rules of the elites in the game itself", () => {
  it.each([[], ["energy_crystal"], ["solar_disc"]])(
    "watch a card still in hand after the relics (%s)",
    (...relicIds) => {
      for (let n = 0; n < 20; n++) {
        const seed = `opening${n}`;
        const { combat } = fight("valkyrie", { relicIds, seed });
        expect(inHand(combat, combat.markedCard?.cardId)).toBe(true);
        const { combat: wind } = fight("oya_harbinger", { relicIds, seed });
        expect(wind.windedCardIds).toHaveLength(2);
        expect(wind.windedCardIds!.every((id) => inHand(wind, id))).toBe(true);
      }
    }
  );

  it("do not take the HP cut by a relic for blows of the first turn", () => {
    const relicIds = ["mummy_linen_knot", "egypt_anubis_scale"];
    expect(fight("jormungandr_spawn", { relicIds }).combat.markedCard).toEqual(
      expect.objectContaining({ mark: "SQUEEZED" })
    );
    const { mechanicFlags } = fight("ink_archon", { relicIds }).combat
      .enemies[0]!;
    expect(mechanicFlags!.stolenInk).toBe(2);
  });

  it("read the cost of an upgraded card", () => {
    // Inkstone Blow costs 1 once upgraded this way, Silent Study still 2.
    const { combat } = fight("mi_go_surgeon", {
      deck: [
        ...["s1", "s2", "s3"].map((id) => card("strike", id)),
        card("heavy_strike", "cheaper", "B"),
        card("meditation", "costliest"),
      ],
    });
    expect(combat.swallowedCards!.map((c) => c.card.instanceId)).toEqual([
      "costliest",
    ]);
    const { start, play } = fight("huitzilopochtli_enforcer", {
      deck: [
        card("annotation", "free", "A"),
        ...["s1", "s2", "s3", "s4"].map((id) => card("strike", id)),
      ],
    });
    const { exhaustPile } = play(start({}, {}), {
      type: "BEGIN_ENEMY_TURN",
    }).combat!;
    expect(exhaustPile.map((c) => c.instanceId)).toEqual(["free"]);
  });

  it("the Valkyrie never calls a card the hero cannot play", () => {
    const { start, play } = fight(
      "valkyrie",
      {
        deck: Array.from({ length: 12 }, (_, i) =>
          card("mythic_blow", `m${i}`)
        ),
      },
      "Berserk Tempo"
    );
    const state = start({}, {});
    const { combat } = play(
      state,
      { type: "BEGIN_ENEMY_TURN" },
      {
        type: "EXECUTE_ENEMY_STEP",
        payload: { enemyInstanceId: state.combat!.enemies[0]!.instanceId },
      },
      { type: "FINALIZE_ENEMY_TURN" }
    );
    // Her own attack makes each card cost 1 more: 4 Energy, for 3 to spend.
    expect(combat!.playerDisruption.extraCardCost).toBe(1);
    expect(combat!.hand.length).toBeGreaterThan(0);
    expect(combat!.markedCard).toBeUndefined();
    expect(combat!.enemies[0]!.mechanicFlags!.strikePercent).toBe(0);
  });

  it("the Mi-Go Surgeon gives its card back for burnt Ink or a rewriting", () => {
    const { combat, start, play } = fight(
      "mi_go_surgeon",
      {},
      "Psychic Scalpel"
    );
    const target = combat.enemies[0]!.instanceId;
    const held = combat.swallowedCards![0]!.card.instanceId;
    const state = start(
      { hand: [...combat.hand, card("frappe_folle", "burn")] },
      { inkCurrent: 5, inkMax: 8, energyCurrent: 5 }
    );
    expect(inHand(state.combat!, held)).toBe(false);
    const burnt = play(state, playCard("burn", target)).combat!;
    expect(burnt.player.inkCurrent).toBe(0);
    expect(inHand(burnt, held)).toBe(true);
    const rewritten = play(state, {
      type: "REWRITE_INTENT",
      payload: { enemyInstanceId: target, word: "NUMBER" },
    }).combat!;
    expect(rewritten.player.inkCurrent).toBeLessThan(5);
    expect(inHand(rewritten, held)).toBe(true);
  });

  it("the attack of the Domovoi Titan follows Energy won by a discard", () => {
    const { start, play } = fight("domovoi_titan", {}, "Hearth Smash");
    const state = start(
      {
        hand: [
          card("bestiary_normal_cultist_scribe", "ask"),
          card("dazed", "clog"),
        ],
      },
      { energyCurrent: 1 }
    );
    const calm = announced(state);
    const spent = play(state, playCard("ask"));
    expect(announced(spent)).toBeGreaterThan(calm);
    const discarded = play(spent, {
      type: "RESOLVE_HAND_DISCARD",
      payload: { cardInstanceId: "clog" },
    });
    expect(discarded.combat!.player.energyCurrent).toBe(1);
    expect(announced(discarded)).toBe(calm);
  });

  it("the Ink of a hero takes a feather, like any blow", () => {
    const { start } = fight("quetzal_harbinger", {}, "Solar Talon");
    const state = start({}, { inkCurrent: 6, inkMax: 8 });
    const combat = applyInkPower(
      state.combat!,
      "ENCRE_NOIRE",
      null,
      cardDefs,
      createRNG("ink")
    );
    expect(combat.enemies[0]!.mechanicFlags!.feathers).toBe(3);
    expect(announced(state) - announced({ ...state, combat })).toBe(2);
  });
});
