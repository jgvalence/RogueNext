import type { CardDefinition, CardUpgrade } from "../schemas/cards";
import type { Effect } from "../schemas/effects";

type NewCard = Omit<
  CardDefinition,
  "upgrade" | "upgradeBranches" | "inkedVariant" | "isStarterCard" | "inkCost"
> & {
  /** A is the stronger card, or the cheaper one. B is another card. */
  a: CardUpgrade;
  b: CardUpgrade;
};

/** None of these cards has an Ink version: their upgrades are written here. */
function define({ a, b, ...card }: NewCard): CardDefinition {
  return {
    ...card,
    inkCost: 0,
    inkedVariant: null,
    upgrade: a,
    upgradeBranches: [a, b],
    isStarterCard: false,
  };
}

const EXHAUST: Effect = { type: "EXHAUST", value: 0 };
const coin = (damage: number, otherwise: number): Effect => ({
  type: "COIN_FLIP",
  value: damage,
  otherwise: { damage: otherwise, energy: 2 },
});

/** Cards that count on a companion. Every hero can find them. */
const allyCards: CardDefinition[] = [
  define({
    id: "written_order",
    name: "Written Order",
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    rarity: "UNCOMMON",
    biome: "LIBRARY",
    description: "Gain 3 Block. An ally acts at once. No ally: 4 more Block.",
    effects: [
      { type: "BLOCK", value: 3 },
      { type: "ALLY_ACTS", value: 4 },
    ],
    a: {
      description: "Gain 6 Block. An ally acts at once. No ally: 5 more Block.",
      effects: [
        { type: "BLOCK", value: 6 },
        { type: "ALLY_ACTS", value: 5 },
      ],
    },
    b: {
      description:
        "Gain 4 Block. An ally acts at once. No ally: 4 more Block. Return a card from your discard pile to your hand.",
      effects: [
        { type: "BLOCK", value: 4 },
        { type: "ALLY_ACTS", value: 4 },
        { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 1 },
      ],
    },
  }),
  define({
    id: "guard_oath",
    name: "Guard's Oath",
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    rarity: "UNCOMMON",
    biome: "LIBRARY",
    description:
      "Gain 5 Block. An ally takes the next blow for you. No ally: 3 more Block.",
    effects: [
      { type: "BLOCK", value: 5 },
      { type: "ALLY_GUARD", value: 3 },
    ],
    a: {
      description:
        "Gain 8 Block. An ally takes the next blow for you. No ally: 3 more Block.",
      effects: [
        { type: "BLOCK", value: 8 },
        { type: "ALLY_GUARD", value: 3 },
      ],
    },
    b: {
      description:
        "Gain 6 Block. An ally takes the next blow for you. No ally: 3 more Block. Retain another random card.",
      effects: [
        { type: "BLOCK", value: 6 },
        { type: "ALLY_GUARD", value: 3 },
        { type: "RETAIN_CARDS", value: 1 },
      ],
    },
  }),
  define({
    id: "road_companion",
    name: "Road Companion",
    type: "POWER",
    energyCost: 2,
    targeting: "SELF",
    rarity: "RARE",
    biome: "AFRICAN",
    description:
      "Whenever an ally acts, gain 1 Ink, twice per turn at most. No ally: 1 Ink every other turn.",
    effects: [{ type: "INK_ON_ALLY_ACTION", value: 1 }],
    a: {
      energyCost: 1,
      description:
        "Whenever an ally acts, gain 1 Ink, twice per turn at most. No ally: 1 Ink every other turn.",
      effects: [{ type: "INK_ON_ALLY_ACTION", value: 1 }],
    },
    b: {
      description:
        "Whenever an ally acts, gain 1 Ink, twice per turn at most. No ally: 1 Ink every other turn. Allies gain 3 Block when they act.",
      effects: [
        { type: "INK_ON_ALLY_ACTION", value: 1 },
        { type: "BLOCK_ON_ALLY_ACTION", value: 3 },
      ],
    },
  }),
  define({
    id: "paper_reinforcement",
    name: "Paper Reinforcement",
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    rarity: "UNCOMMON",
    biome: "LIBRARY",
    description:
      "No ally: call a Familiar with 6 HP for this fight. Otherwise, the most wounded ally heals 6 HP.",
    effects: [{ type: "CALL_FAMILIAR", value: 6 }],
    a: {
      description:
        "No ally: call a Familiar with 9 HP for this fight. Otherwise, the most wounded ally heals 9 HP.",
      effects: [{ type: "CALL_FAMILIAR", value: 9 }],
    },
    b: {
      description:
        "No ally: call a Familiar with 7 HP for this fight. Otherwise, the most wounded ally heals 7 HP. An ally acts at once.",
      effects: [
        { type: "CALL_FAMILIAR", value: 7 },
        { type: "ALLY_ACTS", value: 0 },
      ],
    },
  }),
  define({
    id: "common_charge",
    name: "Common Charge",
    type: "ATTACK",
    energyCost: 3,
    costReduction: { per: "ALLY", step: 1 },
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    biome: "VIKING",
    description: "Deal 26 damage. An ally acts at once.",
    effects: [
      { type: "DAMAGE", value: 26 },
      { type: "ALLY_ACTS", value: 0 },
    ],
    a: {
      energyCost: 2,
      description: "Deal 26 damage. An ally acts at once.",
      effects: [
        { type: "DAMAGE", value: 26 },
        { type: "ALLY_ACTS", value: 0 },
      ],
    },
    b: {
      description:
        "Deal 34 damage. An ally acts at once. Deal 2 additional damage per exhausted card.",
      effects: [
        { type: "DAMAGE", value: 34 },
        { type: "ALLY_ACTS", value: 0 },
        { type: "DAMAGE_PER_EXHAUSTED_CARD", value: 2 },
      ],
    },
  }),
];

