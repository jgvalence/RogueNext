import { describe, expect, it } from "vitest";
import { allCardDefinitions } from "../data";
import { buildUpgradedCardDefinition } from "../engine/card-upgrades";
import type { CardDefinition } from "../schemas/cards";
import type { Effect } from "../schemas/effects";

const isClog = ({ type }: CardDefinition) =>
  type === "STATUS" || type === "CURSE";
const cards = allCardDefinitions.filter(
  (card) => !isClog(card) && card.isCollectible !== false
);
const clogIds = new Set(allCardDefinitions.filter(isClog).map(({ id }) => id));

const RARITIES = ["STARTER", "COMMON", "UNCOMMON", "RARE"];
const DRAWBACKS = new Set<Effect["type"]>([
  "EXHAUST",
  "FORCE_DISCARD_RANDOM",
  "NEXT_DRAW_TO_DISCARD_THIS_TURN",
  "TAKE_ENERGY_DEBT",
]);
/** Two effects are the same when only their numbers differ. */
const keyOf = ({ value: _value, duration: _duration, ...effect }: Effect) =>
  JSON.stringify(effect);

/** What a card gives, and what it takes from its owner. */
function split(card: CardDefinition) {
  const isDrawback = (effect: Effect) =>
    DRAWBACKS.has(effect.type) ||
    (effect.type === "DAMAGE" && card.targeting === "SELF") ||
    (effect.cardId !== undefined && clogIds.has(effect.cardId));
  return {
    gains: card.effects.filter((effect) => !isDrawback(effect)),
    drawbacks: card.effects.filter(isDrawback),
  };
}

/** Every effect of `small` has its own match in `large`, at least as strong. */
function covers(large: Effect[], small: Effect[]): boolean {
  const left = [...large];
  return small.every((effect) => {
    const match = left.findIndex(
      (other) => keyOf(other) === keyOf(effect) && other.value >= effect.value
    );
    if (match < 0) return false;
    left.splice(match, 1);
    return true;
  });
}

/** `other` does all that `card` does, for no more and with no drawback of its own. */
function beats(other: CardDefinition, card: CardDefinition): boolean {
  const [strong, weak] = [split(other), split(card)];
  return (
    other.id !== card.id &&
    RARITIES.indexOf(other.rarity) <= RARITIES.indexOf(card.rarity) &&
    (!other.characterId || other.characterId === card.characterId) &&
    (other.type === "POWER") === (card.type === "POWER") &&
    (other.targeting === card.targeting ||
      (card.targeting === "SINGLE_ENEMY" &&
        other.targeting === "ALL_ENEMIES") ||
      !weak.gains.some(({ type }) => /DAMAGE|DEBUFF|POISON/.test(type))) &&
    other.energyCost <= card.energyCost &&
    other.inkCost <= card.inkCost &&
    JSON.stringify(other.onRandomDiscardEffects ?? []) ===
      JSON.stringify(card.onRandomDiscardEffects ?? []) &&
    covers(strong.gains, weak.gains) &&
    covers(weak.drawbacks, strong.drawbacks)
  );
}

/** Known today, to be withdrawn or redone. This list may only get shorter. */
const BEATEN_CARDS = [
  "adrenaline_pure",
  "bestiary_elite_elder_hybrid",
  "bestiary_elite_valkyrie",
  "bestiary_normal_draugr",
  "bestiary_normal_frost_troll",
  "bestiary_normal_gorgon",
  "bestiary_normal_morrigan_wisp",
  "bestiary_normal_satyr",
  "bestiary_normal_scarab_swarm",
  "bestiary_normal_tomb_priest",
  "bestiary_normal_winter_wolf",
  "black_page",
  "brace",
  "forbidden_verse",
  "fortify",
  "iron_will",
  "labyrinth_trap",
  "philosophers_quill",
  "plague_of_words",
  "sun_codex",
  "vulnerability_hex",
];

describe("every card has a reason to be picked", () => {
  it("no card is beaten on every point by one as common or more", () => {
    const beaten = cards
      .filter((card) => cards.some((other) => beats(other, card)))
      .map(({ id }) => id);
    expect(beaten.sort()).toEqual([...BEATEN_CARDS].sort());
  });
});

