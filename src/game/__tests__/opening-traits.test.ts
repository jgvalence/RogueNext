import { describe, expect, it } from "vitest";
import { makeTestRunState } from "@/test/factories/game-state";
import { GAME_CONSTANTS } from "../constants";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { characterDefinitions } from "../data/characters";
import { getBuffStacks } from "../engine/buffs";
import { playCard } from "../engine/cards";
import { endPlayerTurn, initCombat, startPlayerTurn } from "../engine/combat";
import { executeEnemiesTurn, finalizeEnemyRound } from "../engine/enemies";
import { computeIncomingDamage } from "../engine/incoming-damage";
import { applyInkPower, canUseInkPower } from "../engine/ink";
import { gainInk } from "../engine/ink-gain";
import { REWRITE_COSTS } from "../engine/intent-rewrite";
import { computeMetaBonuses } from "../engine/meta";
import {
  getEnemyHitModifier,
  getScribeOpeningBlock,
} from "../engine/opening-traits";
import { applyRelicsOnCombatStart } from "../engine/relics";
import { createRNG } from "../engine/rng";
import { CombatStateSchema, type CombatState } from "../schemas/combat-state";

const cards = buildCardDefsMap();
const enemies = buildEnemyDefsMap();
const allies = buildAllyDefsMap();
const rng = () => createRNG("opening");
const card = (definitionId: string, instanceId = definitionId) => ({
  definitionId,
  instanceId,
  upgraded: false,
});

function fight(characterId: string, ids = ["ink_slime", "ink_slime"]) {
  const state = initCombat(
    makeTestRunState({ characterId, relicIds: [] }),
    ids,
    enemies,
    allies,
    cards,
    rng()
  );
  state.player.inkCurrent = 6;
  state.player.inkPerCardChance = 0;
  state.enemyDamageScale = 1;
  return state;
}

function reload(state: CombatState) {
  return CombatStateSchema.parse(JSON.parse(JSON.stringify(state)));
}

describe("Ink reserves", () => {
  it.each([
    ["scribe", 5],
    ["bibliothecaire", 3],
    ["griot", 3],
    ["fou", 3],
  ])(
    "give the %s %i Ink at most, then what relics and stories add",
    (characterId, reserve) => {
      const start = (relicIds: string[], stories: string[]) =>
        applyRelicsOnCombatStart(
          initCombat(
            makeTestRunState({
              characterId,
              relicIds,
              metaBonuses: computeMetaBonuses(stories),
            }),
            ["ink_slime"],
            enemies,
            allies,
            cards,
            rng()
          ),
          relicIds
        ).player;
      expect(start([], [])).toMatchObject({ inkCurrent: 0, inkMax: reserve });
      expect(start(["ancient_quill"], ["papyrus_d_ani"]).inkMax).toBe(
        reserve + 3
      );
    }
  );

  it("let every hero use a first power and rewrite an attack from the start", () => {
    for (const { powers, startingInkMax } of characterDefinitions) {
      expect(GAME_CONSTANTS.INK_POWER_COSTS[powers[0]]).toBeLessThanOrEqual(
        startingInkMax
      );
      expect(REWRITE_COSTS.NUMBER).toBeLessThanOrEqual(startingInkMax);
    }
  });
});

