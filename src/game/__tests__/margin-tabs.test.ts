import { describe, expect, it } from "vitest";
import { makeTestCombat } from "@/test/factories/game-state";
import { buildCardDefsMap } from "../data";
import { playCard } from "../engine/cards";
import { endPlayerTurn, startPlayerTurn } from "../engine/combat";
import { resolveEffects } from "../engine/effects";
import {
  applyRelicsOnCardPlayed,
  applyRelicsOnTurnEnd,
  MARGIN_TABS_ID,
} from "../engine/relics";
import { createRNG } from "../engine/rng";
import { CombatStateSchema, type CombatState } from "../schemas/combat-state";

const tabs = [MARGIN_TABS_ID];
const cards = buildCardDefsMap();
const rng = () => createRNG("margin-tabs");

function group(count = 3) {
  const state = makeTestCombat();
  state.enemies = Array.from({ length: count }, (_, i) => ({
    ...state.enemies[0]!,
    instanceId: `enemy-${i}`,
  }));
  state.hand = state.drawPile.map((card, i) => ({
    ...card,
    instanceId: `hand-${i}`,
  }));
  return state;
}

function play(state: CombatState, definitionId: string) {
  const before = {
    ...state,
    hand: [
      ...state.hand,
      { definitionId, instanceId: "play", upgraded: false },
    ],
  };
  const after = playCard(before, "play", null, false, cards, rng());
  return applyRelicsOnCardPlayed(after, tabs, "SKILL", { beforeState: before });
}

describe("Margin Tabs", () => {
  it("uses the actual draw, survives reload and grants Block only at turn end", () => {
    const played = play(group(), "catalogue");
    expect(played.player.block).toBe(0);
    const loaded = CombatStateSchema.parse(JSON.parse(JSON.stringify(played)));
    loaded.enemies[0]!.currentHp = 0;
    const projected = applyRelicsOnTurnEnd(loaded, tabs);
    const ended = endPlayerTurn(loaded, tabs);
    expect(projected.player.block).toBe(16);
    expect(ended.player.block).toBe(projected.player.block);
    expect(loaded.player.block).toBe(0);
    const next = startPlayerTurn(ended, rng(), tabs);
    expect(next.relicFlags?.turn_margin_tabs_ready).toBe(false);
    expect(endPlayerTurn(next, tabs).player.block).toBe(5);
  });

  it("can prepare by archiving even if the replacement draw is blocked", () => {
    const before = group(4);
    const after = {
      ...before,
      archivedCards: [{ ...before.drawPile[0]!, upgraded: true }],
      drawPile: before.drawPile.slice(1),
    };
    const ready = applyRelicsOnCardPlayed(after, tabs, "SKILL", {
      beforeState: before,
    });
    expect(endPlayerTurn(ready, tabs).player.block).toBe(16);
    expect(endPlayerTurn(ready, []).player.block).toBe(0);
    expect(
      endPlayerTurn({ ...ready, hand: ready.hand.slice(0, 2) }, tabs).player
        .block
    ).toBe(0);
  });

  it("retains the original bonus in small encounters or above the minimum", () => {
    expect(endPlayerTurn(play(group(2), "catalogue"), tabs).player.block).toBe(
      5
    );
    const ready = play(group(), "marque_page");
    ready.player.block = 19;
    expect(endPlayerTurn(ready, tabs).player.block).toBe(24);
    ready.player.block = 7;
    expect(endPlayerTurn(ready, tabs).player.block).toBe(16);
  });

  it("respects Stonebound even when the draw condition was met", () => {
    const ready = play(group(), "marque_page");
    ready.player.buffs = [{ type: "STONEBOUND", stacks: 1 }];
    ready.player.block = 2;
    expect(endPlayerTurn(ready, tabs).player.block).toBe(2);
  });

  it("does not count the Scribe opening Block as Block granted by the card", () => {
    const base = group();
    const before: CombatState = {
      ...base,
      openingTrait: "SCRIBE_INK",
      player: { ...base.player, inkCurrent: 5 },
      hand: [
        ...base.hand,
        { definitionId: "eldritch_pact", instanceId: "play", upgraded: false },
      ],
    };
    const after = playCard(before, "play", null, true, cards, rng());
    expect(after.openingTrait).toBeUndefined();
    expect(after.player.block).toBeGreaterThan(0);

    const ready = applyRelicsOnCardPlayed(after, tabs, "SKILL", {
      beforeState: before,
    });
    expect(ready.relicFlags?.turn_margin_tabs_ready).toBe(true);
    expect(endPlayerTurn(ready, tabs).player.block).toBe(
      Math.max(after.player.block + 5, 16)
    );
  });

  it("does not count the Librarian's first archive as Block granted by the card", () => {
    const base = group(4);
    const before: CombatState = {
      ...base,
      openingTrait: "BIBLIOTHECAIRE_ARCHIVE",
      player: { ...base.player, energyCurrent: 9 },
    };
    const after = resolveEffects(
      before,
      [{ type: "ARCHIVE_AND_DRAW", value: 1 }],
      { source: "player", target: "player", cardDefs: cards },
      rng()
    );
    expect(after.player.block).toBe(6);
    const ready = applyRelicsOnCardPlayed(after, tabs, "SKILL", {
      beforeState: before,
    });
    expect(ready.relicFlags?.turn_margin_tabs_ready).toBe(true);
  });

  it("excludes Block cards, earlier draws and draws diverted into the discard pile", () => {
    const defended = play(group(), "brace");
    expect(defended.player.block).toBeGreaterThan(0);
    expect(endPlayerTurn(defended, tabs).player.block).toBe(
      defended.player.block + 5
    );
    const before = group();
    before.relicCounters = { turn_drawn_count: 7 };
    const missed = applyRelicsOnCardPlayed(before, tabs, "SKILL", {
      beforeState: before,
    });
    expect(endPlayerTurn(missed, tabs).player.block).toBe(5);
    before.playerDisruption.drawsToDiscardRemaining = 3;
    // Catalogue also discards a card: keep three in hand after it.
    before.hand.push({ ...before.hand[0]!, instanceId: "spare" });
    const diverted = play(before, "catalogue");
    expect(diverted.relicCounters?.turn_drawn_count).toBe(7);
    expect(endPlayerTurn(diverted, tabs).player.block).toBe(5);
  });
});
