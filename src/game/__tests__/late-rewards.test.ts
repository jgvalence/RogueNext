import { afterAll, describe, expect, it } from "vitest";
import { makeTestCombat } from "@/test/factories/game-state";
import { i18n } from "@/lib/i18n";
import { localizeCardDescription } from "@/lib/i18n/card-text";
import { buildCardDefsMap } from "../data";
import { lateEnemyDefinitions } from "../data/late-enemies";
import { relicDefinitions } from "../data/relics";
import { buildUpgradedCardDefinition } from "../engine/card-upgrades";
import { playCard } from "../engine/cards";
import { getEnemyKillRequirementForRelic } from "../engine/difficulty";
import { resolveEffect } from "../engine/effects";
import {
  borrowFace,
  EMBALMERS_WRAPS_MAX_BLOCK,
  NESTING_DOLL_BLOCK,
  STITCHED_COVER_MAX_BLOCK,
  ZENITH_DISC_STRENGTH,
} from "../engine/late-relics";
import { getOsirisUiState } from "../engine/osiris-judgment";
import { hasWhatRelicNeeds } from "../engine/relic-needs";
import {
  applyRelicsOnCardPlayed,
  applyRelicsOnCombatStart,
  applyRelicsOnInkSpent,
  applyRelicsOnTurnEnd,
  applyRelicsOnTurnStart,
  MARGIN_TABS_ID,
} from "../engine/relics";
import { createRNG } from "../engine/rng";
import { getTezcatlipocaUiState } from "../engine/tezcatlipoca";
import { forgetTurnCounters } from "../engine/turn-counters";
import type { CombatState } from "../schemas/combat-state";
import type { BuffInstance } from "../schemas/entities";

const cardDefs = buildCardDefsMap();
const rng = () => createRNG("late-rewards");
const dossier = (id: string) => `bestiary_normal_${id}`;

function scene(
  hand: string[],
  player: Partial<CombatState["player"]> = {}
): CombatState {
  const base = makeTestCombat();
  return makeTestCombat({
    player: {
      ...base.player,
      currentHp: 50,
      block: 0,
      strength: 0,
      focus: 0,
      inkPerCardChance: 0,
      energyCurrent: 10,
      ...player,
    },
    enemies: ["a", "b"].map((instanceId) => ({
      ...base.enemies[0]!,
      instanceId,
      block: 0,
      currentHp: 100,
      maxHp: 100,
    })),
    hand: hand.map((definitionId, i) => ({
      instanceId: `h${i}`,
      definitionId,
      upgraded: false,
    })),
    drawPile: [],
    discardPile: [],
    exhaustPile: [],
  });
}
const play = (state: CombatState, id = "h0") => {
  const { definitionId } = state.hand.find((c) => c.instanceId === id)!;
  const single = cardDefs.get(definitionId)!.targeting === "SINGLE_ENEMY";
  return playCard(state, id, single ? "a" : null, false, cardDefs, rng());
};
const hpLost = (state: CombatState, id = "a") =>
  100 - state.enemies.find((e) => e.instanceId === id)!.currentHp;
const hitHero = (state: CombatState, damage: number) =>
  resolveEffect(
    state,
    { type: "DAMAGE", value: damage },
    { source: { type: "enemy", instanceId: "a" }, target: "player" },
    rng()
  );
const start = (state: CombatState, ...relicIds: string[]) =>
  applyRelicsOnCombatStart(state, relicIds, rng());

