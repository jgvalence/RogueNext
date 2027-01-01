import type { CardDefinition } from "../schemas/cards";
import { describe, expect, it } from "vitest";
import { allCardDefinitions } from "../data";
import { lootableCardDefinitions } from "../data/cards";
import { buildEffectPatternSignature } from "../engine/card-audit";
import {
  buildUpgradedCardDefinition,
  getCardUpgradeBranches,
} from "../engine/card-upgrades";

const collectibleCards = lootableCardDefinitions.filter(
  (card) =>
    card.isCollectible !== false &&
    card.type !== "STATUS" &&
    card.type !== "CURSE" &&
    !card.id.startsWith("bestiary_")
);

/** What a card does when played, then when a random discard takes it. */
const signatureOf = ({
  effects,
  onRandomDiscardEffects = [],
}: Pick<CardDefinition, "effects" | "onRandomDiscardEffects">) =>
  [effects, onRandomDiscardEffects].map(buildEffectPatternSignature).join("/");
/** Its B draws a second card, before the hand is counted. */
const SAME_EFFECTS_IN_B = ["brace"];

describe("divergent card upgrades", () => {
  it("offers two mechanically distinct branches for every collectible card", () => {
    for (const card of collectibleCards) {
      const [branchA, branchB] = getCardUpgradeBranches(card);
      const sameEffects =
        signatureOf(branchA) === signatureOf(branchB) &&
        !SAME_EFFECTS_IN_B.includes(card.id);
      const sameCost =
        (branchA.energyCost ?? card.energyCost) ===
        (branchB.energyCost ?? card.energyCost);
      expect(sameEffects && sameCost, card.id).toBe(false);
    }
  });

  it("makes upgrade B another card, unless one of the two costs less", () => {
    for (const card of collectibleCards) {
      const branches = getCardUpgradeBranches(card);
      if (branches.some(({ energyCost }) => energyCost !== undefined)) continue;
      if (SAME_EFFECTS_IN_B.includes(card.id)) continue;
      expect(signatureOf(branches[1]), card.id).not.toBe(signatureOf(card));
    }
  });

  it("preserves the branch choice in the upgraded definition", () => {
    const card = collectibleCards.find(
      (candidate) => candidate.id === "heavy_strike"
    )!;
    const branchA = buildUpgradedCardDefinition(card, "A");
    const branchB = buildUpgradedCardDefinition(card, "B");
    expect(branchA.effects).not.toEqual(branchB.effects);
  });

  it("also strengthens inked versions that do not say how", () => {
    const damage = (card: CardDefinition) =>
      card.inkedVariant!.effects.find(({ type }) => type === "DAMAGE")!.value;
    const silent = collectibleCards.filter(
      ({ inkedVariant }) =>
        inkedVariant?.effects.some(({ type }) => type === "DAMAGE") &&
        !inkedVariant.upgradedEffects
    );
    expect(silent.length).toBeGreaterThan(10);
    for (const card of silent)
      for (const branch of ["A", "B"] as const) {
        const upgraded = buildUpgradedCardDefinition(card, branch);
        // The upgrade that costs less changes nothing else.
        if (upgraded.energyCost < card.energyCost) continue;
        // Half of a single point is nothing: B then only brings its effect.
        expect(damage(upgraded), `${card.id}:${branch}`).toBeGreaterThanOrEqual(
          damage(card) + (branch === "A" ? 1 : 0)
        );
      }
  });

  // Fewer since 2026-12-29: cards that repeated another one were
  // withdrawn, and seventeen new ones arrived. Two more on 2027-01-01, then
  // eight to build a deck on.
  it("knows how many cards each character owns", () => {
    const owned = ["scribe", "bibliothecaire", "griot", "fou"].map(
      (characterId) =>
        collectibleCards.filter((card) => card.characterId === characterId)
          .length
    );
    expect(owned).toEqual([42, 37, 37, 36]);
  });
});

describe("useful upgrade bonuses", () => {
  const branches = allCardDefinitions.flatMap((card) =>
    card.type === "STATUS" || card.type === "CURSE"
      ? []
      : getCardUpgradeBranches(card).map((branch, index) => ({
          card,
          name: `${card.id}:${index === 0 ? "A" : "B"}`,
          effects: branch.effects,
        }))
  );

  it("only adds cards that exist", () => {
    const ids = new Set(allCardDefinitions.map((card) => card.id));
    const unknown = [
      ...branches,
      ...allCardDefinitions.map((card) => ({
        name: `${card.id}:inked`,
        effects: [
          ...card.effects,
          ...(card.inkedVariant?.effects ?? []),
          ...(card.inkedVariant?.upgradedEffects ?? []),
        ],
      })),
    ].flatMap(({ name, effects }) =>
      effects
        .filter((effect) => effect.cardId && !ids.has(effect.cardId))
        .map((effect) => `${name} ${effect.cardId}`)
    );
    expect(unknown).toEqual([]);
  });

  it("never adds a bonus the card itself prevents", () => {
    const dead = branches.filter(({ card, effects }) => {
      const base = new Set(card.effects.map((effect) => effect.type));
      const added = effects.filter((effect) => !base.has(effect.type));
      return added.some(
        ({ type }) =>
          (type === "RHYTHM_REWARD" && card.type === "POWER") ||
          (type === "EXACT_INK_REWARD" &&
            (base.has("GAIN_INK") || base.has("RHYTHM_REWARD")))
      );
    });
    expect(dead.map(({ name }) => name)).toEqual([]);
  });
});

describe("varied B upgrades", () => {
  const bonusOf = (card: (typeof allCardDefinitions)[number]) =>
    getCardUpgradeBranches(card)[1].effects.slice(card.effects.length);
  const owned = (characterId: string) =>
    allCardDefinitions.filter(
      (card) =>
        card.characterId === characterId &&
        card.type !== "STATUS" &&
        card.type !== "CURSE"
    );

  it.each(["scribe", "bibliothecaire", "griot", "fou"])(
    "gives %s at least six bonuses, none on more than a third of the cards",
    (characterId) => {
      const cards = owned(characterId);
      const counts = new Map<string, number>();
      for (const card of cards)
        for (const { type } of bonusOf(card))
          counts.set(type, (counts.get(type) ?? 0) + 1);
      expect(counts.size).toBeGreaterThanOrEqual(6);
      expect(Math.max(...counts.values())).toBeLessThanOrEqual(
        cards.length / 3
      );
    }
  );

  it("never adds a bonus that empties the Ink", () => {
    const emptying = allCardDefinitions.filter(
      (card) =>
        card.type !== "STATUS" &&
        card.type !== "CURSE" &&
        bonusOf(card).some(({ type }) =>
          ["DAMAGE_PER_CURRENT_INK", "BLOCK_PER_CURRENT_INK"].includes(type)
        )
    );
    expect(emptying.map((card) => card.id)).toEqual([]);
  });

  it("follows what the card does", () => {
    const type = (id: string) =>
      bonusOf(allCardDefinitions.find((card) => card.id === id)!)[0]!.type;
    expect(type("poison_quill")).toBe("PROPAGATE_DOT");
    expect(type("hermes_dash")).toBe("DAMAGE_PER_DOT_STACKS");
    expect(type("xipe_shield")).toBe("RETAIN_CARDS");
    expect(type("chuchotement")).toBe("BLOCK_PER_DEBUFF");
    expect(type("eclair_ephemere")).toBe("EXACT_ENERGY_REWARD");
  });
});
