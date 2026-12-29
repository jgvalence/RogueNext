import { beforeEach, describe, expect, it } from "vitest";
import type { CardDefinition } from "@/game/schemas/cards";
import { allCardDefinitions, getCardDefinitionById } from "@/game/data";
import { buildUpgradedCardDefinition } from "@/game/engine/card-upgrades";
import { i18n } from "@/lib/i18n";
import { makeTestCombat } from "@/test/factories/game-state";
import {
  agreeInNumber,
  applyAttackBonusToCardDefinition,
  describeUpgradeChanges,
  localizeCardDescription,
  localizeInkedDescription,
} from "./card-text";

const makeAttackCard = (): CardDefinition => ({
  id: "test_strike",
  name: "Test Strike",
  type: "ATTACK",
  energyCost: 1,
  inkCost: 0,
  targeting: "SINGLE_ENEMY",
  rarity: "COMMON",
  description: "Deal 6 damage.",
  effects: [{ type: "DAMAGE", value: 6 }],
  onRandomDiscardEffects: [],
  inkedVariant: {
    description: "Deal 9 damage.",
    effects: [{ type: "DAMAGE", value: 9 }],
    inkMarkCost: 1,
  },
  upgrade: null,
  isStarterCard: false,
  isCollectible: true,
  isStatusCard: false,
  isCurseCard: false,
  biome: "LIBRARY",
});

describe("Weak and Vulnerable", () => {
  const describeDebuff = (value: number, duration: number) =>
    localizeCardDescription(
      {
        ...makeAttackCard(),
        effects: [
          { type: "APPLY_DEBUFF", value, buff: "VULNERABLE", duration },
        ],
      },
      i18n.t
    );

  it("says how long they last whenever the number would mislead", async () => {
    await i18n.changeLanguage("fr");
    expect(describeDebuff(3, 2)).toContain("3 Vulnérable (2 tours)");
    expect(describeDebuff(2, 1)).toContain("2 Vulnérable (1 tour)");
    expect(describeDebuff(2, 2)).not.toContain("tour");
  });
});

describe("bleed", () => {
  it("says how many turns it lasts on every card that applies it", () => {
    for (const card of allCardDefinitions)
      for (const effect of card.effects)
        if (effect.type === "APPLY_DEBUFF" && effect.buff === "BLEED")
          expect(localizeCardDescription(card, i18n.t), card.id).toMatch(
            new RegExp(`Saignement[^.]*\\(${effect.duration ?? 4} tours\\)`)
          );
  });
});

describe("cards paid in HP", () => {
  it.each([
    ["blood_offering", 4],
    ["baba_yaga_deal", 4],
    ["blood_codex", 8],
  ])("says that %s costs HP instead of dealing damage", async (id, hp) => {
    const card = getCardDefinitionById(id)!;
    await i18n.changeLanguage("fr");
    expect(localizeCardDescription(card, i18n.t)).toContain(`Perd ${hp} PV`);
    expect(localizeCardDescription(card, i18n.t)).not.toContain("dégâts");
    await i18n.changeLanguage("en");
    expect(localizeCardDescription(card, i18n.t)).toContain(`Lose ${hp} HP`);
    await i18n.changeLanguage("fr");
  });
});

describe("cards that clutter the deck", () => {
  const nuisances = allCardDefinitions.filter(
    (card) => card.type === "STATUS" || card.type === "CURSE"
  );

  it.each(["fr", "en"])("says what each of them does (%s)", async (locale) => {
    await i18n.changeLanguage(locale);
    for (const card of nuisances)
      expect(
        localizeCardDescription(card, i18n.t).split(". ").length,
        card.id
      ).toBeGreaterThan(1);
    await i18n.changeLanguage("fr");
  });

  it("names the card an effect creates", () => {
    const shield = getCardDefinitionById("void_shield")!;
    expect(localizeCardDescription(shield, i18n.t)).toContain(
      "Ajoute 1 « Hébété » (injouable) à la défausse"
    );
    for (const card of allCardDefinitions)
      for (const effect of card.effects)
        if (effect.cardId)
          expect(getCardDefinitionById(effect.cardId), card.id).toBeDefined();
  });
});

