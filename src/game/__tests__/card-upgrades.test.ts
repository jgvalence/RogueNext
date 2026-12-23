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

describe("divergent card upgrades", () => {
  it("offers two mechanically distinct branches for every collectible card", () => {
    for (const card of collectibleCards) {
      const [branchA, branchB] = getCardUpgradeBranches(card);
      const sameEffects =
        buildEffectPatternSignature(branchA.effects) ===
        buildEffectPatternSignature(branchB.effects);
      const sameCost =
        (branchA.energyCost ?? card.energyCost) ===
        (branchB.energyCost ?? card.energyCost);
      expect(sameEffects && sameCost, card.id).toBe(false);
    }
  });

  it("makes both upgrade branches mechanically transformative", () => {
    for (const card of collectibleCards) {
      const [branchA, branchB] = getCardUpgradeBranches(card);
      const basePattern = buildEffectPatternSignature(card.effects);
      expect(
        buildEffectPatternSignature(branchA.effects),
        `${card.id}:A`
      ).not.toBe(basePattern);
      expect(
        buildEffectPatternSignature(branchB.effects),
        `${card.id}:B`
      ).not.toBe(basePattern);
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

  it("keeps exactly 39 owned cards per character", () => {
    for (const characterId of ["scribe", "bibliothecaire", "griot", "fou"]) {
      expect(
        collectibleCards.filter((card) => card.characterId === characterId),
        characterId
      ).toHaveLength(39);
    }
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
