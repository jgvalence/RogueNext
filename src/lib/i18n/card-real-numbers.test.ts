import { beforeEach, describe, expect, it } from "vitest";
import {
  allCardDefinitions,
  buildCardDefsMap,
  getCardDefinitionById,
} from "@/game/data";
import { playCard } from "@/game/engine/cards";
import { createRNG } from "@/game/engine/rng";
import type { CombatState } from "@/game/schemas/combat-state";
import { i18n } from "@/lib/i18n";
import {
  applyAttackBonusToCardDefinition,
  localizeCardDescription,
} from "@/lib/i18n/card-text";
import { makeTestCombat } from "@/test/factories/game-state";

const cardDefs = buildCardDefsMap();

function hold(
  cardId: string,
  player: Partial<CombatState["player"]> = {},
  extra: Partial<CombatState> = {},
  withUpgradedCard = false
): CombatState {
  const base = makeTestCombat();
  return {
    ...base,
    player: { ...base.player, energyCurrent: 9, inkCurrent: 9, ...player },
    enemies: [
      { ...base.enemies[0]!, currentHp: 900, maxHp: 900, block: 0, buffs: [] },
    ],
    hand: [
      { instanceId: "played", definitionId: cardId, upgraded: false },
      ...(withUpgradedCard
        ? [{ instanceId: "other", definitionId: "defend", upgraded: true }]
        : []),
    ],
    ...extra,
  };
}

function hpLost(state: CombatState): number {
  const next = playCard(
    state,
    "played",
    state.enemies[0]!.instanceId,
    false,
    cardDefs,
    createRNG("numbers")
  );
  return 900 - next.enemies[0]!.currentHp;
}

const text = (cardId: string, state: CombatState, attackBonus = 0) =>
  localizeCardDescription(
    applyAttackBonusToCardDefinition(
      getCardDefinitionById(cardId)!,
      attackBonus
    ),
    i18n.t,
    state
  );

beforeEach(async () => {
  await i18n.changeLanguage("fr");
});

describe("a bonus for holding an upgraded card", () => {
  it("joins the hit instead of adding Strength a second time", () => {
    const strength = { strength: 4 };
    expect(hpLost(hold("trace_tranchant", strength))).toBe(12);
    expect(hpLost(hold("trace_tranchant", strength, {}, true))).toBe(16);
    expect(
      hpLost(
        hold("trace_tranchant", strength, { nextCardDoubleDamage: true }, true)
      )
    ).toBe(28);
  });

  it("needs another card: an upgraded card does not count for itself", () => {
    const alone = hold("trace_tranchant");
    alone.hand = [{ ...alone.hand[0]!, upgraded: true }];
    const both = hold("trace_tranchant", {}, {}, true);
    both.hand = [{ ...both.hand[0]!, upgraded: true }, both.hand[1]!];
    expect(hpLost(alone)).toBe(11);
    expect(hpLost(both)).toBe(17);
  });

  it("is written right after the hit on every card that has one", () => {
    const cards = allCardDefinitions.filter((card) =>
      card.effects.some((e) => e.type === "DAMAGE_BONUS_IF_UPGRADED_IN_HAND")
    );
    expect(cards.length).toBeGreaterThan(4);
    for (const card of cards) {
      const types = card.effects.map((e) => e.type);
      expect(types.indexOf("DAMAGE_BONUS_IF_UPGRADED_IN_HAND"), card.id).toBe(
        types.indexOf("DAMAGE") + 1
      );
    }
  });
});

describe("a card that copies the last one played", () => {
  const inkedText = (lastPlayedCardDefinitionId?: string) =>
    localizeCardDescription(
      {
        ...getCardDefinitionById("annotated_thesis")!,
        effects:
          getCardDefinitionById("annotated_thesis")!.inkedVariant!.effects,
      },
      i18n.t,
      hold("annotated_thesis", {}, { lastPlayedCardDefinitionId })
    );

  it("names it during a fight, or says there is none", () => {
    expect(inkedText("bear_claw")).toContain("Copie « Griffe d'ours » en main");
    expect(inkedText()).toContain("Aucune carte à copier");
  });

  it("finds none right after another card that copies", () => {
    const state = hold(
      "exploit_weakness",
      {},
      { lastPlayedCardDefinitionId: "bear_claw" }
    );
    const next = playCard(
      state,
      "played",
      state.enemies[0]!.instanceId,
      true,
      cardDefs,
      createRNG("copy")
    );
    expect(next.hand.map(({ definitionId }) => definitionId)).toEqual([
      "bear_claw",
    ]);
    expect(next.lastPlayedCardDefinitionId).toBeUndefined();
  });
});

describe("the real number in parentheses", () => {
  it("appears only when it differs from the printed one", () => {
    expect(text("trace_tranchant", hold("trace_tranchant"))).toContain(
      "Inflige 8 dégâts."
    );
    expect(
      text("trace_tranchant", hold("trace_tranchant", { strength: 4 }), 1)
    ).toContain(
      "Inflige 9 (13) dégâts. Si vous avez une autre carte améliorée"
    );
    expect(text("defend", hold("defend", { focus: 1 }))).toContain("(");
  });

  it("counts the Strength the card has just given", () => {
    const state = hold("bear_claw", { strength: 4 });
    state.enemies[0]!.buffs = [{ type: "WEAK", stacks: 1, duration: 2 }];
    expect(text("bear_claw", state)).toMatch(
      /8 \(12\) dégâts.*7 \(12\) dégâts/
    );
    expect(hpLost(state)).toBe(24);
  });

  it("goes down when the hero is Weak", () => {
    const weak = hold("trace_tranchant", {
      buffs: [{ type: "WEAK", stacks: 1, duration: 2 }],
    });
    expect(text("trace_tranchant", weak)).toContain("Inflige 8 (6) dégâts");
  });

  it("says 0 when a petrified hero cannot gain Block", () => {
    const petrified = hold("defend", {
      focus: 1,
      buffs: [{ type: "STONEBOUND", stacks: 1, duration: 3 }],
    });
    expect(text("defend", petrified)).toContain("6 (0)");
    const next = playCard(
      petrified,
      "played",
      null,
      false,
      cardDefs,
      createRNG("numbers")
    );
    expect(next.player.block).toBe(petrified.player.block);
  });

  it("is what the engine deals, for every single-hit attack", () => {
    const situations: [Partial<CombatState["player"]>, Partial<CombatState>][] =
      [
        [{ strength: 4 }, {}],
        [
          {
            strength: 3,
            buffs: [{ type: "WEAK", stacks: 1, duration: 2 }],
          },
          {},
        ],
        [{ strength: 2 }, { nextCardDoubleDamage: true }],
        [{ strength: 2 }, { relicFlags: { echoing_inkstone_owned: true } }],
      ];
    let checked = 0;
    for (const card of allCardDefinitions) {
      const hits = card.effects.filter((e) => e.type.includes("DAMAGE"));
      if (
        card.type !== "ATTACK" ||
        hits.length !== 1 ||
        hits[0]!.type !== "DAMAGE" ||
        // These change Strength or the target before the hit.
        card.effects.findIndex((e) => e.type === "DAMAGE") !== 0 ||
        // The wound it opens takes HP too, beyond the hit.
        card.effects.some((e) => e.type === "TRIGGER_BLEED")
      )
        continue;
      for (const [player, extra] of situations) {
        const state = hold(card.id, player, extra);
        const shown = /(\d+)(?: \((\d+)\))? dégât/.exec(text(card.id, state));
        expect(Number(shown?.[2] ?? shown?.[1]), card.id).toBe(hpLost(state));
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(150);
  });
});