describe("applyAttackBonusToCardDefinition", () => {
  it("updates normal and inked damage values for attack cards", () => {
    const boosted = applyAttackBonusToCardDefinition(makeAttackCard(), 2);

    expect(boosted.effects[0]).toEqual({ type: "DAMAGE", value: 8 });
    expect(boosted.inkedVariant?.effects[0]).toEqual({
      type: "DAMAGE",
      value: 11,
    });
  });

  it("leaves non-damage attack cards unchanged", () => {
    const scalingAttack: CardDefinition = {
      ...makeAttackCard(),
      effects: [{ type: "DAMAGE_PER_DEBUFF", value: 2, buff: "WEAK" }],
      inkedVariant: null,
    };

    const boosted = applyAttackBonusToCardDefinition(scalingAttack, 3);

    expect(boosted).toBe(scalingAttack);
  });
});

describe("localized card descriptions", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  it.each([
    ["fr", "+2 par carte", "3 cartes", "+6 si vous avez archivé", "défausse"],
    ["en", "+2 per card", "3 cards", "+6 if you archived", "discard pile"],
  ])(
    "explains conditional attack bonuses in %s",
    async (locale, draw, limit, archive, discard) => {
      await i18n.changeLanguage(locale);
      const t = i18n.t.bind(i18n);
      const oral = localizeCardDescription(
        getCardDefinitionById("oral_history")!,
        t
      );
      const apollo = localizeInkedDescription(
        getCardDefinitionById("apollos_archive")!,
        t
      );
      expect(oral).toContain(draw);
      expect(oral).toContain(limit);
      expect(apollo).toContain(archive);
      expect(apollo).toContain(discard);
    }
  );

  it("only shows the active bonus in hand, separate from the permanent bonus", () => {
    const combat = makeTestCombat({
      relicCounters: { turn_player_drawn_count: 2 },
      relicFlags: { turn_archive_recovered: true },
    });
    const t = i18n.t.bind(i18n);
    const oral = applyAttackBonusToCardDefinition(
      getCardDefinitionById("oral_history")!,
      1
    );
    const apollo = getCardDefinitionById("apollos_archive")!;
    expect(localizeCardDescription(oral, t, combat)).toContain("11 + 4 damage");
    expect(localizeInkedDescription(apollo, t, combat)).toContain(
      "8 + 6 damage"
    );
    expect(localizeCardDescription(oral, t)).toContain("11 damage");
    expect(localizeInkedDescription(apollo, t)).toContain("8 damage");
  });

  it("describes recursive_scratch normal, upgraded, and inked variants distinctly", () => {
    const base = getCardDefinitionById("recursive_scratch");

    expect(base).toBeDefined();

    const upgraded = buildUpgradedCardDefinition(base!);
    const baseDescription = localizeCardDescription(base!, i18n.t.bind(i18n));
    const upgradedDescription = localizeCardDescription(
      upgraded,
      i18n.t.bind(i18n)
    );
    const inkedDescription = localizeInkedDescription(base!, i18n.t.bind(i18n));
    const upgradedInkedDescription = localizeInkedDescription(
      upgraded,
      i18n.t.bind(i18n)
    );

    expect(baseDescription).toBe(
      "Deal 3 damage. Add 1 unupgraded copy of this card to your draw pile. Exhaust."
    );
    expect(upgradedDescription).toBe(
      "Deal 5 damage. Add 1 unupgraded copy of this card to your draw pile. Exhaust."
    );
    expect(inkedDescription).toBe(
      "Deal 3 damage. Add 2 unupgraded copies of this card to your draw pile. Exhaust. Upgrade a random card in hand."
    );
    expect(upgradedInkedDescription).toBe(
      "Deal 5 damage. Add 2 unupgraded copies of this card to your draw pile. Exhaust. Upgrade a random card in hand."
    );
  });
});