describe("character openings", () => {
  it("allows saving enough Ink for Silence without filling the gauge at combat start", () => {
    const metaBonuses = computeMetaBonuses([
      "traite_de_lenergie",
      "livre_des_morts",
      "hymne_a_re",
      "textes_des_pyramides",
      "papyrus_d_ani",
      "le_rituel_du_soleil",
    ]);
    expect(metaBonuses.unlockedPowerSlots).toEqual([1, 2, 3]);
    const opening = initCombat(
      makeTestRunState({
        characterId: "bibliothecaire",
        metaBonuses,
        relicIds: [],
      }),
      ["ink_slime"],
      enemies,
      allies,
      cards,
      rng()
    );
    expect(opening.player).toMatchObject({ inkCurrent: 2, inkMax: 4 });
    expect(canUseInkPower(gainInk(opening, 1), "SILENCE")).toBe(false);
    const charged = reload(gainInk(opening, 2));
    expect(canUseInkPower(charged, "SILENCE")).toBe(true);
    const silenced = applyInkPower(
      charged,
      "SILENCE",
      charged.enemies[0]!.instanceId,
      cards,
      rng()
    );
    expect(silenced.player.inkCurrent).toBe(0);
    expect(getBuffStacks(silenced.enemies[0]!.buffs, "STUN")).toBe(1);
  });

  it.each([
    [1, 0],
    [2, 0],
    [3, 8],
    [4, 16],
  ])(
    "grants the Scribe flat Block once with %i living enemies",
    (count, block) => {
      const state = fight("scribe", Array(4).fill("ink_slime"));
      for (const enemy of state.enemies.slice(count)) enemy.currentHp = 0;
      state.hand = [
        card("parchemin_de_soin", "a"),
        card("parchemin_de_soin", "b"),
      ];
      state.player.block = 3;
      state.player.focus = 5;
      expect(getScribeOpeningBlock(state)).toBe(block);
      // The card itself grants Block and scales with Focus. Isolate the trait.
      const control = playCard(
        { ...state, openingTrait: undefined },
        "a",
        null,
        true,
        cards,
        rng()
      );
      const first = playCard(state, "a", null, true, cards, rng());
      expect(first.player.block - control.player.block).toBe(block);
      expect(getScribeOpeningBlock(first)).toBe(0);
      const second = playCard(reload(first), "b", null, true, cards, rng());
      expect(second.hand).toHaveLength(0);
      const controlAgain = playCard(
        reload(control),
        "b",
        null,
        true,
        cards,
        rng()
      );
      expect(second.player.block - controlAgain.player.block).toBe(block);
    }
  );

  it("respects Stonebound without losing the Scribe's Weak effect", () => {
    const state = fight("scribe", Array(3).fill("ink_slime"));
    state.player.buffs = [{ type: "STONEBOUND", stacks: 1 }];
    state.hand = [card("parchemin_de_soin")];
    expect(getScribeOpeningBlock(state)).toBe(0);
    const next = playCard(state, "parchemin_de_soin", null, true, cards, rng());
    expect(next.player.block).toBe(0);
    expect(
      next.enemies.every((enemy) => getBuffStacks(enemy.buffs, "WEAK") === 1)
    ).toBe(true);
  });

  it.each(["bibliothecaire", "fou"])(
    "keeps the power of %s ready through unrelated cards",
    (id) => {
      const state = fight(id);
      const trait = state.openingTrait;
      state.hand = [card("parchemin_de_soin")];
      const next = playCard(
        state,
        "parchemin_de_soin",
        null,
        true,
        cards,
        rng()
      );
      expect(trait).toBe(id === "fou" ? "FOU_DEBT" : "BIBLIOTHECAIRE_ARCHIVE");
      expect(next.openingTrait).toBe(trait);
      expect(next.enemies).toEqual(state.enemies);
    }
  );

  describe("the Librarian's first archive", () => {
    const archiveFight = () => {
      const state = fight("bibliothecaire");
      state.player.energyCurrent = 9;
      state.player.focus = 4;
      state.hand = [
        card("temple_archive", "a"),
        card("temple_archive", "b"),
        card("strike", "c"),
        card("strike", "d"),
      ];
      return state;
    };
    // The card has Block of its own: compare with the same play, power spent.
    const gain = (state: CombatState, id: string) => {
      const target = state.enemies[0]!.instanceId;
      const played = playCard(state, id, target, false, cards, rng());
      const control = playCard(
        { ...state, openingTrait: undefined },
        id,
        target,
        false,
        cards,
        rng()
      );
      return {
        played,
        block: played.player.block - control.player.block,
      };
    };

    it("grants 6 flat Block once per fight, even after a reload", () => {
      const first = gain(archiveFight(), "a");
      expect(first.played.archivedCards).toHaveLength(1);
      expect(first.block).toBe(6);
      expect(first.played.openingTrait).toBeUndefined();
      const next = reload(first.played);
      next.hand = [card("temple_archive", "b"), card("strike", "c")];
      const second = gain(next, "b");
      expect(second.played.archivedCards).toHaveLength(2);
      expect(second.block).toBe(0);
      const turn = startPlayerTurn(endPlayerTurn(second.played), rng());
      expect(turn.openingTrait).toBeUndefined();
    });

    it("stays ready when there is nothing to archive", () => {
      const state = archiveFight();
      state.hand = [card("temple_archive", "a")];
      state.drawPile = [];
      const { played, block } = gain(state, "a");
      expect(played.archivedCards).toHaveLength(0);
      expect(block).toBe(0);
      expect(played.openingTrait).toBe("BIBLIOTHECAIRE_ARCHIVE");
    });

    it("respects Stonebound", () => {
      const state = archiveFight();
      state.player.buffs = [{ type: "STONEBOUND", stacks: 1 }];
      const { played, block } = gain(state, "a");
      expect(played.archivedCards).toHaveLength(1);
      expect(block).toBe(0);
    });
  });

  it("erases the Fool's first debt only, from a power or from a card", () => {
    const state = fight("fou");
    state.player.energyCurrent = 3;
    state.hand = [
      card("frisson_du_risque", "a"),
      card("frisson_du_risque", "b"),
    ];
    const doubled = applyInkPower(state, "DOUBLE_MISE", null, cards, rng());
    expect(doubled.nextCardDoubleDamage).toBe(true);
    expect(doubled.pendingEnergyDebt).toBe(0);
    expect(doubled.openingTrait).toBeUndefined();

    const target = state.enemies[0]!.instanceId;
    const control = playCard(
      { ...state, openingTrait: undefined },
      "a",
      target,
      false,
      cards,
      rng()
    );
    const first = playCard(state, "a", target, false, cards, rng());
    expect(control.pendingEnergyDebt).toBe(2);
    expect(first.pendingEnergyDebt).toBe(0);
    expect(first.player.energyCurrent).toBe(control.player.energyCurrent);
    const second = playCard(reload(first), "b", target, false, cards, rng());
    expect(second.pendingEnergyDebt).toBe(2);
    const next = startPlayerTurn(endPlayerTurn(second), rng());
    expect(next.player.energyCurrent).toBe(next.player.energyMax - 2);
  });

  it("only spends the Scribe's opening on a paid inked variant", () => {
    const state = fight("scribe");
    state.hand = [
      card("parchemin_de_soin", "a"),
      card("parchemin_de_soin", "b"),
    ];
    state.player.inkCurrent = 1;
    expect(playCard(state, "a", null, true, cards, rng())).toBe(state);
    const plain = playCard(state, "a", null, false, cards, rng());
    plain.player.inkCurrent = 5;
    const power = applyInkPower(plain, "SEAL", null, cards, rng());
    expect(power.usedInkPowersThisTurn).toContain("SEAL");
    expect(power.openingTrait).toBe("SCRIBE_INK");
    expect(power.enemies).toEqual(state.enemies);
    power.player.inkCurrent = 3;
    const played = playCard(reload(power), "b", null, true, cards, rng());
    expect(played.openingTrait).toBeUndefined();
    for (const enemy of played.enemies) {
      expect(enemy.buffs).toContainEqual({
        type: "WEAK",
        stacks: 1,
        duration: 1,
      });
    }
    const next = startPlayerTurn(
      finalizeEnemyRound(endPlayerTurn(reload(played))),
      rng()
    );
    next.hand = [card("parchemin_de_soin")];
    next.player.inkCurrent = 3;
    const again = playCard(next, "parchemin_de_soin", null, true, cards, rng());
    expect(again.hand).toHaveLength(0);
    expect(again.enemies.every((e) => !getBuffStacks(e.buffs, "WEAK"))).toBe(
      true
    );
  });

  it("leaves dead enemies and longer Weak effects alone", () => {
    const state = fight("scribe");
    state.enemies[0]!.currentHp = 0;
    state.enemies[1]!.buffs = [{ type: "WEAK", stacks: 2, duration: 3 }];
    state.hand = [card("parchemin_de_soin")];
    const played = playCard(
      state,
      "parchemin_de_soin",
      null,
      true,
      cards,
      rng()
    );
    expect(played.enemies).toEqual(state.enemies);
    expect(played.openingTrait).toBeUndefined();
  });

  it("requires a real beat, keeps the opening through a miss and never refreshes it", () => {
    const state = fight("griot");
    state.hand = [
      card("rythme_mortel", "a"),
      card("strike"),
      card("rythme_mortel", "b"),
    ];
    const miss = playCard(state, "a", null, false, cards, rng());
    expect(miss.openingTrait).toBe("GRIOT_REFRAIN");
    const attack = playCard(
      miss,
      "strike",
      state.enemies[0]!.instanceId,
      false,
      cards,
      rng()
    );
    const beat = playCard(attack, "b", null, false, cards, rng());
    expect(beat.rhythmStreak).toBe(1);
    expect(beat.openingTrait).toBe("GRIOT_REFRAIN_ACTIVE");
    const second = startPlayerTurn(endPlayerTurn(beat), rng());
    expect(second.openingTrait).toBeUndefined();
    const again = applyInkPower(second, "VENIN", null, cards, rng());
    expect(again.rhythmStreak).toBe(2);
    expect(again.openingTrait).toBeUndefined();
  });

  it("updates each attack with current ailments even after the first beat", () => {
    const state = fight("griot");
    const first = state.enemies[0]!;
    first.buffs = [{ type: "STRENGTH", stacks: 1 }];
    const beat = applyInkPower(
      state,
      "SAIGNEMENT",
      first.instanceId,
      cards,
      rng()
    );
    expect(beat.openingTrait).toBe("GRIOT_REFRAIN_ACTIVE");
    expect(getEnemyHitModifier(beat, beat.enemies[0]!)).toBe(-2);
    const second = beat.enemies[1]!;
    expect(getEnemyHitModifier(beat, second)).toBe(0);
    second.buffs = [
      { type: "POISON", stacks: 1 },
      { type: "BLEED", stacks: 1 },
    ];
    expect(getEnemyHitModifier(beat, second)).toBe(-2);
    const venom = applyInkPower(beat, "VENIN", null, cards, rng());
    expect(getEnemyHitModifier(venom, venom.enemies[0]!)).toBe(-2);
    expect(getEnemyHitModifier(venom, venom.enemies[1]!)).toBe(-3);
    const poisoned = {
      ...venom.enemies[1]!,
      buffs: venom.enemies[1]!.buffs.filter((b) => b.type !== "BLEED"),
    };
    expect(getEnemyHitModifier(venom, poisoned)).toBe(-2);
  });

  it("keeps multi-hit damage and its preview in sync through a save", () => {
    const state = fight("griot", ["hydra_aspect"]);
    const beat = applyInkPower(state, "VENIN", null, cards, rng());
    const restored = reload(endPlayerTurn(beat));
    expect(restored.enemies).toHaveLength(3);
    const preview = computeIncomingDamage(restored, enemies).player;
    // Triple Fang and both heads are affected. Poison ticks only after the hits.
    expect(preview.total).toBe(3 * (6 - 2) + 2 * (4 - 2));
    expect(getBuffStacks(restored.enemies[0]!.buffs, "POISON")).toBe(2);
    const hit = executeEnemiesTurn(restored, enemies, rng());
    expect(restored.player.currentHp - hit.player.currentHp).toBe(
      preview.hpLoss
    );
    expect(getBuffStacks(hit.enemies[0]!.buffs, "POISON")).toBe(1);
  });
});
