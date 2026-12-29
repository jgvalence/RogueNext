import { describe, expect, it } from "vitest";
import { allCardDefinitions } from "../data";
import {
  buildUpgradedCardDefinition,
  hasPlainUpgradeA,
} from "../engine/card-upgrades";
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

/** Bonuses that any card could carry: they say nothing of the card itself. */
const GENERIC_BONUSES = new Set<Effect["type"]>([
  "GAIN_INK",
  "DRAW_CARDS",
  "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND",
]);
/** Upgrades A not yet reviewed. This number may only go down. */
const CROWDED_UPGRADES = 203;

function describeUpgradeA(card: CardDefinition) {
  const upgraded = buildUpgradedCardDefinition(card, "A");
  const base = new Map(card.effects.map((effect) => [keyOf(effect), effect]));
  return {
    isStronger:
      upgraded.energyCost < card.energyCost ||
      upgraded.effects.some(
        (effect) => effect.value > (base.get(keyOf(effect))?.value ?? Infinity)
      ),
    genericBonuses: upgraded.effects.filter(
      (effect) => GENERIC_BONUSES.has(effect.type) && !base.has(keyOf(effect))
    ),
  };
}

describe("every card has a reason to be picked", () => {
  it("no card is beaten on every point by one as common or more", () => {
    const beaten = cards
      .filter((card) => cards.some((other) => beats(other, card)))
      .map(({ id }) => id);
    expect(beaten.sort()).toEqual([...BEATEN_CARDS].sort());
  });
});

describe("upgrade A raises the numbers and adds nothing", () => {
  it("for the reviewed cards", () => {
    const reviewed = cards.filter(hasPlainUpgradeA);
    expect(reviewed.length).toBeGreaterThanOrEqual(20);
    for (const card of reviewed) {
      const { isStronger, genericBonuses } = describeUpgradeA(card);
      expect(isStronger, card.id).toBe(true);
      expect(genericBonuses, card.id).toEqual([]);
    }
  });

  it("and no new card adds a generic bonus on top of its numbers", () => {
    const crowded = cards.filter((card) => {
      const { isStronger, genericBonuses } = describeUpgradeA(card);
      return isStronger && genericBonuses.length > 0;
    });
    expect(
      crowded.length,
      crowded.map(({ id }) => id).join(", ")
    ).toBeLessThanOrEqual(CROWDED_UPGRADES);
  });
});

describe("upgrade B of the starter cards", () => {
  it("takes half of the gain of upgrade A, and an effect of its own", () => {
    const starters = cards.filter(({ rarity }) => rarity === "STARTER");
    expect(starters).toHaveLength(15);
    for (const card of starters) {
      const a = buildUpgradedCardDefinition(card, "A");
      const b = buildUpgradedCardDefinition(card, "B");
      for (const effect of card.effects) {
        const inA = a.effects.find((other) => keyOf(other) === keyOf(effect))!;
        const inB = b.effects.find((other) => keyOf(other) === keyOf(effect))!;
        expect(inB.value - effect.value, card.id).toBe(
          Math.trunc((inA.value - effect.value) / 2)
        );
      }
      expect(b.effects, card.id).toHaveLength(card.effects.length + 1);
    }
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