const scribeCards: CardDefinition[] = [
  define({
    id: "ink_overflow",
    name: "Overflow",
    type: "POWER",
    energyCost: 2,
    targeting: "SELF",
    rarity: "RARE",
    biome: "LIBRARY",
    characterId: "scribe",
    description:
      "Each Ink gained above your maximum deals 3 damage to ALL enemies.",
    effects: [{ type: "DAMAGE_ON_INK_OVERFLOW", value: 3 }],
    a: {
      energyCost: 1,
      description:
        "Each Ink gained above your maximum deals 3 damage to ALL enemies.",
      effects: [{ type: "DAMAGE_ON_INK_OVERFLOW", value: 3 }],
    },
    b: {
      description:
        "Each Ink gained above your maximum deals 5 damage to ALL enemies. Upgrade a random card in your hand for this combat.",
      effects: [
        { type: "DAMAGE_ON_INK_OVERFLOW", value: 5 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      ],
    },
  }),
  define({
    id: "blotting_paper",
    name: "Blotter",
    type: "POWER",
    energyCost: 1,
    targeting: "SELF",
    rarity: "UNCOMMON",
    biome: "LIBRARY",
    characterId: "scribe",
    description: "Each Ink gained above your maximum grants 3 Block.",
    effects: [{ type: "BLOCK_ON_INK_OVERFLOW", value: 3 }],
    a: {
      description: "Each Ink gained above your maximum grants 4 Block.",
      effects: [{ type: "BLOCK_ON_INK_OVERFLOW", value: 4 }],
    },
    b: {
      description:
        "Each Ink gained above your maximum grants 3 Block. Gain 4 Ink.",
      effects: [
        { type: "BLOCK_ON_INK_OVERFLOW", value: 3 },
        { type: "GAIN_INK", value: 4 },
      ],
    },
  }),
  define({
    id: "venomous_ashes",
    name: "Venomous Ashes",
    type: "POWER",
    energyCost: 2,
    targeting: "SELF",
    rarity: "RARE",
    biome: "LIBRARY",
    characterId: "scribe",
    description: "Each exhausted card applies 2 Poison to ALL enemies.",
    effects: [{ type: "POISON_ON_EXHAUST", value: 2 }],
    a: {
      energyCost: 1,
      description: "Each exhausted card applies 2 Poison to ALL enemies.",
      effects: [{ type: "POISON_ON_EXHAUST", value: 2 }],
    },
    b: {
      description:
        "Each exhausted card applies 3 Poison to ALL enemies. Draw 1 card.",
      effects: [
        { type: "POISON_ON_EXHAUST", value: 3 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
  }),
  define({
    id: "palimpsest",
    name: "Palimpsest",
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    rarity: "UNCOMMON",
    biome: "LIBRARY",
    characterId: "scribe",
    description:
      "Gain 3 Block. The next card played with Ink this turn costs no Ink, but is exhausted.",
    effects: [
      { type: "BLOCK", value: 3 },
      { type: "FREE_INKED_CARD", value: 1 },
    ],
    a: {
      description:
        "Gain 6 Block. The next card played with Ink this turn costs no Ink, but is exhausted.",
      effects: [
        { type: "BLOCK", value: 6 },
        { type: "FREE_INKED_CARD", value: 1 },
      ],
    },
    b: {
      description:
        "Gain 4 Block. The next card played with Ink this turn costs no Ink, but is exhausted. Copy the last card played into your hand.",
      effects: [
        { type: "BLOCK", value: 4 },
        { type: "FREE_INKED_CARD", value: 1 },
        { type: "COPY_LAST_CARD_TO_HAND", value: 1 },
      ],
    },
  }),
  define({
    id: "great_work",
    name: "The Great Work",
    type: "ATTACK",
    energyCost: 5,
    costReduction: { per: "UPGRADED_IN_HAND", step: 1 },
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    biome: "LIBRARY",
    characterId: "scribe",
    description: "Deal 50 damage.",
    effects: [{ type: "DAMAGE", value: 50 }],
    a: {
      description: "Deal 65 damage.",
      effects: [{ type: "DAMAGE", value: 65 }],
    },
    b: {
      description:
        "Deal 57 damage. Upgrade a random card in your hand for this combat.",
      effects: [
        { type: "DAMAGE", value: 57 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      ],
    },
  }),
];

const griotCards: CardDefinition[] = [
  define({
    id: "griot_choir",
    name: "Choir",
    type: "POWER",
    energyCost: 2,
    targeting: "SELF",
    rarity: "RARE",
    biome: "AFRICAN",
    characterId: "griot",
    description: "Once per turn, the Refrain closes on its second beat.",
    effects: [{ type: "SHORT_REFRAIN", value: 1 }],
    a: {
      energyCost: 1,
      description: "Once per turn, the Refrain closes on its second beat.",
      effects: [{ type: "SHORT_REFRAIN", value: 1 }],
    },
    b: {
      description:
        "Once per turn, the Refrain closes on its second beat. The first Refrain of each turn gives 1 Ink.",
      effects: [
        { type: "SHORT_REFRAIN", value: 1 },
        { type: "INK_ON_REFRAIN", value: 1 },
      ],
    },
  }),
  define({
    id: "last_couplet",
    name: "Last Couplet",
    type: "SKILL",
    energyCost: 4,
    costReduction: { per: "REFRAIN", step: 1 },
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    biome: "AFRICAN",
    characterId: "griot",
    description:
      "Apply 2 Poison to ALL enemies, then double their Poison and Bleed. Exhaust.",
    effects: [
      { type: "APPLY_DEBUFF", value: 2, buff: "POISON" },
      { type: "DOUBLE_DOT", value: 2 },
      EXHAUST,
    ],
    a: {
      description:
        "Apply 4 Poison to ALL enemies, then double their Poison and Bleed. Exhaust.",
      effects: [
        { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
        { type: "DOUBLE_DOT", value: 2 },
        EXHAUST,
      ],
    },
    b: {
      description:
        "Apply 3 Poison to ALL enemies, then double their Poison and Bleed. Exhaust. Deal 1 damage per Poison and Bleed.",
      effects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
        { type: "DOUBLE_DOT", value: 2 },
        EXHAUST,
        { type: "DAMAGE_PER_DOT_STACKS", value: 1 },
      ],
    },
  }),
];

const librarianCards: CardDefinition[] = [
  define({
    id: "living_archive",
    name: "Living Archive",
    type: "SKILL",
    energyCost: 4,
    costReduction: { per: "ARCHIVED_TURN", step: 1 },
    targeting: "SELF",
    rarity: "RARE",
    biome: "LIBRARY",
    characterId: "bibliothecaire",
    description: "Gain 25 Block. Draw 3 cards.",
    effects: [
      { type: "BLOCK", value: 25 },
      { type: "DRAW_CARDS", value: 3 },
    ],
    a: {
      description: "Gain 33 Block. Draw 3 cards.",
      effects: [
        { type: "BLOCK", value: 33 },
        { type: "DRAW_CARDS", value: 3 },
      ],
    },
    b: {
      description:
        "Gain 29 Block. Draw 3 cards. Gain 1 Block per Vulnerable on enemies.",
      effects: [
        { type: "BLOCK", value: 29 },
        { type: "DRAW_CARDS", value: 3 },
        { type: "BLOCK_PER_DEBUFF", value: 1, buff: "VULNERABLE" },
      ],
    },
  }),
];

const foolCards: CardDefinition[] = [
  define({
    id: "last_page",
    name: "Last Page",
    type: "SKILL",
    energyCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    biome: "LIBRARY",
    characterId: "fou",
    description:
      "An ally leaves the fight: gain 3 Energy and draw 3 cards. No ally: lose 6 HP and gain 1 Energy. Exhaust.",
    effects: [{ type: "SEND_ALLY_AWAY", value: 3 }, EXHAUST],
    a: {
      description:
        "An ally leaves the fight: gain 4 Energy and draw 3 cards. No ally: lose 6 HP and gain 2 Energy. Exhaust.",
      effects: [{ type: "SEND_ALLY_AWAY", value: 4 }, EXHAUST],
    },
    b: {
      description:
        "An ally leaves the fight: gain 3 Energy and draw 3 cards. No ally: lose 6 HP and gain 1 Energy. Exhaust. If your Ink is empty, gain 1 Energy.",
      effects: [
        { type: "SEND_ALLY_AWAY", value: 3 },
        EXHAUST,
        { type: "EXACT_INK_REWARD", value: 1 },
      ],
    },
  }),
  define({
    id: "ink_stain",
    name: "Stain",
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    biome: "LIBRARY",
    characterId: "fou",
    description:
      "Pour out all your Ink: in 2 turns, the target takes 4 damage per Ink.",
    effects: [{ type: "INK_STAIN", value: 4 }],
    a: {
      description:
        "Pour out all your Ink: in 2 turns, the target takes 6 damage per Ink.",
      effects: [{ type: "INK_STAIN", value: 6 }],
    },
    b: {
      description:
        "Pour out all your Ink: in 2 turns, the target takes 5 damage per Ink. Borrow 1 Energy now; repay it next turn.",
      effects: [
        { type: "INK_STAIN", value: 5 },
        { type: "TAKE_ENERGY_DEBT", value: 1 },
      ],
    },
  }),
  define({
    id: "ink_on_credit",
    name: "Ink on Credit",
    type: "SKILL",
    energyCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    biome: "LIBRARY",
    characterId: "fou",
    description: "Gain 3 Ink. Next turn, lose 2 Ink.",
    effects: [
      { type: "GAIN_INK", value: 3 },
      { type: "INK_DEBT", value: 2 },
    ],
    a: {
      description: "Gain 4 Ink. Next turn, lose 1 Ink.",
      effects: [
        { type: "GAIN_INK", value: 4 },
        { type: "INK_DEBT", value: 1 },
      ],
    },
    b: {
      description:
        "Gain 3 Ink. Next turn, lose 2 Ink. If you have no Energy left, gain 6 Block.",
      effects: [
        { type: "GAIN_INK", value: 3 },
        { type: "INK_DEBT", value: 2 },
        { type: "EXACT_ENERGY_REWARD", value: 6 },
      ],
    },
  }),
  define({
    id: "empty_page",
    name: "Blank Page",
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    rarity: "UNCOMMON",
    biome: "LIBRARY",
    characterId: "fou",
    description: "Gain 5 Block. If your Ink is empty, gain 9 more Block.",
    effects: [
      { type: "BLOCK", value: 5 },
      { type: "BLOCK_IF_NO_INK", value: 9 },
    ],
    a: {
      description: "Gain 7 Block. If your Ink is empty, gain 12 more Block.",
      effects: [
        { type: "BLOCK", value: 7 },
        { type: "BLOCK_IF_NO_INK", value: 12 },
      ],
    },
    b: {
      description:
        "Gain 6 Block. If your Ink is empty, gain 10 more Block. Borrow 1 Energy now; repay it next turn.",
      effects: [
        { type: "BLOCK", value: 6 },
        { type: "BLOCK_IF_NO_INK", value: 10 },
        { type: "TAKE_ENERGY_DEBT", value: 1 },
      ],
    },
  }),
  define({
    id: "heads_or_tails",
    name: "Heads or Tails",
    type: "ATTACK",
    energyCost: 2,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    biome: "LIBRARY",
    characterId: "fou",
    description: "One chance in two: 24 damage, or 8 damage and 2 Energy.",
    effects: [coin(24, 8)],
    a: {
      description: "One chance in two: 32 damage, or 11 damage and 2 Energy.",
      effects: [coin(32, 11)],
    },
    b: {
      energyCost: 1,
      description: "One chance in two: 24 damage, or 8 damage and 2 Energy.",
      effects: [coin(24, 8)],
    },
  }),
  define({
    id: "all_or_nothing",
    name: "All or Nothing",
    type: "ATTACK",
    energyCost: 5,
    energyOnCredit: true,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    biome: "LIBRARY",
    characterId: "fou",
    description:
      "Playable without enough Energy: what is missing is owed next turn. Deal 60 damage. Exhaust.",
    effects: [{ type: "DAMAGE", value: 60 }, EXHAUST],
    a: {
      description:
        "Playable without enough Energy: what is missing is owed next turn. Deal 78 damage. Exhaust.",
      effects: [{ type: "DAMAGE", value: 78 }, EXHAUST],
    },
    b: {
      description:
        "Playable without enough Energy: what is missing is owed next turn. Deal 69 damage. Exhaust. Deal 2 additional damage per exhausted card.",
      effects: [
        { type: "DAMAGE", value: 69 },
        EXHAUST,
        { type: "DAMAGE_PER_EXHAUSTED_CARD", value: 2 },
      ],
    },
  }),
];

/** The seventeen cards added on 2026-12-29. */
export const expansionCardDefinitions: CardDefinition[] = [
  ...allyCards,
  ...scribeCards,
  ...griotCards,
  ...librarianCards,
  ...foolCards,
];