describe("cards of the enemies met from D3 on", () => {
  it("hits harder for each other card kept in hand", () => {
    const alone = scene([dossier("abyssal_whisperer")]);
    expect(hpLost(play(alone))).toBe(4);
    const full = scene([dossier("abyssal_whisperer"), "defend", "defend"]);
    expect(hpLost(play(full))).toBe(4 + 2 * 2);
    // The second upgrade keeps a card, which feeds the next one.
    expect(
      buildUpgradedCardDefinition(
        cardDefs.get(dossier("abyssal_whisperer"))!,
        "B"
      ).effects
    ).toContainEqual({ type: "RETAIN_CARDS", value: 1 });
  });

  it("weaves Block with every card of the turn", () => {
    const first = scene([dossier("arachne_daughter")], { focus: 1 });
    expect(play(first).player.block).toBe(3 + 1);
    const state = scene([dossier("arachne_daughter"), "strike", "strike"]);
    const third = play(play(play(state, "h1"), "h2"));
    expect(third.player.block).toBe(3 * 3);
  });

  it("shows one face or the other, never both", () => {
    const bare = scene([dossier("kishi")]);
    expect(hpLost(play(bare))).toBe(13);
    expect(play(bare).player.block).toBe(0);
    const covered = scene([dossier("kishi")], { block: 2 });
    expect(hpLost(play(covered))).toBe(0);
    expect(play(covered).player.block).toBe(2 + 9);
  });

  it("keeps a doubled damage for a hit that lands", () => {
    const doubled = (block: number) => ({
      ...scene([dossier("kishi")], { block }),
      nextCardDoubleDamage: true,
    });
    expect(hpLost(play(doubled(0)))).toBe(26);
    expect(play(doubled(0)).nextCardDoubleDamage).toBeFalsy();
    expect(play(doubled(5)).nextCardDoubleDamage).toBe(true);
  });

  it("feeds on an enemy that fell this turn, this blow included", () => {
    const state = scene([dossier("valravn")]);
    expect(play(state).player.strength).toBe(0);
    const weak = {
      ...state,
      enemies: state.enemies.map((e) => ({ ...e, currentHp: 5 })),
    };
    expect(play(weak).player.strength).toBe(2);
  });

  it("feeds on a Matryoshka too, though its dolls take its place", () => {
    const state = scene([dossier("valravn"), "strike"]);
    state.enemies[0] = {
      ...state.enemies[0]!,
      definitionId: "iron_matryoshka",
      currentHp: 1,
    };
    const broken = play(state, "h1");
    expect(broken.enemies.some((e) => e.instanceId === "a")).toBe(false);
    const fed = playCard(broken, "h0", "b", false, cardDefs, rng());
    expect(fed.player.strength).toBe(2);
  });

  it("shows Tezcatlipoca the half that was played", () => {
    const echo = (block: number) => {
      const state = scene([dossier("kishi")], { block });
      state.enemies[0]!.definitionId = "tezcatlipoca_echo";
      return getTezcatlipocaUiState(play(state).enemies[0])?.slots;
    };
    expect(echo(0)).toMatchObject([{ family: "ATTACK", value: 12 }]);
    expect(echo(5)).toMatchObject([{ family: "BLOCK", value: 9 }]);
  });

  it("says what a card gives right now", async () => {
    const describe = (id: string, state: CombatState) =>
      localizeCardDescription(cardDefs.get(id)!, i18n.t.bind(i18n), state);
    const state = scene([dossier("abyssal_whisperer"), "strike", "strike"]);
    await i18n.changeLanguage("fr");
    expect(describe(dossier("abyssal_whisperer"), state)).toBe(
      "Inflige 4 dégâts. Inflige 2 dégâts par autre carte en main (4)."
    );
    expect(describe(dossier("arachne_daughter"), state)).toBe(
      "Gagne 3 armure par carte jouée ce tour, celle-ci comprise (3)."
    );
    await i18n.changeLanguage("en");
    expect(describe(dossier("kishi"), state)).toBe(
      "If you have no Block, deal 13 damage. If you have Block, gain 9 Block."
    );
  });

  afterAll(async () => {
    await i18n.changeLanguage("fr");
  });
});

