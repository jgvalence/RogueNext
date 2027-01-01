import type { CardDefinition } from "../schemas/cards";
import { defineCard } from "./define-card";

/**
 * Cards a deck is built around, added on 2027-01-01: each one links two things
 * the game already does, and grows with the cards that serve it.
 */
export const pillarCardDefinitions: CardDefinition[] = [
  defineCard({
    id: "scriptorium",
    name: "The Scriptorium",
    type: "POWER",
    energyCost: 1,
    targeting: "SELF",
    rarity: "RARE",
    biome: "LIBRARY",
    characterId: "scribe",
    description:
      "Each card upgraded in combat deals 5 damage to ALL enemies. Upgrade a random card in hand.",
    effects: [
      { type: "DAMAGE_ON_UPGRADE", value: 5 },
      { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
    ],
    a: {
      description:
        "Each card upgraded in combat deals 7 damage to ALL enemies. Upgrade a random card in hand.",
      effects: [
        { type: "DAMAGE_ON_UPGRADE", value: 7 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      ],
    },
    b: {
      description:
        "Each card upgraded in combat deals 6 damage to ALL enemies. Upgrade a random card in hand. Draw 1 card.",
      effects: [
        { type: "DAMAGE_ON_UPGRADE", value: 6 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
  }),
  defineCard({
    id: "blood_drum",
    name: "Blood Drum",
    type: "POWER",
    energyCost: 1,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    biome: "AFRICAN",
    characterId: "griot",
    description:
      "Once per turn, closing the Refrain triggers the Bleed of ALL enemies. Apply 3 Bleed to ALL enemies.",
    effects: [
      { type: "BLEED_ON_REFRAIN", value: 1 },
      { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
    ],
    a: {
      description:
        "Once per turn, closing the Refrain triggers the Bleed of ALL enemies. Apply 5 Bleed to ALL enemies.",
      effects: [
        { type: "BLEED_ON_REFRAIN", value: 1 },
        { type: "APPLY_DEBUFF", value: 5, buff: "BLEED", duration: 4 },
      ],
    },
    b: {
      description:
        "Once per turn, closing the Refrain triggers the Bleed of ALL enemies. Apply 4 Bleed to ALL enemies. Closing the Refrain first applies 1 Bleed to ALL enemies.",
      effects: [
        { type: "BLEED_ON_REFRAIN", value: 1 },
        { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
        { type: "BLEED_BEFORE_REFRAIN", value: 1 },
      ],
    },
  }),
  defineCard({
    id: "alembic",
    name: "The Alembic",
    type: "SKILL",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    biome: "RUSSIAN",
    characterId: "griot",
    description:
      "Gain 4 Block. Remove half the Poison of an enemy: gain as much Block (max 20), and 1 Ink per 4.",
    effects: [
      { type: "BLOCK", value: 4 },
      { type: "DISTILL_POISON", value: 20 },
    ],
    a: {
      description:
        "Gain 7 Block. Remove half the Poison of an enemy: gain as much Block (max 28), and 1 Ink per 4.",
      effects: [
        { type: "BLOCK", value: 7 },
        { type: "DISTILL_POISON", value: 28 },
      ],
    },
    b: {
      description:
        "Gain 5 Block. Remove half the Poison of an enemy: gain as much Block (max 24), and 1 Ink per 4. Remove only a third, for the same gain.",
      effects: [
        { type: "BLOCK", value: 5 },
        { type: "DISTILL_POISON", value: 24 },
        { type: "DISTILL_LESS", value: 1 },
      ],
    },
  }),
  defineCard({
    id: "tottering_pile",
    name: "Tottering Pile",
    type: "POWER",
    energyCost: 1,
    targeting: "SELF",
    rarity: "UNCOMMON",
    biome: "LIBRARY",
    characterId: "bibliothecaire",
    description:
      "At the start of your turn, draw 1 card, then discard 1 at random. Each card discarded at random deals 8 damage to a random enemy. Draw 2 cards, then discard 1 at random.",
    effects: [
      { type: "CYCLE_EACH_TURN", value: 1 },
      { type: "DAMAGE_ON_RANDOM_DISCARD", value: 8 },
      { type: "DRAW_CARDS", value: 2 },
      { type: "FORCE_DISCARD_RANDOM", value: 1 },
    ],
    a: {
      description:
        "At the start of your turn, draw 1 card, then discard 1 at random. Each card discarded at random deals 12 damage to a random enemy. Draw 2 cards, then discard 1 at random.",
      effects: [
        { type: "CYCLE_EACH_TURN", value: 1 },
        { type: "DAMAGE_ON_RANDOM_DISCARD", value: 12 },
        { type: "DRAW_CARDS", value: 2 },
        { type: "FORCE_DISCARD_RANDOM", value: 1 },
      ],
    },
    b: {
      description:
        "At the start of your turn, draw 1 card, then discard 1 at random. Each card discarded at random deals 10 damage to a random enemy. Draw 2 cards, then discard 1 at random. Gain 5 Block.",
      effects: [
        { type: "CYCLE_EACH_TURN", value: 1 },
        { type: "DAMAGE_ON_RANDOM_DISCARD", value: 10 },
        { type: "DRAW_CARDS", value: 2 },
        { type: "FORCE_DISCARD_RANDOM", value: 1 },
        { type: "BLOCK", value: 5 },
      ],
    },
  }),
  defineCard({
    id: "herbarium",
    name: "Herbarium",
    type: "POWER",
    energyCost: 1,
    targeting: "SELF",
    rarity: "RARE",
    biome: "CELTIC",
    characterId: "bibliothecaire",
    description:
      "When a card heals you, deal as much damage to ALL enemies, even at full HP (max 12 per turn).",
    effects: [{ type: "DAMAGE_ON_HEAL", value: 12 }],
    a: {
      description:
        "When a card heals you, deal as much damage to ALL enemies, even at full HP (max 18 per turn).",
      effects: [{ type: "DAMAGE_ON_HEAL", value: 18 }],
    },
    b: {
      description:
        "When a card heals you, deal as much damage to ALL enemies, even at full HP (max 15 per turn). Heal 3 HP.",
      effects: [
        { type: "DAMAGE_ON_HEAL", value: 15 },
        { type: "HEAL", value: 3 },
      ],
    },
  }),
  defineCard({
    id: "bankruptcy",
    name: "Bankruptcy",
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    biome: "CELTIC",
    characterId: "fou",
    description:
      "Deal 8 damage. Deal 8 more damage per Energy borrowed this turn (max 32).",
    effects: [
      { type: "DAMAGE", value: 8 },
      { type: "DAMAGE_PER_BORROWED_ENERGY", value: 8, limit: 4 },
    ],
    a: {
      description:
        "Deal 12 damage. Deal 8 more damage per Energy borrowed this turn (max 32).",
      effects: [
        { type: "DAMAGE", value: 12 },
        { type: "DAMAGE_PER_BORROWED_ENERGY", value: 8, limit: 4 },
      ],
    },
    b: {
      description:
        "Deal 10 damage. Deal 8 more damage per Energy borrowed this turn (max 32). Borrow 1 Energy now; repay it at the start of upcoming turns.",
      effects: [
        { type: "DAMAGE", value: 10 },
        { type: "DAMAGE_PER_BORROWED_ENERGY", value: 8, limit: 4 },
        { type: "TAKE_ENERGY_DEBT", value: 1 },
      ],
    },
  }),
  defineCard({
    id: "book_pyre",
    name: "Book Pyre",
    type: "POWER",
    energyCost: 1,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    biome: "VIKING",
    characterId: "fou",
    description:
      "Apply 1 Poison to ALL enemies per card already exhausted. Each exhausted card applies 2 Poison to ALL enemies. Apply 2 Poison to ALL enemies.",
    effects: [
      { type: "POISON_PER_EXHAUSTED_CARD", value: 1 },
      { type: "POISON_ON_EXHAUST", value: 2 },
      { type: "APPLY_DEBUFF", value: 2, buff: "POISON" },
    ],
    a: {
      description:
        "Apply 1 Poison to ALL enemies per card already exhausted. Each exhausted card applies 3 Poison to ALL enemies. Apply 4 Poison to ALL enemies.",
      effects: [
        { type: "POISON_PER_EXHAUSTED_CARD", value: 1 },
        { type: "POISON_ON_EXHAUST", value: 3 },
        { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
      ],
    },
    b: {
      description:
        "Apply 1 Poison to ALL enemies per card already exhausted. Each exhausted card applies 2 Poison to ALL enemies. Apply 3 Poison to ALL enemies. Exhaust the cheapest card of your discard pile: gain 1 Strength.",
      effects: [
        { type: "POISON_PER_EXHAUSTED_CARD", value: 1 },
        { type: "POISON_ON_EXHAUST", value: 2 },
        { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
        { type: "OFFER_CHEAPEST_DISCARD", value: 1 },
      ],
    },
  }),
  defineCard({
    id: "misfortune_collection",
    name: "Collection of Misfortunes",
    type: "ATTACK",
    energyCost: 1,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    biome: "LOVECRAFTIAN",
    characterId: "fou",
    description:
      "Draw 1 card. Deal 4 damage to ALL enemies. Exhaust the Statuses and Curses in your hand: 6 more damage to ALL enemies for each.",
    effects: [
      { type: "DRAW_CARDS", value: 1 },
      { type: "DAMAGE", value: 4 },
      { type: "BURN_CLOGS", value: 6 },
    ],
    a: {
      description:
        "Draw 1 card. Deal 6 damage to ALL enemies. Exhaust the Statuses and Curses in your hand: 9 more damage to ALL enemies for each.",
      effects: [
        { type: "DRAW_CARDS", value: 1 },
        { type: "DAMAGE", value: 6 },
        { type: "BURN_CLOGS", value: 9 },
      ],
    },
    b: {
      description:
        "Draw 1 card. Deal 5 damage to ALL enemies. Exhaust the Statuses and Curses in your hand: 7 more damage to ALL enemies for each. Do the same with 2 Statuses or Curses from your discard pile.",
      effects: [
        { type: "DRAW_CARDS", value: 1 },
        { type: "DAMAGE", value: 5 },
        { type: "BURN_CLOGS", value: 7 },
        { type: "BURN_CLOGS_IN_DISCARD", value: 7, limit: 2 },
      ],
    },
  }),
  defineCard({
    id: "bramble_hedge",
    name: "Bramble Hedge",
    type: "ATTACK",
    energyCost: 1,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    biome: "CELTIC",
    description: "Gain 2 Thorns. Deal 2 times your Thorns to ALL enemies.",
    effects: [
      { type: "APPLY_BUFF", value: 2, buff: "THORNS" },
      { type: "DAMAGE_PER_THORNS", value: 2 },
    ],
    a: {
      description: "Gain 3 Thorns. Deal 2 times your Thorns to ALL enemies.",
      effects: [
        { type: "APPLY_BUFF", value: 3, buff: "THORNS" },
        { type: "DAMAGE_PER_THORNS", value: 2 },
      ],
    },
    b: {
      description:
        "Gain 2 Thorns. Deal 2 times your Thorns to ALL enemies. Gain 5 Block.",
      effects: [
        { type: "APPLY_BUFF", value: 2, buff: "THORNS" },
        { type: "DAMAGE_PER_THORNS", value: 2 },
        { type: "BLOCK", value: 5 },
      ],
    },
  }),
  defineCard({
    id: "travel_journal",
    name: "Travel Journal",
    type: "ATTACK",
    energyCost: 2,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    biome: "GREEK",
    description:
      "Deal 5 damage per different realm played this fight, this one included.",
    effects: [{ type: "DAMAGE_PER_REALM", value: 5 }],
    a: {
      description:
        "Deal 6 damage per different realm played this fight, this one included.",
      effects: [{ type: "DAMAGE_PER_REALM", value: 6 }],
    },
    b: {
      energyCost: 1,
      description:
        "Deal 5 damage per different realm played this fight, this one included.",
      effects: [{ type: "DAMAGE_PER_REALM", value: 5 }],
    },
  }),
  defineCard({
    id: "lectern",
    name: "The Lectern",
    type: "POWER",
    energyCost: 1,
    targeting: "SELF",
    rarity: "RARE",
    biome: "EGYPTIAN",
    description:
      "Once per turn, playing a card that costs 2 or more (printed cost) draws 2 cards and gives back 1 Energy.",
    effects: [{ type: "COSTLY_CARD_REWARD", value: 2 }],
    a: {
      description:
        "Once per turn, playing a card that costs 2 or more (printed cost) draws 3 cards and gives back 1 Energy.",
      effects: [{ type: "COSTLY_CARD_REWARD", value: 3 }],
    },
    b: {
      description:
        "Once per turn, playing a card that costs 2 or more (printed cost) draws 2 cards and gives back 1 Energy. Draw 1 card.",
      effects: [
        { type: "COSTLY_CARD_REWARD", value: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
  }),
  defineCard({
    id: "storytellers_table",
    name: "The Storyteller's Table",
    type: "POWER",
    energyCost: 1,
    targeting: "SELF",
    rarity: "RARE",
    biome: "RUSSIAN",
    description:
      "When an ally acts, gain 4 Block. No ally: 4 Block each turn. Once per fight, an ally about to die stays at 1 HP. Gain 6 Block.",
    effects: [
      { type: "HERO_BLOCK_ON_ALLY_ACTION", value: 4 },
      { type: "BLOCK", value: 6 },
    ],
    a: {
      description:
        "When an ally acts, gain 6 Block. No ally: 6 Block each turn. Once per fight, an ally about to die stays at 1 HP. Gain 9 Block.",
      effects: [
        { type: "HERO_BLOCK_ON_ALLY_ACTION", value: 6 },
        { type: "BLOCK", value: 9 },
      ],
    },
    b: {
      description:
        "When an ally acts, gain 5 Block. No ally: 5 Block each turn. Once per fight, an ally about to die stays at 1 HP. Gain 7 Block. An ally acts at once. No ally: draw 1 card.",
      effects: [
        { type: "HERO_BLOCK_ON_ALLY_ACTION", value: 5 },
        { type: "BLOCK", value: 7 },
        { type: "ALLY_ACTS_OR_DRAW", value: 1 },
      ],
    },
  }),
];