describe("the two upgrades of a card", () => {
  const upgrades = cards.map((card) => {
    const [a, b] = (["A", "B"] as const).map((branch) =>
      buildUpgradedCardDefinition(card, branch)
    ) as [CardDefinition, CardDefinition];
    const gainsOf = (upgraded: CardDefinition) =>
      card.effects.map((effect, index) => {
        const other = upgraded.effects[index]!;
        expect(keyOf(other), card.id).toBe(keyOf(effect));
        return other.value - effect.value;
      });
    const costs = [a.energyCost, b.energyCost];
    return { card, a, b, gainsA: gainsOf(a), gainsB: gainsOf(b), costs };
  });
  const isCheaper = ({ card, costs }: (typeof upgrades)[number]) =>
    costs.some((cost) => cost < card.energyCost);
  const usual = upgrades.filter((upgrade) => !isCheaper(upgrade));
  const cheaper = upgrades.filter(isCheaper);

  it("A raises the numbers and adds nothing", () => {
    for (const { card, a } of upgrades) {
      expect(a.effects, card.id).toHaveLength(card.effects.length);
      expect(a.inkedVariant?.effects.map(keyOf), card.id).toEqual(
        card.inkedVariant?.effects.map(keyOf)
      );
    }
    for (const { card, gainsA } of usual)
      expect(
        gainsA.some((gain) => gain !== 0),
        card.id
      ).toBe(true);
  });

  it("B takes half of that gain, and an effect of its own", () => {
    for (const { card, b, gainsA, gainsB } of usual) {
      expect(gainsB, card.id).toEqual(
        // + 0 turns the -0 of a lost point into 0.
        gainsA.map((gain) => Math.trunc(gain / 2) + 0)
      );
      expect(b.effects, card.id).toHaveLength(card.effects.length + 1);
    }
  });

  it("or one costs 1 Energy less, and the other takes the whole gain", () => {
    expect(cheaper.length).toBeGreaterThan(40);
    for (const { card, a, b, gainsA, gainsB, costs } of cheaper) {
      const [light, strong] =
        costs[0]! < costs[1]!
          ? [{ card: a, gains: gainsA }, b]
          : [{ card: b, gains: gainsB }, a];
      expect(light.card.energyCost, card.id).toBe(card.energyCost - 1);
      expect(light.card.effects, card.id).toEqual(card.effects);
      expect(light.card.inkedVariant, card.id).toEqual(card.inkedVariant);
      expect(strong.energyCost, card.id).toBe(card.energyCost);
      expect(strong.effects, card.id).not.toEqual(card.effects);
    }
  });

  it("never give more without Ink than with it", () => {
    const poorer = upgrades.flatMap(({ card, a, b }) =>
      [card, a, b].flatMap(({ effects, inkedVariant }, index) =>
        effects
          .filter((effect) => {
            const isSame = (other: Effect) => keyOf(other) === keyOf(effect);
            const inked = inkedVariant?.effects.filter(isSame) ?? [];
            return (
              effects.filter(isSame).length === 1 &&
              inked.length === 1 &&
              inked[0]!.value < effect.value
            );
          })
          .map(({ type }) => `${card.id}:${["base", "A", "B"][index]} ${type}`)
      )
    );
    expect(poorer).toEqual([]);
  });

  it("never makes a card that draws or refunds cost nothing", () => {
    const free = cheaper.filter(({ costs }) => costs.includes(0));
    expect(free.map(({ card }) => card.id)).toEqual(["annotation"]);
  });

  it("of Thirst for Power can still give more than upgrade A", () => {
    const card = cards.find(({ id }) => id === "soif_de_puissance")!;
    const energy = (branch: "A" | "B") =>
      buildUpgradedCardDefinition(card, branch)
        .effects.filter(({ type }) => /GAIN_ENERGY|EXACT_INK/.test(type))
        .reduce((sum, { value }) => sum + value, 0);
    expect(energy("B")).toBeGreaterThan(energy("A"));
  });
});