describe("what an upgrade changes", () => {
  const changesOf = (id: string, branch: "A" | "B") =>
    describeUpgradeChanges(getCardDefinitionById(id)!, branch, i18n.t);

  it.each(["fr", "en"])("is said for every card (%s)", async (locale) => {
    await i18n.changeLanguage(locale);
    for (const card of allCardDefinitions) {
      if (card.type === "STATUS" || card.type === "CURSE") continue;
      for (const branch of ["A", "B"] as const) {
        const changes = describeUpgradeChanges(card, branch, i18n.t);
        expect(changes, `${card.id} ${branch}`).not.toEqual([]);
        expect(new Set(changes).size, card.id).toBe(changes.length);
        for (const change of changes)
          expect(change, `${card.id} ${branch}`).not.toMatch(
            /undefined|NaN|\{\{|gameCard|[A-Z]_[A-Z]/
          );
        // The comparison would stay silent about a new Ink price.
        const upgraded = buildUpgradedCardDefinition(card, branch);
        expect(upgraded.inkCost, card.id).toBe(card.inkCost);
        expect(upgraded.inkedVariant?.inkMarkCost, card.id).toBe(
          card.inkedVariant?.inkMarkCost
        );
      }
    }
    await i18n.changeLanguage("fr");
  });

  it("puts the old and the new number side by side", () => {
    expect(changesOf("strike", "A")).toEqual(["Inflige 8 → 12 dégâts"]);
    expect(changesOf("strike", "B")[0]).toBe("Inflige 8 → 10 dégâts");
    expect(changesOf("heads_or_tails", "A")).toEqual([
      "Une chance sur deux : 24 → 32 dégâts, ou 8 → 11 dégâts et 2 énergie",
    ]);
  });

  it("never takes a rule away from a card", () => {
    for (const card of allCardDefinitions)
      for (const branch of ["A", "B"] as const)
        expect(changesOf(card.id, branch).join(" "), card.id).not.toContain(
          "N’a plus"
        );
  });

  it("keeps the inked version on one last line", () => {
    const changes = changesOf("rituel_interdit", "B");
    expect(changes.filter((line) => line.startsWith("Encre : "))).toHaveLength(
      1
    );
    expect(changes.at(-1)).toMatch(/^Encre : .*18 → 19.* · .*10 → 11/);
  });
});

describe("generated card texts", () => {
  it("announce Exhaust only on cards that exhaust", async () => {
    await i18n.changeLanguage("fr");
    const t = i18n.t.bind(i18n);
    for (const base of allCardDefinitions) {
      for (const card of [
        base,
        buildUpgradedCardDefinition(base, "A"),
        buildUpgradedCardDefinition(base, "B"),
      ]) {
        const exhausts = card.effects.some((e) => e.type === "EXHAUST");
        const announced = /Épuisement(\.|$)/.test(
          localizeCardDescription(card, t)
        );
        expect(announced, card.id).toBe(exhausts);
      }
    }
    expect(
      localizeCardDescription(getCardDefinitionById("dazed")!, t)
    ).toContain("S'épuise en fin de tour");
  });

  it("agree in number", () => {
    expect(agreeInNumber("Inflige 1 dégâts supplémentaires par Faible")).toBe(
      "Inflige 1 dégât supplémentaire par Faible"
    );
    expect(agreeInNumber("Inflige 11 dégâts")).toBe("Inflige 11 dégâts");
    expect(agreeInNumber("Défausse 1 carte(s) aléatoire(s)")).toBe(
      "Défausse 1 carte aléatoire"
    );
    expect(agreeInNumber("Remonte 2 carte(s) aléatoire(s) non statut")).toBe(
      "Remonte 2 cartes aléatoires non statut"
    );
  });
});

describe("effects written once", () => {
  const upgraded = (id: string, branch: "A" | "B" = "A") =>
    buildUpgradedCardDefinition(getCardDefinitionById(id)!, branch);

  it("adds up the same gain given twice in a row", async () => {
    await i18n.changeLanguage("fr");
    const sentences = /(Gagne[^.]*Force)\.\s*\1/i;
    for (const card of allCardDefinitions) {
      for (const definition of [
        card,
        upgraded(card.id, "A"),
        upgraded(card.id, "B"),
      ]) {
        expect(
          localizeCardDescription(definition, i18n.t),
          card.id
        ).not.toMatch(sentences);
        if (definition.inkedVariant)
          expect(
            localizeInkedDescription(definition, i18n.t),
            card.id
          ).not.toMatch(sentences);
      }
    }
  });

  it("writes half of the target's Poison in words", async () => {
    await i18n.changeLanguage("fr");
    const halves = allCardDefinitions.filter((card) =>
      card.effects.some(
        (effect) => effect.type === "PROPAGATE_DOT" && effect.value === 0.5
      )
    );
    expect(halves.length).toBeGreaterThan(0);
    for (const card of halves) {
      const text = localizeCardDescription(card, i18n.t);
      expect(text).toMatch(/la moitié/);
      expect(text).not.toMatch(/0[.,]5/);
    }
  });
});