describe("relics of the enemies met from D3 on", () => {
  it("opens two dolls, each smaller than the one before", () => {
    let state = start(scene([], { block: 5 }), "nesting_doll");
    state = hitHero(state, 5);
    expect(state.player.block).toBe(NESTING_DOLL_BLOCK[0]);
    state = hitHero(state, 3);
    expect(state.player.block).toBe(NESTING_DOLL_BLOCK[0] - 3);
    state = hitHero(state, 10);
    expect(state.player.block).toBe(NESTING_DOLL_BLOCK[1]);
    expect(hitHero(state, 10).player.block).toBe(0);
  });

  it("does not open a doll without Block to break", () => {
    const state = start(scene([]), "nesting_doll");
    expect(hitHero(state, 5).player.block).toBe(0);
    expect(hitHero(scene([], { block: 5 }), 5).player.block).toBe(0);
  });

  it("opens a doll even when Oak Geas answers the same hit", () => {
    const hero = scene([], { block: 5, currentHp: 35, maxHp: 80 });
    const state = hitHero(start(hero, "nesting_doll", "celtic_oak_geas"), 10);
    expect(state.player.block).toBe(8 + NESTING_DOLL_BLOCK[0]);
  });

  it("tells the hit that broke the Block, then the Block of the doll", () => {
    const state = start(scene([], { block: 5 }), "nesting_doll");
    expect(hitHero(state, 5).feedback?.events.slice(-2)).toMatchObject([
      { kind: "hit", target: "player", amount: 0, blocked: 5 },
      { kind: "armor", target: "player", amount: NESTING_DOLL_BLOCK[0] },
    ]);
  });

  it("counts the Block of the cover for a boss that watches it", () => {
    const boss = (state: CombatState) => ({
      ...state,
      enemies: [{ ...state.enemies[0]!, definitionId: "osiris_judgment" }],
    });
    const state = applyRelicsOnInkSpent(
      boss(start(scene([]), "stitched_cover")),
      2
    );
    expect(getOsirisUiState(state.enemies[0])?.blockGained).toBe(4);
  });

  it("keeps the Margin Tabs ready when the cover adds its Block", () => {
    const before = start(scene([]), "stitched_cover");
    const drawn = {
      ...applyRelicsOnInkSpent(before, 2),
      relicCounters: {
        ...applyRelicsOnInkSpent(before, 2).relicCounters,
        turn_drawn_count: 1,
      },
    };
    const after = applyRelicsOnCardPlayed(drawn, [MARGIN_TABS_ID], "SKILL", {
      beforeState: before,
    });
    expect(after.relicFlags?.turn_margin_tabs_ready).toBe(true);
  });

  it("borrows a face when the type changes, three times per turn", () => {
    const types = ["ATTACK", "ATTACK", "SKILL", "ATTACK", "POWER", "SKILL"];
    const blocks: number[] = [];
    let state = scene([]);
    for (const type of types) {
      state = applyRelicsOnCardPlayed(state, ["borrowed_face"], type);
      blocks.push(state.player.block);
    }
    expect(blocks).toEqual([0, 0, 2, 4, 6, 6]);
    // The first card of the next turn has nothing before it.
    const next = borrowFace(forgetTurnCounters(state), "ATTACK");
    expect(next.player.block).toBe(6);
  });

  it("turns spent Ink into Block, up to its cap each turn", () => {
    const state = start(scene([]), "stitched_cover");
    const once = applyRelicsOnInkSpent(state, 2);
    expect(once.player.block).toBe(4);
    expect(applyRelicsOnInkSpent(once, 5).player.block).toBe(
      STITCHED_COVER_MAX_BLOCK
    );
    expect(applyRelicsOnInkSpent(scene([]), 2).player.block).toBe(0);
  });

  it("turns the Poison of the most poisoned enemy into Block", () => {
    const wrapped = (...stacks: number[]) => {
      const state = scene([]);
      const poisoned = {
        ...state,
        enemies: state.enemies.map((e, i) => ({
          ...e,
          buffs: [
            { type: "POISON", stacks: stacks[i] ?? 0 },
          ] satisfies BuffInstance[],
        })),
      };
      return applyRelicsOnTurnEnd(poisoned, ["embalmers_wraps"]).player.block;
    };
    expect(wrapped(5, 3)).toBe(2);
    expect(wrapped(1, 40)).toBe(EMBALMERS_WRAPS_MAX_BLOCK);
    expect(wrapped()).toBe(0);
  });

  it("only offers the wraps to a hero who poisons", () => {
    const deck = (definitionId: string) => ({
      deck: [{ instanceId: "c", definitionId, upgraded: false }],
    });
    expect(hasWhatRelicNeeds("embalmers_wraps", deck("strike"))).toBe(false);
    expect(
      hasWhatRelicNeeds("embalmers_wraps", deck(dossier("briar_beast")))
    ).toBe(true);
  });

  it("raises the disc after each turn without HP lost", () => {
    const nextTurn = (state: CombatState, hp: number) =>
      applyRelicsOnTurnStart(
        { ...state, player: { ...state.player, currentHp: hp } },
        ["zenith_disc"],
        rng()
      );
    let state = start(scene([]), "zenith_disc");
    expect(state.player.strength).toBe(0);
    state = nextTurn(state, 50);
    expect(state.player.strength).toBe(ZENITH_DISC_STRENGTH);
    state = nextTurn(state, 44);
    expect(state.player.strength).toBe(ZENITH_DISC_STRENGTH);
    state = nextTurn(state, 44);
    expect(state.player.strength).toBe(2 * ZENITH_DISC_STRENGTH);
  });
});

it("gives each enemy met from D3 on its own reward after five wins", () => {
  const kills = relicDefinitions.flatMap(
    ({ id }) => getEnemyKillRequirementForRelic(id) ?? []
  );
  for (const { id, isScriptedOnly } of lateEnemyDefinitions) {
    if (isScriptedOnly) continue;
    const rewards = [
      ...kills.filter(({ enemyId }) => enemyId === id),
      ...(cardDefs.has(dossier(id)) ? [{ enemyId: id, count: 5 }] : []),
    ];
    expect(rewards, id).toEqual([{ enemyId: id, count: 5 }]);
  }
});
