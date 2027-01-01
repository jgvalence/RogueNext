import type { CardDefinition } from "../schemas/cards";
import type { Effect } from "../schemas/effects";
import type { EnemyDefinition } from "../schemas/entities";
import type { BiomeType } from "../schemas/enums";
import { defineCard } from "./define-card";
import { enemyDefinitions } from "./enemies";
import { ENEMIES_WITHOUT_BESTIARY_CARDS_SET } from "./enemy-mastery";
import { expansionCardDefinitions } from "./expansion-cards";
import { pillarCardDefinitions } from "./pillar-cards";

function drawDamage(value: number): Effect {
  return {
    type: "DAMAGE",
    value,
    damageBonus: { trigger: "PLAYER_DRAW", value: 2, limit: 3 },
  };
}

function archiveDamage(value: number): Effect {
  return {
    type: "DAMAGE",
    value,
    damageBonus: { trigger: "ARCHIVE", value: 6 },
  };
}

/**
 * Lootable cards — obtainable via rewards or merchant.
 * Cards tagged biome: "LIBRARY" appear on all floors.
 * Biome-specific cards only appear on their matching floor.
 */
const baseLootableCardDefinitions: CardDefinition[] = [
  // =========================================================
  // LIBRARY biome — attacks
  // =========================================================
  {
    id: "heavy_strike",
    name: "Inkstone Blow",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Deal 12 damage.",
    effects: [{ type: "DAMAGE", value: 12 }],
    inkedVariant: {
      description: "Deal 18 damage to ALL enemies.",
      targeting: "ALL_ENEMIES",
      effects: [{ type: "DAMAGE", value: 18 }],
      upgradedDescription: "Deal 22 damage to ALL enemies.",
      upgradedEffects: [{ type: "DAMAGE", value: 22 }],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 18 damage.",
      effects: [
        { type: "DAMAGE", value: 18 },
        { type: "DAMAGE_BONUS_IF_UPGRADED_IN_HAND", value: 8 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "scribe",
  },
  {
    id: "cleave",
    name: "Page Rend",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "COMMON",
    description: "Deal 4 damage to ALL enemies.",
    effects: [{ type: "DAMAGE", value: 4 }],
    inkedVariant: {
      description: "Deal 6 damage to ALL enemies.",
      effects: [{ type: "DAMAGE", value: 6 }],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 6 damage to ALL enemies.",
      effects: [{ type: "DAMAGE", value: 6 }],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "scribe",
    isCollectible: false,
  },
  {
    id: "piercing_word",
    name: "Piercing Word",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 8 damage. Apply 1 Vulnerable.",
    effects: [
      { type: "DAMAGE", value: 8 },
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
    ],
    inkedVariant: {
      description: "Deal 12 damage. Apply 2 Vulnerable.",
      effects: [
        { type: "DAMAGE", value: 12 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description: "Deal 12 damage. Apply 2 Vulnerable.",
      effects: [
        { type: "DAMAGE", value: 12 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  {
    id: "poison_quill",
    name: "Poison Quill",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 6 damage. Apply 5 Poison.",
    effects: [
      { type: "DAMAGE", value: 6 },
      { type: "APPLY_DEBUFF", value: 5, buff: "POISON" },
    ],
    inkedVariant: {
      description: "Deal 8 damage. Apply 7 Poison.",
      effects: [
        { type: "DAMAGE", value: 8 },
        { type: "APPLY_DEBUFF", value: 7, buff: "POISON" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 7 damage. Apply 7 Poison.",
      effects: [
        { type: "DAMAGE", value: 7 },
        { type: "APPLY_DEBUFF", value: 7, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "scribe",
    isCollectible: false,
  },
  {
    id: "mythic_blow",
    name: "Legendary Chapter",
    type: "ATTACK",
    energyCost: 3,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    description: "Deal 24 damage.",
    effects: [{ type: "DAMAGE", value: 24 }],
    inkedVariant: {
      description: "Deal 36 damage.",
      effects: [{ type: "DAMAGE", value: 36 }],
      inkMarkCost: 4,
    },
    upgrade: {
      description: "Deal 36 damage.",
      effects: [
        { type: "DAMAGE", value: 36 },
        { type: "DAMAGE_BONUS_IF_UPGRADED_IN_HAND", value: 7 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "scribe",
  },
  {
    id: "swift_slash",
    name: "Tome Slash",
    type: "ATTACK",
    energyCost: 0,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Deal 3 damage.",
    effects: [{ type: "DAMAGE", value: 3 }],
    inkedVariant: {
      description: "Deal 5 damage.",
      effects: [{ type: "DAMAGE", value: 5 }],
      inkMarkCost: 1,
    },
    upgrade: {
      description: "Deal 5 damage.",
      effects: [{ type: "DAMAGE", value: 5 }],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "bibliothecaire",
    isCollectible: false,
  },

  // =========================================================
  // LIBRARY biome — skills
  // =========================================================
  {
    id: "quick_feint",
    name: "Scripted Feint",
    type: "ATTACK",
    energyCost: 0,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Deal 2 damage. Draw 1 card.",
    effects: [
      { type: "DAMAGE", value: 2 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: {
      description: "Deal 4 damage. Draw 1 card.",
      effects: [
        { type: "DAMAGE", value: 4 },
        { type: "DRAW_CARDS", value: 1 },
      ],
      inkMarkCost: 1,
    },
    upgrade: {
      description: "Deal 4 damage. Draw 1 card.",
      effects: [
        { type: "DAMAGE", value: 4 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "scribe",
    isCollectible: false,
  },
  {
    id: "bastion_crash",
    name: "Shelf Collapse",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal damage equal to your Block.",
    effects: [{ type: "DAMAGE_EQUAL_BLOCK", value: 1 }],
    inkedVariant: {
      description: "Deal 1.5x your Block as damage.",
      effects: [{ type: "DAMAGE_EQUAL_BLOCK", value: 2 }],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 1.5x your Block as damage.",
      effects: [{ type: "DAMAGE_EQUAL_BLOCK", value: 2 }],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  {
    id: "venom_echo",
    name: "Venom Echo",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    description: "Double Poison on target. Exhaust.",
    effects: [
      { type: "DOUBLE_POISON", value: 2 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Triple Poison on target. Exhaust.",
      effects: [
        { type: "DOUBLE_POISON", value: 3 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    isCollectible: false,
  },
  defineCard({
    id: "fortify",
    name: "Archive Seal",
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    rarity: "COMMON",
    biome: "LIBRARY",
    characterId: "bibliothecaire",
    archetypeTags: ["BLOCK"],
    description: "Gain 8 block. If discarded at random: gain 8 block.",
    effects: [{ type: "BLOCK", value: 8 }],
    onRandomDiscardEffects: [{ type: "BLOCK", value: 8 }],
    inked: {
      description: "Gain 14 block.",
      effects: [{ type: "BLOCK", value: 14 }],
      upgradedEffects: [{ type: "BLOCK", value: 21 }],
      inkMarkCost: 2,
    },
    a: {
      description: "Gain 12 block. If discarded at random: gain 12 block.",
      effects: [{ type: "BLOCK", value: 12 }],
      onRandomDiscardEffects: [{ type: "BLOCK", value: 12 }],
    },
    b: {
      description:
        "Gain 10 block. If discarded at random: gain 10 block and draw 1 card.",
      effects: [{ type: "BLOCK", value: 10 }],
      onRandomDiscardEffects: [
        { type: "BLOCK", value: 10 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
  }),
  {
    id: "scholars_focus",
    name: "Scholar's Focus",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Draw 2 cards. Gain 1 ink.",
    effects: [
      { type: "DRAW_CARDS", value: 2 },
      { type: "GAIN_INK", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Draw 3 cards. Gain 1 ink.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "GAIN_INK", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  {
    id: "healing_script",
    name: "Healing Script",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Heal 6 HP.",
    archetypeTags: ["HEAL"],
    effects: [{ type: "HEAL", value: 6 }],
    inkedVariant: {
      description: "Heal 12 HP.",
      effects: [{ type: "HEAL", value: 12 }],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Heal 9 HP.",
      effects: [{ type: "HEAL", value: 9 }],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "bibliothecaire",
  },
  {
    id: "ink_flow",
    name: "Ink Flow",
    type: "SKILL",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gain 3 ink.",
    effects: [{ type: "GAIN_INK", value: 3 }],
    inkedVariant: {
      description: "Gain 3 ink.",
      effects: [{ type: "GAIN_INK", value: 3 }],
      inkMarkCost: 1,
    },
    upgrade: {
      description: "Gain 4 ink.",
      effects: [{ type: "GAIN_INK", value: 4 }],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "scribe",
  },
  {
    id: "adrenaline",
    name: "Ink Rush",
    type: "SKILL",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description: "Gain 1 energy. Draw 1 card.",
    effects: [
      { type: "GAIN_ENERGY", value: 1 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Gain 2 energy. Draw 1 card.",
      effects: [
        { type: "GAIN_ENERGY", value: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "scribe",
    isCollectible: false,
  },

  // =========================================================
  // LIBRARY biome — powers
  // =========================================================
  {
    id: "rage_of_ages",
    name: "Rage of Ages",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description:
      "Gain 1 Strength. Once per turn, when you spend Ink, gain 1 Strength.",
    effects: [
      { type: "GAIN_STRENGTH", value: 1 },
      { type: "STRENGTH_ON_INK_SPENT", value: 1 },
    ],
    inkedVariant: {
      description:
        "Gain 3 Strength. Once per turn, when you spend Ink, gain 1 Strength.",
      effects: [
        { type: "GAIN_STRENGTH", value: 3 },
        { type: "STRENGTH_ON_INK_SPENT", value: 1 },
      ],
      inkMarkCost: 2,
      upgradedDescription:
        "Gain 3 Strength. Once per turn, when you spend Ink, gain 1 Strength.",
      upgradedEffects: [
        { type: "GAIN_STRENGTH", value: 3 },
        { type: "STRENGTH_ON_INK_SPENT", value: 1 },
      ],
    },
    upgrade: {
      description:
        "Gain 2 Strength. Once per turn, when you spend Ink, gain 1 Strength.",
      effects: [
        { type: "GAIN_STRENGTH", value: 2 },
        { type: "STRENGTH_ON_INK_SPENT", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "scribe",
  },

  // =========================================================
  // LIBRARY biome — new cards
  // =========================================================
  {
    id: "tome_strike",
    name: "Tome Strike",
    type: "ATTACK",
    energyCost: 0,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Deal 3 damage. Gain 1 ink.",
    effects: [
      { type: "DAMAGE", value: 3 },
      { type: "GAIN_INK", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Deal 5 damage. Gain 1 ink.",
      effects: [
        { type: "DAMAGE", value: 5 },
        { type: "GAIN_INK", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "scribe",
  },
  defineCard({
    id: "double_strike",
    name: "Dual Script",
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    biome: "LIBRARY",
    characterId: "scribe",
    description:
      "Deal 4 damage twice, and once more per other upgraded card in hand (2 more at most).",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "DAMAGE", value: 4 },
      { type: "STRIKE_PER_UPGRADED_IN_HAND", value: 4, limit: 2 },
    ],
    inked: {
      description:
        "Deal 6 damage twice, and once more per other upgraded card in hand (2 more at most). Upgrade a random card in your hand for this combat.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "DAMAGE", value: 6 },
        { type: "STRIKE_PER_UPGRADED_IN_HAND", value: 6, limit: 2 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      ],
      upgradedEffects: [
        { type: "DAMAGE", value: 8 },
        { type: "DAMAGE", value: 8 },
        { type: "STRIKE_PER_UPGRADED_IN_HAND", value: 8, limit: 2 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      ],
      inkMarkCost: 2,
    },
    a: {
      description:
        "Deal 5 damage twice, and once more per other upgraded card in hand (2 more at most).",
      effects: [
        { type: "DAMAGE", value: 5 },
        { type: "DAMAGE", value: 5 },
        { type: "STRIKE_PER_UPGRADED_IN_HAND", value: 5, limit: 2 },
      ],
    },
    b: {
      description:
        "Deal 4 damage twice, and once more per other upgraded card in hand (2 more at most). Upgrade a random card in your hand for this combat.",
      effects: [
        { type: "DAMAGE", value: 4 },
        { type: "DAMAGE", value: 4 },
        { type: "STRIKE_PER_UPGRADED_IN_HAND", value: 4, limit: 2 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      ],
    },
  }),
  {
    id: "curse_word",
    name: "Curse Word",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 10 damage. Apply 5 Poison.",
    effects: [
      { type: "DAMAGE", value: 10 },
      { type: "APPLY_DEBUFF", value: 5, buff: "POISON" },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Deal 14 damage. Apply 7 Poison.",
      effects: [
        { type: "DAMAGE", value: 14 },
        { type: "APPLY_DEBUFF", value: 7, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "scribe",
  },
  {
    id: "final_chapter",
    name: "Final Chapter",
    type: "ATTACK",
    energyCost: 3,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    description: "Deal 20 damage. Deal 6 damage per Bleed on target. Exhaust.",
    archetypeTags: ["BLEED", "EXHAUST"],
    effects: [
      { type: "DAMAGE", value: 20 },
      { type: "DAMAGE_PER_DEBUFF", value: 6, buff: "BLEED" },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description:
        "Deal 28 damage. Deal 8 damage per Bleed on target. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 28 },
        { type: "DAMAGE_PER_DEBUFF", value: 8, buff: "BLEED" },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 4,
    },
    upgrade: {
      description:
        "Deal 26 damage. Deal 8 damage per Bleed on target. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 26 },
        { type: "DAMAGE_PER_DEBUFF", value: 8, buff: "BLEED" },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "scribe",
  },
  {
    id: "vulnerability_hex",
    name: "Vulnerability Hex",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description: "Apply 2 Vulnerable to ALL enemies.",
    effects: [
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
    ],
    inkedVariant: {
      description: "Apply 3 Vulnerable to ALL enemies. Draw 1 card.",
      effects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
      inkMarkCost: 2,
      upgradedDescription: "Apply 4 Vulnerable to ALL enemies. Draw 1 card.",
      upgradedEffects: [
        { type: "APPLY_DEBUFF", value: 4, buff: "VULNERABLE", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    upgrade: {
      description: "Apply 3 Vulnerable to ALL enemies.",
      effects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  {
    id: "meditation",
    name: "Silent Study",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description:
      "Draw 1 card. At the start of your turn, if you played 3 cards or fewer last turn, draw 1 card and heal 2 HP.",
    effects: [
      { type: "DRAW_CARDS", value: 1 },
      { type: "QUIET_TURN_REWARD", value: 2 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Draw 1 card. At the start of your turn, if you played 3 cards or fewer last turn, draw 1 card and heal 3 HP.",
      effects: [
        { type: "DRAW_CARDS", value: 1 },
        { type: "QUIET_TURN_REWARD", value: 3 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "bibliothecaire",
  },

  // =========================================================
  // LIBRARY biome — new ALWAYS cards
  // =========================================================
  {
    id: "quick_recovery",
    name: "Index Recovery",
    type: "SKILL",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gain 4 block. Heal 2 HP. Exhaust.",
    effects: [
      { type: "BLOCK", value: 4 },
      { type: "HEAL", value: 2 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description: "Gain 7 block. Heal 4 HP. Exhaust.",
      effects: [
        { type: "BLOCK", value: 7 },
        { type: "HEAL", value: 4 },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 1,
    },
    upgrade: {
      description: "Gain 7 block. Heal 2 HP. Exhaust.",
      effects: [
        { type: "BLOCK", value: 7 },
        { type: "HEAL", value: 2 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  {
    id: "inked_sweep",
    name: "Inked Sweep",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "COMMON",
    description: "Deal 3 damage to ALL enemies. Gain 1 Ink.",
    effects: [
      { type: "DAMAGE", value: 3 },
      { type: "GAIN_INK", value: 1 },
    ],
    inkedVariant: {
      description: "Deal 5 damage to ALL enemies. Gain 2 Ink.",
      effects: [
        { type: "DAMAGE", value: 5 },
        { type: "GAIN_INK", value: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 5 damage to ALL enemies. Gain 1 Ink.",
      effects: [
        { type: "DAMAGE", value: 5 },
        { type: "GAIN_INK", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  defineCard({
    id: "brace",
    name: "Stacked Volumes",
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    rarity: "COMMON",
    biome: "LIBRARY",
    characterId: "bibliothecaire",
    description: "Draw 1 card, then gain 2 block per card in hand.",
    effects: [
      { type: "DRAW_CARDS", value: 1 },
      { type: "BLOCK_PER_CARD_IN_HAND", value: 2 },
    ],
    inked: {
      description:
        "Draw 2 cards. Return a card from your discard pile to your hand. Gain 2 block per card in hand.",
      effects: [
        { type: "DRAW_CARDS", value: 2 },
        { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 1 },
        { type: "BLOCK_PER_CARD_IN_HAND", value: 2 },
      ],
      upgradedEffects: [
        { type: "DRAW_CARDS", value: 2 },
        { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 1 },
        { type: "BLOCK_PER_CARD_IN_HAND", value: 3 },
      ],
      inkMarkCost: 2,
    },
    a: {
      description: "Draw 1 card, then gain 3 block per card in hand.",
      effects: [
        { type: "DRAW_CARDS", value: 1 },
        { type: "BLOCK_PER_CARD_IN_HAND", value: 3 },
      ],
    },
    b: {
      description: "Draw 2 cards, then gain 2 block per card in hand.",
      effects: [
        { type: "DRAW_CARDS", value: 2 },
        { type: "BLOCK_PER_CARD_IN_HAND", value: 2 },
      ],
    },
  }),
  {
    id: "ink_surge",
    name: "Ink Surge",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Gain 2 Ink. Upgrade 1 random card in hand. Draw 1 card.",
    archetypeTags: ["INK"],
    effects: [
      { type: "GAIN_INK", value: 2 },
      { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: {
      description: "Gain 3 Ink. Upgrade 1 random card in hand. Draw 2 cards.",
      effects: [
        { type: "GAIN_INK", value: 3 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
        { type: "DRAW_CARDS", value: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 3 Ink. Upgrade 1 random card in hand. Draw 1 card.",
      effects: [
        { type: "GAIN_INK", value: 3 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
  },
  {
    id: "exploit_weakness",
    name: "Exposed Margin",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 5 damage. Apply 2 Weak. Apply 1 Vulnerable.",
    effects: [
      { type: "DAMAGE", value: 5 },
      { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
    ],
    inkedVariant: {
      description: "Deal 8 damage. Apply 2 Weak. Apply 2 Vulnerable.",
      effects: [
        { type: "DAMAGE", value: 8 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description: "Deal 8 damage. Apply 2 Weak. Apply 2 Vulnerable.",
      effects: [
        { type: "DAMAGE", value: 8 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "scribe",
  },
  defineCard({
    id: "iron_will",
    name: "Scribal Resolve",
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    rarity: "UNCOMMON",
    biome: "LIBRARY",
    characterId: "scribe",
    description: "Gain 6 block. Upgrade every card in your hand. Exhaust.",
    effects: [
      { type: "BLOCK", value: 6 },
      { type: "UPGRADE_HAND", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    inked: {
      description: "Gain 12 block. Upgrade every card in your hand. Exhaust.",
      effects: [
        { type: "BLOCK", value: 12 },
        { type: "UPGRADE_HAND", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
      upgradedEffects: [
        { type: "BLOCK", value: 18 },
        { type: "UPGRADE_HAND", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 2,
    },
    a: {
      description: "Gain 10 block. Upgrade every card in your hand. Exhaust.",
      effects: [
        { type: "BLOCK", value: 10 },
        { type: "UPGRADE_HAND", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    b: {
      description:
        "Gain 8 block. Upgrade every card in your hand. Exhaust. Gain 1 ink per card upgraded this way.",
      effects: [
        { type: "BLOCK", value: 8 },
        { type: "UPGRADE_HAND", value: 1 },
        { type: "EXHAUST", value: 0 },
        { type: "INK_PER_UPGRADE", value: 1 },
      ],
    },
  }),

  // =========================================================
  // VIKING biome — cards
  // =========================================================
  {
    id: "berserker_charge",
    name: "Berserker Charge",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 14 damage. Gain 1 Strength.",
    effects: [
      { type: "DAMAGE", value: 14 },
      { type: "GAIN_STRENGTH", value: 1 },
    ],
    inkedVariant: {
      description: "Deal 20 damage. Gain 2 Strength.",
      effects: [
        { type: "DAMAGE", value: 20 },
        { type: "GAIN_STRENGTH", value: 2 },
      ],
      inkMarkCost: 3,
      // It also doubles the next hit: the usual +50% would win a fight alone.
      upgradedDescription: "Deal 26 damage. Gain 2 Strength.",
      upgradedEffects: [
        { type: "DAMAGE", value: 26 },
        { type: "GAIN_STRENGTH", value: 2 },
      ],
    },
    upgrade: {
      description: "Deal 20 damage. Gain 2 Strength.",
      effects: [
        { type: "DAMAGE", value: 20 },
        { type: "GAIN_STRENGTH", value: 2 },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
  },
  defineCard({
    id: "shield_wall",
    name: "Shield Wall",
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    rarity: "COMMON",
    biome: "VIKING",
    description: "You and your allies gain 7 block. No ally: 3 more block.",
    effects: [
      { type: "BLOCK", value: 7 },
      { type: "BLOCK_ALLIES", value: 7 },
      { type: "BLOCK_IF_NO_ALLY", value: 3 },
    ],
    inked: {
      description:
        "You and your allies gain 10 block. No ally: 3 more block. Gain 2 Thorns.",
      effects: [
        { type: "BLOCK", value: 10 },
        { type: "BLOCK_ALLIES", value: 10 },
        { type: "BLOCK_IF_NO_ALLY", value: 3 },
        { type: "APPLY_BUFF", value: 2, buff: "THORNS" },
      ],
      upgradedEffects: [
        { type: "BLOCK", value: 14 },
        { type: "BLOCK_ALLIES", value: 14 },
        { type: "BLOCK_IF_NO_ALLY", value: 4 },
        { type: "APPLY_BUFF", value: 3, buff: "THORNS" },
      ],
      inkMarkCost: 2,
    },
    a: {
      description: "You and your allies gain 10 block. No ally: 4 more block.",
      effects: [
        { type: "BLOCK", value: 10 },
        { type: "BLOCK_ALLIES", value: 10 },
        { type: "BLOCK_IF_NO_ALLY", value: 4 },
      ],
    },
    b: {
      description:
        "You and your allies gain 8 block. No ally: 4 more block. Gain 2 Thorns.",
      effects: [
        { type: "BLOCK", value: 8 },
        { type: "BLOCK_ALLIES", value: 8 },
        { type: "BLOCK_IF_NO_ALLY", value: 4 },
        { type: "APPLY_BUFF", value: 2, buff: "THORNS" },
      ],
    },
  }),
  {
    id: "rune_strike",
    name: "Rune Strike",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Deal 7 damage. Apply 1 Weak.",
    effects: [
      { type: "DAMAGE", value: 7 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
    ],
    inkedVariant: {
      description: "Deal 11 damage. Apply 2 Weak.",
      effects: [
        { type: "DAMAGE", value: 11 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 10 damage. Apply 2 Weak.",
      effects: [
        { type: "DAMAGE", value: 10 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
  },
  {
    id: "mjolnir_echo",
    name: "Mjolnir's Echo",
    type: "ATTACK",
    energyCost: 4,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description: "Deal 36 damage to ALL enemies. Apply 1 Vulnerable to ALL.",
    effects: [
      { type: "DAMAGE", value: 36 },
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
    ],
    inkedVariant: {
      description: "Deal 51 damage to ALL enemies. Apply 1 Vulnerable to ALL.",
      effects: [
        { type: "DAMAGE", value: 51 },
        { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description: "Deal 45 damage to ALL enemies. Apply 1 Vulnerable to ALL.",
      effects: [
        { type: "DAMAGE", value: 45 },
        { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
  },
  {
    id: "saga_of_blood",
    name: "Saga of Blood",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description: "Draw 2 cards. Gain 1 energy.",
    effects: [
      { type: "DRAW_CARDS", value: 2 },
      { type: "GAIN_ENERGY", value: 1 },
    ],
    inkedVariant: {
      description: "Draw 3 cards. Gain 1 energy.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "GAIN_ENERGY", value: 1 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Draw 3 cards. Gain 1 energy.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "GAIN_ENERGY", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
    characterId: "scribe",
  },

  {
    id: "valkyries_dive",
    name: "Valkyrie's Dive",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 13 damage. Apply 3 Bleed.",
    effects: [
      { type: "DAMAGE", value: 13 },
      { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
    ],
    inkedVariant: {
      description: "Deal 17 damage. Apply 4 Bleed.",
      effects: [
        { type: "DAMAGE", value: 17 },
        { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description: "Deal 17 damage. Apply 4 Bleed.",
      effects: [
        { type: "DAMAGE", value: 17 },
        { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
  },

  // =========================================================
  // GREEK biome — cards
  // =========================================================
  {
    id: "olympian_guard",
    name: "Olympian Guard",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gain 6 block. Draw 1 card. Gain 1 Strength.",
    effects: [
      { type: "BLOCK", value: 6 },
      { type: "DRAW_CARDS", value: 1 },
      { type: "GAIN_STRENGTH", value: 1 },
    ],
    inkedVariant: {
      description: "Gain 8 block. Draw 2 cards. Gain 1 Strength.",
      effects: [
        { type: "BLOCK", value: 8 },
        { type: "DRAW_CARDS", value: 2 },
        { type: "GAIN_STRENGTH", value: 1 },
      ],
      inkMarkCost: 2,
      upgradedDescription: "Gain 12 block. Draw 3 cards. Gain 2 Strength.",
      // The ink transformation adds the second point of Strength.
      upgradedEffects: [
        { type: "BLOCK", value: 12 },
        { type: "DRAW_CARDS", value: 3 },
        { type: "GAIN_STRENGTH", value: 1 },
      ],
    },
    upgrade: {
      description: "Gain 9 block. Draw 1 card. Gain 1 Strength.",
      effects: [
        { type: "BLOCK", value: 9 },
        { type: "DRAW_CARDS", value: 1 },
        { type: "GAIN_STRENGTH", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
  },
  {
    id: "gorgons_gaze",
    name: "Gorgon's Gaze",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description:
      "Deal 5 damage to ALL enemies. Apply 1 Vulnerable to ALL. Draw 1 card.",
    effects: [
      { type: "DAMAGE", value: 5 },
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: {
      description:
        "Deal 7 damage to ALL. Apply 2 Vulnerable to ALL. Draw 1 card.",
      effects: [
        { type: "DAMAGE", value: 7 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description:
        "Deal 7 damage to ALL enemies. Apply 2 Vulnerable to ALL. Draw 1 card.",
      effects: [
        { type: "DAMAGE", value: 7 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
  },
  {
    id: "labyrinth",
    name: "Labyrinth",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description: "Gain 2 Focus. At the start of your turn, keep up to 8 Block.",
    effects: [
      { type: "GAIN_FOCUS", value: 2 },
      { type: "KEEP_BLOCK", value: 8 },
    ],
    inkedVariant: {
      description:
        "Gain 3 Focus. At the start of your turn, keep up to 8 Block.",
      effects: [
        { type: "GAIN_FOCUS", value: 3 },
        { type: "KEEP_BLOCK", value: 8 },
      ],
      inkMarkCost: 3,
      upgradedDescription:
        "Gain 3 Focus. At the start of your turn, keep up to 8 Block.",
      upgradedEffects: [
        { type: "GAIN_FOCUS", value: 3 },
        { type: "KEEP_BLOCK", value: 8 },
      ],
    },
    upgrade: {
      description:
        "Gain 3 Focus. At the start of your turn, keep up to 8 Block.",
      effects: [
        { type: "GAIN_FOCUS", value: 3 },
        { type: "KEEP_BLOCK", value: 8 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
  },

  {
    id: "heros_challenge",
    name: "Hero's Challenge",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Deal 8 damage. Gain 5 block.",
    effects: [
      { type: "DAMAGE", value: 8 },
      { type: "BLOCK", value: 5 },
    ],
    inkedVariant: {
      description: "Deal 10 damage. Gain 7 block.",
      effects: [
        { type: "DAMAGE", value: 10 },
        { type: "BLOCK", value: 7 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 10 damage. Gain 7 block.",
      effects: [
        { type: "DAMAGE", value: 10 },
        { type: "BLOCK", value: 7 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
  },
  {
    id: "olympian_cleave",
    name: "Olympian Cleave",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description:
      "Deal 7 damage to ALL enemies. Apply 1 Weak to ALL. Draw 1 card.",
    effects: [
      { type: "DAMAGE", value: 7 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: {
      description: "Deal 10 damage to ALL. Apply 2 Weak to ALL. Draw 1 card.",
      effects: [
        { type: "DAMAGE", value: 10 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description:
        "Deal 11 damage to ALL enemies. Apply 1 Weak to ALL. Draw 1 card.",
      effects: [
        { type: "DAMAGE", value: 11 },
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
  },

  // =========================================================
  // EGYPTIAN biome — cards
  // =========================================================
  {
    id: "anubis_strike",
    name: "Anubis Strike",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 12 damage. Apply 2 Vulnerable. Gain 2 ink.",
    effects: [
      { type: "DAMAGE", value: 12 },
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      { type: "GAIN_INK", value: 2 },
    ],
    inkedVariant: {
      description: "Deal 18 damage. Apply 3 Vulnerable. Gain 3 ink.",
      effects: [
        { type: "DAMAGE", value: 18 },
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "GAIN_INK", value: 3 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description: "Deal 17 damage. Apply 3 Vulnerable. Gain 2 ink.",
      effects: [
        { type: "DAMAGE", value: 17 },
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "GAIN_INK", value: 2 },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
  },
  {
    id: "canopic_ward",
    name: "Canopic Ward",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gain 9 block. Gain 2 ink. Add 1 Dazed to your discard.",
    effects: [
      { type: "BLOCK", value: 9 },
      { type: "GAIN_INK", value: 2 },
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Gain 13 block. Gain 2 ink. Add 1 Dazed to your discard.",
      effects: [
        { type: "BLOCK", value: 13 },
        { type: "GAIN_INK", value: 2 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
  },
  {
    id: "pharaohs_curse",
    name: "Pharaoh's Curse",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description: "Deal 6 damage to ALL enemies. Apply 3 Poison to ALL.",
    effects: [
      { type: "DAMAGE", value: 6 },
      { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Deal 8 damage to ALL enemies. Apply 4 Poison to ALL.",
      effects: [
        { type: "DAMAGE", value: 8 },
        { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    isCollectible: false,
  },
  {
    id: "eye_of_ra",
    name: "Eye of Ra",
    type: "SKILL",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    description:
      "Draw 3 cards. Gain 4 ink. Upgrade 1 random card in hand. Apply 3 Vulnerable.",
    effects: [
      { type: "DRAW_CARDS", value: 3 },
      { type: "GAIN_INK", value: 4 },
      { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
    ],
    inkedVariant: {
      description:
        "Draw 4 cards. Gain 8 ink. Upgrade 1 random card in hand. Apply 3 Vulnerable.",
      effects: [
        { type: "DRAW_CARDS", value: 4 },
        { type: "GAIN_INK", value: 8 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description:
        "Draw 4 cards. Gain 5 ink. Upgrade 1 random card in hand. Apply 4 Vulnerable.",
      effects: [
        { type: "DRAW_CARDS", value: 4 },
        { type: "GAIN_INK", value: 5 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
        { type: "APPLY_DEBUFF", value: 4, buff: "VULNERABLE", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
  },

  {
    id: "sand_whip",
    name: "Sand Whip",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "COMMON",
    description: "Deal 5 damage to ALL enemies.",
    effects: [{ type: "DAMAGE", value: 5 }],
    inkedVariant: {
      description: "Deal 8 damage to ALL enemies.",
      effects: [{ type: "DAMAGE", value: 8 }],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 8 damage to ALL enemies.",
      effects: [{ type: "DAMAGE", value: 8 }],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
  },
  {
    id: "solar_hymn",
    name: "Solar Hymn",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Heal 4. Gain 3 Ink. Draw 1 card.",
    effects: [
      { type: "HEAL", value: 4 },
      { type: "GAIN_INK", value: 3 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: {
      description: "Heal 6. Gain 5 Ink. Draw 1 card.",
      effects: [
        { type: "HEAL", value: 6 },
        { type: "GAIN_INK", value: 5 },
        { type: "DRAW_CARDS", value: 1 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Heal 6. Gain 3 Ink. Draw 1 card.",
      effects: [
        { type: "HEAL", value: 6 },
        { type: "GAIN_INK", value: 3 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    characterId: "bibliothecaire",
    isCollectible: false,
  },

  // =========================================================
  // LOVECRAFTIAN biome — cards
  // =========================================================
  {
    id: "forbidden_whisper",
    name: "Forbidden Whisper",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description:
      "Deal 4 damage. Apply 4 Vulnerable to target. Add 1 Dazed to your discard pile.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "APPLY_DEBUFF", value: 4, buff: "VULNERABLE", duration: 2 },
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
    ],
    inkedVariant: {
      description:
        "Deal 6 damage. Apply 5 Vulnerable to target. Add 1 Dazed to your discard pile.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 5, buff: "VULNERABLE", duration: 2 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Deal 7 damage. Apply 4 Vulnerable to target. Add 1 Dazed to your discard pile.",
      effects: [
        { type: "DAMAGE", value: 7 },
        { type: "APPLY_DEBUFF", value: 4, buff: "VULNERABLE", duration: 2 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
  },
  {
    id: "madness_spike",
    name: "Madness Spike",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 5 damage. Apply 5 Poison. Gain 1 ink.",
    effects: [
      { type: "DAMAGE", value: 5 },
      { type: "APPLY_DEBUFF", value: 5, buff: "POISON" },
      { type: "GAIN_INK", value: 1 },
    ],
    inkedVariant: {
      description: "Deal 7 damage. Apply 7 Poison. Gain 2 ink.",
      effects: [
        { type: "DAMAGE", value: 7 },
        { type: "APPLY_DEBUFF", value: 7, buff: "POISON" },
        { type: "GAIN_INK", value: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 7 damage. Apply 7 Poison. Gain 1 ink.",
      effects: [
        { type: "DAMAGE", value: 7 },
        { type: "APPLY_DEBUFF", value: 7, buff: "POISON" },
        { type: "GAIN_INK", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
  },
  {
    id: "void_shield",
    name: "Void Shield",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gain 11 block. Add 1 Dazed to your discard pile.",
    effects: [
      { type: "BLOCK", value: 11 },
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
    ],
    inkedVariant: {
      description: "Gain 15 block. Add 1 Dazed to your discard pile.",
      effects: [
        { type: "BLOCK", value: 15 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 15 block. Add 1 Dazed to your discard pile.",
      effects: [
        { type: "BLOCK", value: 15 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
  },
  {
    id: "starborn_omen",
    name: "Starborn Omen",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description:
      "Gain 1 Focus. When you draw a Status or a Curse, draw 1 more card.",
    effects: [
      { type: "GAIN_FOCUS", value: 1 },
      { type: "DRAW_ON_CLOG_DRAWN", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Gain 2 Focus. When you draw a Status or a Curse, draw 1 more card.",
      effects: [
        { type: "GAIN_FOCUS", value: 2 },
        { type: "DRAW_ON_CLOG_DRAWN", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
  },

  {
    id: "void_touch",
    name: "Void Touch",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description:
      "Deal 4 damage. Deal 2 more damage per Vulnerable on target. Apply 1 Vulnerable.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "DAMAGE_PER_DEBUFF", value: 2, buff: "VULNERABLE" },
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
    ],
    inkedVariant: {
      description:
        "Deal 6 damage. Deal 3 more damage per Vulnerable on target. Apply 2 Vulnerable.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "DAMAGE_PER_DEBUFF", value: 3, buff: "VULNERABLE" },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Deal 6 damage. Deal 2 more damage per Vulnerable on target. Apply 2 Vulnerable.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "DAMAGE_PER_DEBUFF", value: 2, buff: "VULNERABLE" },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
  },
  {
    id: "eldritch_pact",
    name: "Eldritch Pact",
    type: "SKILL",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Gain 3 Ink. Draw 1 card. Exhaust.",
    effects: [
      { type: "GAIN_INK", value: 3 },
      { type: "DRAW_CARDS", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description: "Gain 4 Ink. Draw 2 cards. Exhaust.",
      effects: [
        { type: "GAIN_INK", value: 4 },
        { type: "DRAW_CARDS", value: 2 },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 1,
    },
    upgrade: {
      description: "Gain 4 Ink. Draw 2 cards. Exhaust.",
      effects: [
        { type: "GAIN_INK", value: 4 },
        { type: "DRAW_CARDS", value: 2 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
    characterId: "scribe",
  },
  {
    id: "recursive_scratch",
    name: "Recursive Scratch",
    type: "ATTACK",
    energyCost: 0,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    description:
      "Deal 3 damage. Add a copy of this card to your draw pile. Exhaust.",
    effects: [
      { type: "DAMAGE", value: 3 },
      { type: "ADD_CARD_TO_DRAW", value: 1, copySourceCard: true },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description:
        "Deal 3 damage. Add 2 copies of this card to your draw pile. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 3 },
        { type: "ADD_CARD_TO_DRAW", value: 2, copySourceCard: true },
        { type: "EXHAUST", value: 0 },
      ],
      upgradedEffects: [
        { type: "DAMAGE", value: 5 },
        { type: "ADD_CARD_TO_DRAW", value: 2, copySourceCard: true },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 1,
    },
    upgrade: {
      description:
        "Deal 5 damage. Add a copy of this card to your draw pile. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 5 },
        { type: "ADD_CARD_TO_DRAW", value: 1, copySourceCard: true },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
  },

  // =========================================================
  // AZTEC biome — cards
  // =========================================================
  defineCard({
    id: "obsidian_jab",
    name: "Obsidian Jab",
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    biome: "AZTEC",
    description:
      "Deal 4 damage. Apply 2 Bleed, then trigger the target's Bleed.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "APPLY_DEBUFF", value: 2, buff: "BLEED", duration: 4 },
      { type: "TRIGGER_BLEED", value: 1 },
    ],
    inked: {
      description:
        "Deal 6 damage. Apply 4 Bleed, then trigger the target's Bleed.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
        { type: "TRIGGER_BLEED", value: 1 },
      ],
      upgradedEffects: [
        { type: "DAMAGE", value: 9 },
        { type: "APPLY_DEBUFF", value: 5, buff: "BLEED", duration: 4 },
        { type: "TRIGGER_BLEED", value: 1 },
      ],
      inkMarkCost: 2,
    },
    a: {
      description:
        "Deal 6 damage. Apply 3 Bleed, then trigger the target's Bleed.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
        { type: "TRIGGER_BLEED", value: 1 },
      ],
    },
    b: {
      description:
        "Deal 5 damage. Apply 2 Bleed, then trigger the target's Bleed. Draw 1 card.",
      effects: [
        { type: "DAMAGE", value: 5 },
        { type: "APPLY_DEBUFF", value: 2, buff: "BLEED", duration: 4 },
        { type: "TRIGGER_BLEED", value: 1 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
  }),
  defineCard({
    id: "sun_ritual",
    name: "Sun Ritual",
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    rarity: "UNCOMMON",
    biome: "AZTEC",
    description:
      "Gain 8 block. Exhaust the cheapest card of your discard pile: gain 2 Strength.",
    effects: [
      { type: "BLOCK", value: 8 },
      { type: "OFFER_CHEAPEST_DISCARD", value: 2 },
    ],
    a: {
      description:
        "Gain 12 block. Exhaust the cheapest card of your discard pile: gain 2 Strength.",
      effects: [
        { type: "BLOCK", value: 12 },
        { type: "OFFER_CHEAPEST_DISCARD", value: 2 },
      ],
    },
    b: {
      description:
        "Gain 10 block. Exhaust the cheapest card of your discard pile: gain 2 Strength. Draw 1 card.",
      effects: [
        { type: "BLOCK", value: 10 },
        { type: "OFFER_CHEAPEST_DISCARD", value: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
  }),
  {
    id: "blood_offering",
    name: "Blood Offering",
    type: "SKILL",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Lose 4 HP. Gain 2 energy.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "GAIN_ENERGY", value: 2 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Lose 4 HP. Gain 3 energy.",
      effects: [
        { type: "DAMAGE", value: 4 },
        { type: "GAIN_ENERGY", value: 3 },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
  },
  {
    id: "jaguar_pounce",
    name: "Jaguar Pounce",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 14 damage. Apply 1 Weak. Apply 3 Bleed.",
    effects: [
      { type: "DAMAGE", value: 14 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
    ],
    inkedVariant: {
      description: "Deal 20 damage. Apply 2 Weak. Apply 4 Bleed.",
      effects: [
        { type: "DAMAGE", value: 20 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description: "Deal 18 damage. Apply 1 Weak. Apply 4 Bleed.",
      effects: [
        { type: "DAMAGE", value: 18 },
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
        { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
  },
  {
    id: "eclipse_vow",
    name: "Eclipse Vow",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description:
      "Gain 1 Strength. Each exhausted card deals 4 damage to all enemies.",
    effects: [
      { type: "GAIN_STRENGTH", value: 1 },
      { type: "DAMAGE_ON_EXHAUST", value: 4 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Gain 2 Strength. Each exhausted card deals 4 damage to all enemies.",
      effects: [
        { type: "GAIN_STRENGTH", value: 2 },
        { type: "DAMAGE_ON_EXHAUST", value: 4 },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
  },

  {
    id: "jaguars_blood",
    name: "Jaguar's Blood",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 8 damage. Apply 4 Bleed. Gain 1 Strength.",
    effects: [
      { type: "DAMAGE", value: 8 },
      { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
      { type: "GAIN_STRENGTH", value: 1 },
    ],
    inkedVariant: {
      description: "Deal 11 damage. Apply 5 Bleed. Gain 2 Strength.",
      effects: [
        { type: "DAMAGE", value: 11 },
        { type: "APPLY_DEBUFF", value: 5, buff: "BLEED", duration: 4 },
        { type: "GAIN_STRENGTH", value: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 11 damage. Apply 5 Bleed. Gain 1 Strength.",
      effects: [
        { type: "DAMAGE", value: 11 },
        { type: "APPLY_DEBUFF", value: 5, buff: "BLEED", duration: 4 },
        { type: "GAIN_STRENGTH", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
    characterId: "scribe",
  },

  // =========================================================
  // CELTIC biome — cards
  // =========================================================
  {
    id: "thorn_slash",
    name: "Thorn Slash",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Deal 7 damage. Apply 3 Poison. Heal 2.",
    effects: [
      { type: "DAMAGE", value: 7 },
      { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
      { type: "HEAL", value: 2 },
    ],
    inkedVariant: {
      description: "Deal 9 damage. Apply 5 Poison. Heal 4.",
      effects: [
        { type: "DAMAGE", value: 9 },
        { type: "APPLY_DEBUFF", value: 5, buff: "POISON" },
        { type: "HEAL", value: 4 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 9 damage. Apply 4 Poison. Heal 2.",
      effects: [
        { type: "DAMAGE", value: 9 },
        { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
        { type: "HEAL", value: 2 },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
  },
  {
    id: "druids_breath",
    name: "Druid's Breath",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Heal 5 HP. Draw 1 card.",
    effects: [
      { type: "HEAL", value: 5 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: {
      description: "Heal 8 HP. Draw 2 cards.",
      effects: [
        { type: "HEAL", value: 8 },
        { type: "DRAW_CARDS", value: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Heal 8 HP. Draw 1 card.",
      effects: [
        { type: "HEAL", value: 8 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
  },
  {
    id: "ancient_grove",
    name: "Ancient Grove",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description: "At the start of each turn, gain 3 Block and 1 Thorns.",
    effects: [
      { type: "BLOCK_EACH_TURN", value: 3 },
      { type: "THORNS_EACH_TURN", value: 1 },
    ],
    inkedVariant: {
      description: "At the start of each turn, gain 4 Block and 1 Thorns.",
      effects: [
        { type: "BLOCK_EACH_TURN", value: 4 },
        { type: "THORNS_EACH_TURN", value: 1 },
      ],
      inkMarkCost: 3,
      upgradedDescription:
        "At the start of each turn, gain 6 Block and 1 Thorns.",
      upgradedEffects: [
        { type: "BLOCK_EACH_TURN", value: 6 },
        { type: "THORNS_EACH_TURN", value: 1 },
      ],
    },
    upgrade: {
      description: "At the start of each turn, gain 5 Block and 1 Thorns.",
      effects: [
        { type: "BLOCK_EACH_TURN", value: 5 },
        { type: "THORNS_EACH_TURN", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
  },

  {
    id: "faerie_fire",
    name: "Faerie Fire",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "COMMON",
    description: "Deal 2 damage to ALL enemies. Apply 3 Poison to ALL.",
    effects: [
      { type: "DAMAGE", value: 2 },
      { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
    ],
    inkedVariant: {
      description: "Deal 3 damage to ALL enemies. Apply 5 Poison to ALL.",
      effects: [
        { type: "DAMAGE", value: 3 },
        { type: "APPLY_DEBUFF", value: 5, buff: "POISON" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 2 damage to ALL enemies. Apply 4 Poison to ALL.",
      effects: [
        { type: "DAMAGE", value: 2 },
        { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
    isCollectible: false,
  },
  {
    id: "wild_gale",
    name: "Wild Gale",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Draw 1 card. Gain 1 Thorns per Weak on enemies.",
    effects: [
      { type: "DRAW_CARDS", value: 1 },
      {
        type: "APPLY_BUFF_PER_DEBUFF",
        value: 1,
        buff: "THORNS",
        scalingBuff: "WEAK",
      },
    ],
    inkedVariant: {
      description: "Draw 2 cards. Gain 1 Thorns per Weak on enemies.",
      effects: [
        { type: "DRAW_CARDS", value: 2 },
        {
          type: "APPLY_BUFF_PER_DEBUFF",
          value: 1,
          buff: "THORNS",
          scalingBuff: "WEAK",
        },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Draw 2 cards. Gain 1 Thorns per Weak on enemies.",
      effects: [
        { type: "DRAW_CARDS", value: 2 },
        {
          type: "APPLY_BUFF_PER_DEBUFF",
          value: 1,
          buff: "THORNS",
          scalingBuff: "WEAK",
        },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
  },

  // =========================================================
  // RUSSIAN biome — cards
  // =========================================================
  defineCard({
    id: "frost_nail",
    name: "Frost Nail",
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    biome: "RUSSIAN",
    description:
      "Deal 7 damage. Gain 1 Thorns, and 2 more if the target is Weak.",
    effects: [
      { type: "DAMAGE", value: 7 },
      { type: "APPLY_BUFF", value: 1, buff: "THORNS" },
      { type: "THORNS_IF_TARGET_WEAK", value: 2 },
    ],
    a: {
      description:
        "Deal 10 damage. Gain 2 Thorns, and 2 more if the target is Weak.",
      effects: [
        { type: "DAMAGE", value: 10 },
        { type: "APPLY_BUFF", value: 2, buff: "THORNS" },
        { type: "THORNS_IF_TARGET_WEAK", value: 2 },
      ],
    },
    b: {
      description:
        "Deal 8 damage. Gain 1 Thorns, and 2 more if the target is Weak. Apply 1 Weak.",
      effects: [
        { type: "DAMAGE", value: 8 },
        { type: "APPLY_BUFF", value: 1, buff: "THORNS" },
        { type: "THORNS_IF_TARGET_WEAK", value: 2 },
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      ],
    },
  }),
  {
    id: "iron_samovar",
    name: "Iron Samovar",
    type: "SKILL",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "COMMON",
    description:
      "Apply 3 Poison to ALL enemies. Gain 8 block. Gain 1 block per Poison on enemies, up to 10.",
    effects: [
      { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
      { type: "BLOCK", value: 8 },
      { type: "BLOCK_PER_DEBUFF", value: 1, buff: "POISON", limit: 10 },
    ],
    inkedVariant: {
      description:
        "Apply 4 Poison to ALL enemies. Gain 8 block. Gain 1 block per Poison on enemies.",
      effects: [
        { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
        { type: "BLOCK", value: 8 },
        { type: "BLOCK_PER_DEBUFF", value: 1, buff: "POISON" },
      ],
      upgradedDescription:
        "Apply 5 Poison to ALL enemies. Gain 12 block. Gain 1 block per Poison on enemies.",
      upgradedEffects: [
        { type: "APPLY_DEBUFF", value: 5, buff: "POISON" },
        { type: "BLOCK", value: 12 },
        { type: "BLOCK_PER_DEBUFF", value: 1, buff: "POISON" },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description:
        "Apply 4 Poison to ALL enemies. Gain 12 block. Gain 1 block per Poison on enemies, up to 10.",
      effects: [
        { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
        { type: "BLOCK", value: 12 },
        { type: "BLOCK_PER_DEBUFF", value: 1, buff: "POISON", limit: 10 },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
  },
  {
    id: "bear_claw",
    name: "Bear Claw",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Deal 8 damage. Gain 1 Strength.",
    effects: [
      { type: "DAMAGE", value: 8 },
      { type: "GAIN_STRENGTH", value: 1 },
    ],
    inkedVariant: {
      description: "Deal 12 damage. Gain 2 Strength.",
      effects: [
        { type: "DAMAGE", value: 12 },
        { type: "GAIN_STRENGTH", value: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 11 damage. Gain 1 Strength.",
      effects: [
        { type: "DAMAGE", value: 11 },
        { type: "GAIN_STRENGTH", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
  },
  defineCard({
    id: "permafrost_ward",
    name: "Permafrost Ward",
    type: "SKILL",
    energyCost: 2,
    targeting: "SELF",
    rarity: "UNCOMMON",
    biome: "RUSSIAN",
    description: "Gain 20 block. Keep up to 10 block next turn.",
    effects: [
      { type: "BLOCK", value: 20 },
      { type: "KEEP_BLOCK_NEXT_TURN", value: 10 },
    ],
    inked: {
      description: "Gain 26 block. Keep up to 20 block next turn.",
      effects: [
        { type: "BLOCK", value: 26 },
        { type: "KEEP_BLOCK_NEXT_TURN", value: 20 },
      ],
      upgradedEffects: [
        { type: "BLOCK", value: 34 },
        { type: "KEEP_BLOCK_NEXT_TURN", value: 26 },
      ],
      inkMarkCost: 2,
    },
    a: {
      description: "Gain 28 block. Keep up to 14 block next turn.",
      effects: [
        { type: "BLOCK", value: 28 },
        { type: "KEEP_BLOCK_NEXT_TURN", value: 14 },
      ],
    },
    b: {
      description:
        "Gain 24 block. Keep up to 10 block next turn. Gain 3 Thorns.",
      effects: [
        { type: "BLOCK", value: 24 },
        { type: "KEEP_BLOCK_NEXT_TURN", value: 10 },
        { type: "APPLY_BUFF", value: 3, buff: "THORNS" },
      ],
    },
  }),

  // =========================================================
  // AFRICAN biome — cards
  // =========================================================
  {
    id: "ancestral_drum",
    name: "Ancestral Drum",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gain 6 block. Gain 1 Focus. Exhaust.",
    effects: [
      { type: "BLOCK", value: 6 },
      { type: "GAIN_FOCUS", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Gain 9 block. Gain 1 Focus. Exhaust.",
      effects: [
        { type: "BLOCK", value: 9 },
        { type: "GAIN_FOCUS", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
  },
  {
    id: "trickster_snare",
    name: "Trickster Snare",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description:
      "Deal 3 damage to ALL enemies. Apply 1 Vulnerable and 1 Poison to ALL enemies.",
    effects: [
      { type: "DAMAGE", value: 3 },
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
      { type: "APPLY_DEBUFF", value: 1, buff: "POISON" },
    ],
    inkedVariant: {
      description:
        "Deal 5 damage to ALL enemies. Apply 2 Vulnerable and 2 Poison to ALL enemies.",
      effects: [
        { type: "DAMAGE", value: 5 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
        { type: "APPLY_DEBUFF", value: 2, buff: "POISON" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Deal 5 damage to ALL enemies. Apply 2 Vulnerable and 1 Poison to ALL enemies.",
      effects: [
        { type: "DAMAGE", value: 5 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
        { type: "APPLY_DEBUFF", value: 1, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
  },
  {
    id: "griot_legacy",
    name: "Storytellers' Legacy",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description:
      "On the 3rd card you play each turn, draw 1 card and gain 1 ink.",
    effects: [{ type: "THIRD_CARD_REWARD", value: 1 }],
    inkedVariant: null,
    upgrade: {
      description:
        "On the 3rd card you play each turn, draw 1 card and gain 1 ink.",
      effects: [{ type: "THIRD_CARD_REWARD", value: 1 }],
    },
    isStarterCard: false,
    biome: "AFRICAN",
  },
  defineCard({
    id: "spirit_drum",
    name: "Spirit Drum",
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    rarity: "COMMON",
    biome: "AFRICAN",
    description:
      "Draw 1 card. An ally acts at once. No ally: draw 1 more card.",
    effects: [
      { type: "DRAW_CARDS", value: 1 },
      { type: "ALLY_ACTS_OR_DRAW", value: 1 },
    ],
    inked: {
      description:
        "Draw 2 cards. An ally acts at once. No ally: draw 1 more card. Upgrade a random card in your hand for this combat.",
      effects: [
        { type: "DRAW_CARDS", value: 2 },
        { type: "ALLY_ACTS_OR_DRAW", value: 1 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      ],
      upgradedEffects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "ALLY_ACTS_OR_DRAW", value: 1 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      ],
      inkMarkCost: 2,
    },
    a: {
      description:
        "Draw 2 cards. An ally acts at once. No ally: draw 1 more card.",
      effects: [
        { type: "DRAW_CARDS", value: 2 },
        { type: "ALLY_ACTS_OR_DRAW", value: 1 },
      ],
    },
    b: {
      description:
        "Draw 1 card. An ally acts at once. No ally: draw 1 more card. Gain 5 block.",
      effects: [
        { type: "DRAW_CARDS", value: 1 },
        { type: "ALLY_ACTS_OR_DRAW", value: 1 },
        { type: "BLOCK", value: 5 },
      ],
    },
  }),
  {
    id: "anansis_web",
    name: "Anansi's Web",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description:
      "Apply 2 Vulnerable to ALL enemies. Draw 1 card. Gain 1 Strength.",
    effects: [
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      { type: "DRAW_CARDS", value: 1 },
      { type: "GAIN_STRENGTH", value: 1 },
    ],
    inkedVariant: {
      description:
        "Apply 3 Vulnerable to ALL enemies. Draw 2 cards. Gain 1 Strength.",
      effects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "DRAW_CARDS", value: 2 },
        { type: "GAIN_STRENGTH", value: 1 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Apply 3 Vulnerable to ALL enemies. Draw 1 card. Gain 1 Strength.",
      effects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
        { type: "GAIN_STRENGTH", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
  },
  {
    id: "annotated_thesis",
    name: "Annotated Thesis",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Gain 6 block. Draw 1 card. Upgrade 1 random card in hand.",
    effects: [
      { type: "BLOCK", value: 6 },
      { type: "DRAW_CARDS", value: 1 },
      { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
    ],
    inkedVariant: {
      description: "Gain 8 block. Draw 2 cards. Upgrade 1 random card in hand.",
      effects: [
        { type: "BLOCK", value: 8 },
        { type: "DRAW_CARDS", value: 2 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      ],
      inkMarkCost: 2,
      upgradedDescription:
        "Gain 11 block. Draw 2 cards. Upgrade 1 random card in hand.",
      upgradedEffects: [
        { type: "BLOCK", value: 11 },
        { type: "DRAW_CARDS", value: 2 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      ],
    },
    upgrade: {
      description: "Gain 9 block. Draw 1 card. Upgrade 1 random card in hand.",
      effects: [
        { type: "BLOCK", value: 9 },
        { type: "DRAW_CARDS", value: 1 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "bibliothecaire",
  },
  {
    id: "forbidden_appendix",
    name: "Forbidden Appendix",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description: "Draw 3 cards. Exhaust.",
    effects: [
      { type: "DRAW_CARDS", value: 3 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description: "Draw 4 cards. Exhaust.",
      effects: [
        { type: "DRAW_CARDS", value: 4 },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Draw 4 cards. Exhaust.",
      effects: [
        { type: "DRAW_CARDS", value: 4 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "bibliothecaire",
  },
  {
    id: "index_of_echoes",
    name: "Index of Echoes",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description: "Gain 1 energy. Draw 2 cards.",
    effects: [
      { type: "GAIN_ENERGY", value: 1 },
      { type: "DRAW_CARDS", value: 2 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Gain 1 energy. Draw 3 cards.",
      effects: [
        { type: "GAIN_ENERGY", value: 1 },
        { type: "DRAW_CARDS", value: 3 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "bibliothecaire",
  },
  {
    id: "redacted_blast",
    name: "Redacted Blast",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description: "Deal 10 damage to ALL enemies. Apply 1 Weak to ALL enemies.",
    effects: [
      { type: "DAMAGE", value: 10 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
    ],
    inkedVariant: {
      description:
        "Deal 14 damage to ALL enemies. Apply 2 Weak to ALL enemies.",
      effects: [
        { type: "DAMAGE", value: 14 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description:
        "Deal 14 damage to ALL enemies. Apply 2 Weak to ALL enemies.",
      effects: [
        { type: "DAMAGE", value: 14 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "scribe",
    isCollectible: false,
  },
  {
    id: "curator_pact",
    name: "Curator Pact",
    type: "SKILL",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description:
      "Gain 1 energy. Return 1 random non-Status/Curse card from your discard to your hand. Add 1 Hexed Parchment to your discard. Exhaust.",
    effects: [
      { type: "GAIN_ENERGY", value: 1 },
      { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 1 },
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "hexed_parchment" },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Gain 2 energy. Return 1 random non-Status/Curse card from your discard to your hand. Add 1 Hexed Parchment to your discard. Exhaust.",
      effects: [
        { type: "GAIN_ENERGY", value: 2 },
        { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 1 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "hexed_parchment" },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "bibliothecaire",
  },

  // =========================================================
  // VIKING — Scribe
  // =========================================================
  {
    id: "iron_verse",
    name: "Iron Verse",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Apply 2 Bleed. Deal 3 damage per Bleed on target.",
    effects: [
      { type: "APPLY_DEBUFF", value: 2, buff: "BLEED", duration: 4 },
      { type: "DAMAGE_PER_DEBUFF", value: 3, buff: "BLEED" },
    ],
    inkedVariant: {
      description: "Apply 3 Bleed. Deal 4 damage per Bleed on target.",
      effects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
        { type: "DAMAGE_PER_DEBUFF", value: 4, buff: "BLEED" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Apply 3 Bleed. Deal 4 damage per Bleed on target.",
      effects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
        { type: "DAMAGE_PER_DEBUFF", value: 4, buff: "BLEED" },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
    characterId: "scribe",
  },
  {
    id: "frost_rune_shield",
    name: "Frost Rune Shield",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gain 5 block. Gain 2 block per Bleed on enemies.",
    effects: [
      { type: "BLOCK", value: 5 },
      { type: "BLOCK_PER_DEBUFF", value: 2, buff: "BLEED" },
    ],
    inkedVariant: {
      description: "Gain 5 block. Gain 2 block per Bleed on enemies.",
      effects: [
        { type: "BLOCK", value: 5 },
        { type: "BLOCK_PER_DEBUFF", value: 2, buff: "BLEED" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 8 block. Gain 2 block per Bleed on enemies.",
      effects: [
        { type: "BLOCK", value: 8 },
        { type: "BLOCK_PER_DEBUFF", value: 2, buff: "BLEED" },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
    characterId: "scribe",
  },
  {
    id: "scald_cry",
    name: "Scald Cry",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Draw 1 card. Gain 2 Strength. Apply 3 Bleed.",
    effects: [
      { type: "DRAW_CARDS", value: 1 },
      { type: "GAIN_STRENGTH", value: 2 },
      { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
    ],
    inkedVariant: {
      description: "Draw 1 card. Gain 3 Strength. Apply 4 Bleed.",
      effects: [
        { type: "DRAW_CARDS", value: 1 },
        { type: "GAIN_STRENGTH", value: 3 },
        { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
      ],
      inkMarkCost: 2,
      upgradedDescription: "Draw 1 card. Gain 3 Strength. Apply 5 Bleed.",
      upgradedEffects: [
        { type: "DRAW_CARDS", value: 1 },
        { type: "GAIN_STRENGTH", value: 3 },
        { type: "APPLY_DEBUFF", value: 5, buff: "BLEED", duration: 4 },
      ],
    },
    upgrade: {
      description: "Draw 1 card. Gain 2 Strength. Apply 5 Bleed.",
      effects: [
        { type: "DRAW_CARDS", value: 1 },
        { type: "GAIN_STRENGTH", value: 2 },
        { type: "APPLY_DEBUFF", value: 5, buff: "BLEED", duration: 4 },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
    characterId: "scribe",
  },
  {
    id: "rune_storm",
    name: "Rune Storm",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description: "Deal 18 damage to ALL enemies. Apply 3 Bleed to ALL enemies.",
    effects: [
      { type: "DAMAGE", value: 18 },
      { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
    ],
    inkedVariant: {
      description:
        "Deal 24 damage to ALL enemies. Apply 4 Bleed to ALL enemies.",
      effects: [
        { type: "DAMAGE", value: 24 },
        { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description:
        "Deal 24 damage to ALL enemies. Apply 4 Bleed to ALL enemies.",
      effects: [
        { type: "DAMAGE", value: 24 },
        { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
    characterId: "scribe",
  },
  {
    id: "battle_inscription",
    name: "Battle Inscription",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description:
      "Gain 5 block. Gain 3 block per current Ink. Upgrade 1 random card in hand. Drain all Ink.",
    effects: [
      { type: "BLOCK", value: 5 },
      { type: "BLOCK_PER_CURRENT_INK", value: 3 },
      { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Gain 8 block. Gain 3 block per current Ink. Upgrade 1 random card in hand. Drain all Ink.",
      effects: [
        { type: "BLOCK", value: 8 },
        { type: "BLOCK_PER_CURRENT_INK", value: 3 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
    characterId: "scribe",
  },
  {
    id: "odin_script",
    name: "Odin's Script",
    type: "SKILL",
    energyCost: 3,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    description:
      "Deal 20 damage. Deal 5 damage per card in your Exhaust pile. Add 1 Dazed to your discard.",
    effects: [
      { type: "DAMAGE", value: 20 },
      { type: "DAMAGE_PER_EXHAUSTED_CARD", value: 5 },
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Deal 26 damage. Deal 6 damage per card in your Exhaust pile. Add 1 Dazed to your discard.",
      effects: [
        { type: "DAMAGE", value: 26 },
        { type: "DAMAGE_PER_EXHAUSTED_CARD", value: 6 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
    characterId: "scribe",
  },
  {
    id: "epic_saga",
    name: "Epic Saga",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description: "At the end of your turn, deal 4 damage to ALL enemies.",
    effects: [{ type: "DAMAGE_EACH_TURN", value: 4 }],
    inkedVariant: null,
    upgrade: {
      description: "At the end of your turn, deal 6 damage to ALL enemies.",
      effects: [{ type: "DAMAGE_EACH_TURN", value: 6 }],
    },
    isStarterCard: false,
    biome: "VIKING",
    characterId: "scribe",
  },
  // =========================================================
  // GREEK — Scribe
  // =========================================================
  {
    id: "logos_strike",
    name: "Logos Strike",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Deal 5 damage. Apply 1 Vulnerable. Draw 1 card.",
    effects: [
      { type: "DAMAGE", value: 5 },
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: {
      description: "Deal 8 damage. Apply 2 Vulnerable. Draw 1 card.",
      effects: [
        { type: "DAMAGE", value: 8 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 8 damage. Apply 1 Vulnerable. Draw 1 card.",
      effects: [
        { type: "DAMAGE", value: 8 },
        { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
    characterId: "scribe",
    isCollectible: false,
  },
  {
    id: "philosophers_quill",
    name: "Philosopher's Quill",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Gain 2 ink. Apply 3 Poison. Draw 1 card.",
    effects: [
      { type: "GAIN_INK", value: 2 },
      { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: {
      description: "Gain 3 ink. Apply 4 Poison. Draw 1 card.",
      effects: [
        { type: "GAIN_INK", value: 3 },
        { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
        { type: "DRAW_CARDS", value: 1 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 2 ink. Apply 4 Poison. Draw 1 card.",
      effects: [
        { type: "GAIN_INK", value: 2 },
        { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
    characterId: "scribe",
    isCollectible: false,
  },
  {
    id: "epic_simile",
    name: "Epic Simile",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "COMMON",
    description:
      "Deal 4 damage to ALL enemies. Apply 1 Weak to ALL enemies. Gain 1 ink.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      { type: "GAIN_INK", value: 1 },
    ],
    inkedVariant: {
      description:
        "Deal 6 damage to ALL enemies. Apply 2 Weak to ALL enemies. Gain 2 ink.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        { type: "GAIN_INK", value: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Deal 6 damage to ALL enemies. Apply 1 Weak to ALL enemies. Gain 1 ink.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
        { type: "GAIN_INK", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
    characterId: "scribe",
    isCollectible: false,
  },
  {
    id: "hermes_dash",
    name: "Hermes Dash",
    type: "ATTACK",
    energyCost: 0,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 4 damage. Apply 2 Bleed. Gain 1 ink. Exhaust.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "APPLY_DEBUFF", value: 2, buff: "BLEED", duration: 4 },
      { type: "GAIN_INK", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description: "Deal 6 damage. Apply 3 Bleed. Gain 2 ink. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
        { type: "GAIN_INK", value: 2 },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 6 damage. Apply 3 Bleed. Gain 1 ink. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
        { type: "GAIN_INK", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
    characterId: "scribe",
  },
  {
    id: "written_prophecy",
    name: "Written Prophecy",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description:
      "Draw 2 cards. Deal 2 damage. Deal 2 damage per card drawn this turn. Your next draw goes to discard this turn. Exhaust.",
    effects: [
      { type: "DRAW_CARDS", value: 2 },
      { type: "DAMAGE", value: 2 },
      { type: "DAMAGE_PER_DRAWN_THIS_TURN", value: 2 },
      { type: "NEXT_DRAW_TO_DISCARD_THIS_TURN", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description:
        "Draw 3 cards. Deal 3 damage. Deal 3 damage per card drawn this turn. Your next draw goes to discard this turn. Exhaust.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "DAMAGE", value: 3 },
        { type: "DAMAGE_PER_DRAWN_THIS_TURN", value: 3 },
        { type: "NEXT_DRAW_TO_DISCARD_THIS_TURN", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Draw 3 cards. Deal 2 damage. Deal 2 damage per card drawn this turn. Your next draw goes to discard this turn. Exhaust.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "DAMAGE", value: 2 },
        { type: "DAMAGE_PER_DRAWN_THIS_TURN", value: 2 },
        { type: "NEXT_DRAW_TO_DISCARD_THIS_TURN", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
    characterId: "scribe",
  },
  {
    id: "titans_wrath",
    name: "Titan's Wrath",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description:
      "Deal 6 damage. Deal 2 damage per Vulnerable on target. Apply 1 Vulnerable.",
    effects: [
      { type: "DAMAGE", value: 6 },
      { type: "DAMAGE_PER_DEBUFF", value: 2, buff: "VULNERABLE" },
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
    ],
    inkedVariant: {
      description:
        "Deal 9 damage. Deal 3 damage per Vulnerable on target. Apply 2 Vulnerable.",
      effects: [
        { type: "DAMAGE", value: 9 },
        { type: "DAMAGE_PER_DEBUFF", value: 3, buff: "VULNERABLE" },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description:
        "Deal 9 damage. Deal 3 damage per Vulnerable on target. Apply 1 Vulnerable.",
      effects: [
        { type: "DAMAGE", value: 9 },
        { type: "DAMAGE_PER_DEBUFF", value: 3, buff: "VULNERABLE" },
        { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
    characterId: "scribe",
  },
  {
    id: "ares_verse",
    name: "Ares Verse",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Gain 6 block. Gain 2 Strength.",
    effects: [
      { type: "BLOCK", value: 6 },
      { type: "GAIN_STRENGTH", value: 2 },
    ],
    inkedVariant: {
      description: "Gain 8 block. Gain 3 Strength.",
      effects: [
        { type: "BLOCK", value: 8 },
        { type: "GAIN_STRENGTH", value: 3 },
      ],
      inkMarkCost: 2,
      upgradedDescription: "Gain 10 block. Gain 3 Strength.",
      upgradedEffects: [
        { type: "BLOCK", value: 10 },
        { type: "GAIN_STRENGTH", value: 3 },
      ],
    },
    upgrade: {
      description: "Gain 9 block. Gain 2 Strength.",
      effects: [
        { type: "BLOCK", value: 9 },
        { type: "GAIN_STRENGTH", value: 2 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
    characterId: "scribe",
  },
  {
    id: "olympian_scripture",
    name: "Olympian Scripture",
    type: "SKILL",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    description:
      "Draw 3 cards. Upgrade 1 random card in hand. Gain 1 energy. Deal 4 damage. If you have another upgraded card in hand, deal 8 more damage. Exhaust.",
    effects: [
      { type: "DRAW_CARDS", value: 3 },
      { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      { type: "GAIN_ENERGY", value: 1 },
      { type: "DAMAGE", value: 4 },
      { type: "DAMAGE_BONUS_IF_UPGRADED_IN_HAND", value: 8 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Draw 3 cards. Upgrade 1 random card in hand. Gain 1 energy. Deal 6 damage. If you have another upgraded card in hand, deal 10 more damage. Exhaust.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
        { type: "GAIN_ENERGY", value: 1 },
        { type: "DAMAGE", value: 6 },
        { type: "DAMAGE_BONUS_IF_UPGRADED_IN_HAND", value: 10 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
    characterId: "scribe",
  },
  // =========================================================
  // EGYPTIAN — Scribe
  // =========================================================
  {
    id: "hieroglyph_strike",
    name: "Hieroglyph Strike",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Deal 8 damage. Gain 1 ink.",
    effects: [
      { type: "DAMAGE", value: 8 },
      { type: "GAIN_INK", value: 1 },
    ],
    inkedVariant: {
      description: "Deal 12 damage. Gain 2 ink.",
      effects: [
        { type: "DAMAGE", value: 12 },
        { type: "GAIN_INK", value: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 11 damage. Gain 1 ink.",
      effects: [
        { type: "DAMAGE", value: 11 },
        { type: "GAIN_INK", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    characterId: "scribe",
  },
  {
    id: "sacred_papyrus",
    name: "Sacred Papyrus",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gain 5 block. Gain 2 block per Poison on enemies.",
    effects: [
      { type: "BLOCK", value: 5 },
      { type: "BLOCK_PER_DEBUFF", value: 2, buff: "POISON" },
    ],
    inkedVariant: {
      description: "Gain 7 block. Gain 3 block per Poison on enemies.",
      effects: [
        { type: "BLOCK", value: 7 },
        { type: "BLOCK_PER_DEBUFF", value: 3, buff: "POISON" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 7 block. Gain 2 block per Poison on enemies.",
      effects: [
        { type: "BLOCK", value: 7 },
        { type: "BLOCK_PER_DEBUFF", value: 2, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    characterId: "scribe",
  },
  {
    id: "spell_inscription",
    name: "Spell Inscription",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 11 damage. Apply 4 Poison. Gain 2 ink.",
    effects: [
      { type: "DAMAGE", value: 11 },
      { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
      { type: "GAIN_INK", value: 2 },
    ],
    inkedVariant: {
      description: "Deal 15 damage. Apply 5 Poison. Gain 3 ink.",
      effects: [
        { type: "DAMAGE", value: 15 },
        { type: "APPLY_DEBUFF", value: 5, buff: "POISON" },
        { type: "GAIN_INK", value: 3 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description: "Deal 15 damage. Apply 5 Poison. Gain 2 ink.",
      effects: [
        { type: "DAMAGE", value: 15 },
        { type: "APPLY_DEBUFF", value: 5, buff: "POISON" },
        { type: "GAIN_INK", value: 2 },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    characterId: "scribe",
  },
  {
    id: "book_of_ra",
    name: "Book of Ra",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description:
      "Gain 2 ink. Draw 1 card. Apply 2 Vulnerable. Gain 1 Strength.",
    effects: [
      { type: "GAIN_INK", value: 2 },
      { type: "DRAW_CARDS", value: 1 },
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      { type: "GAIN_STRENGTH", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Gain 2 ink. Draw 1 card. Apply 3 Vulnerable. Gain 1 Strength.",
      effects: [
        { type: "GAIN_INK", value: 2 },
        { type: "DRAW_CARDS", value: 1 },
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "GAIN_STRENGTH", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    characterId: "scribe",
  },
  {
    id: "sacred_ink_burst",
    name: "Sacred Ink Burst",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description:
      "Gain 3 ink. Gain 6 block. Deal 2 damage per Poison on target.",
    effects: [
      { type: "GAIN_INK", value: 3 },
      { type: "BLOCK", value: 6 },
      { type: "DAMAGE_PER_DEBUFF", value: 2, buff: "POISON" },
    ],
    inkedVariant: {
      description:
        "Gain 4 ink. Gain 9 block. Deal 3 damage per Poison on target.",
      effects: [
        { type: "GAIN_INK", value: 4 },
        { type: "BLOCK", value: 9 },
        { type: "DAMAGE_PER_DEBUFF", value: 3, buff: "POISON" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Gain 4 ink. Gain 8 block. Deal 2 damage per Poison on target.",
      effects: [
        { type: "GAIN_INK", value: 4 },
        { type: "BLOCK", value: 8 },
        { type: "DAMAGE_PER_DEBUFF", value: 2, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    characterId: "scribe",
  },
  {
    id: "scribes_judgment",
    name: "Judgment of the Ibis",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    description: "Deal 8 damage. Deal 3 damage per Bleed on target. Exhaust.",
    effects: [
      { type: "DAMAGE", value: 8 },
      { type: "DAMAGE_PER_DEBUFF", value: 3, buff: "BLEED" },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description:
        "Deal 12 damage. Deal 4 damage per Bleed on target. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 12 },
        { type: "DAMAGE_PER_DEBUFF", value: 4, buff: "BLEED" },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description:
        "Deal 11 damage. Deal 4 damage per Bleed on target. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 11 },
        { type: "DAMAGE_PER_DEBUFF", value: 4, buff: "BLEED" },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    characterId: "scribe",
  },
  // =========================================================
  // LOVECRAFTIAN — Scribe
  // =========================================================
  {
    id: "void_quill",
    name: "Void Quill",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Deal 10 damage. Add 1 Dazed to discard.",
    effects: [
      { type: "DAMAGE", value: 10 },
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Deal 13 damage. Add 1 Dazed to discard.",
      effects: [
        { type: "DAMAGE", value: 13 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
    characterId: "scribe",
    isCollectible: false,
  },
  {
    id: "cursed_inscription",
    name: "Cursed Inscription",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description:
      "Deal 9 damage. Apply 5 Poison. Add 1 Dazed to your discard pile.",
    effects: [
      { type: "DAMAGE", value: 9 },
      { type: "APPLY_DEBUFF", value: 5, buff: "POISON" },
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
    ],
    inkedVariant: {
      description:
        "Deal 12 damage. Apply 7 Poison. Add 1 Dazed to your discard pile.",
      effects: [
        { type: "DAMAGE", value: 12 },
        { type: "APPLY_DEBUFF", value: 7, buff: "POISON" },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Deal 12 damage. Apply 6 Poison. Add 1 Dazed to your discard pile.",
      effects: [
        { type: "DAMAGE", value: 12 },
        { type: "APPLY_DEBUFF", value: 6, buff: "POISON" },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
    characterId: "scribe",
  },
  {
    id: "black_page",
    name: "Black Page",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "COMMON",
    description: "Gain 2 ink. Apply 1 Weak to ALL enemies.",
    effects: [
      { type: "GAIN_INK", value: 2 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
    ],
    inkedVariant: {
      description: "Gain 3 ink. Apply 2 Weak to ALL enemies.",
      effects: [
        { type: "GAIN_INK", value: 3 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 3 ink. Apply 1 Weak to ALL enemies.",
      effects: [
        { type: "GAIN_INK", value: 3 },
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
    characterId: "scribe",
    isCollectible: false,
  },
  {
    id: "forbidden_verse",
    name: "Forbidden Verse",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 14 damage. Apply 3 Bleed. Apply 1 Weak.",
    effects: [
      { type: "DAMAGE", value: 14 },
      { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
    ],
    inkedVariant: {
      description: "Deal 18 damage. Apply 4 Bleed. Apply 2 Weak.",
      effects: [
        { type: "DAMAGE", value: 18 },
        { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description: "Deal 18 damage. Apply 3 Bleed. Apply 1 Weak.",
      effects: [
        { type: "DAMAGE", value: 18 },
        { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
    characterId: "scribe",
    isCollectible: false,
  },
  {
    id: "eldritch_script",
    name: "Eldritch Script",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description: "Gain 3 ink. Apply 1 Vulnerable to ALL enemies. Draw 1 card.",
    effects: [
      { type: "GAIN_INK", value: 3 },
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Gain 4 ink. Apply 2 Vulnerable to ALL enemies. Draw 1 card.",
      effects: [
        { type: "GAIN_INK", value: 4 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
    characterId: "scribe",
  },
  {
    id: "necrotic_words",
    name: "Necrotic Words",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description: "Deal 14 damage to ALL enemies. Apply 6 Bleed to ALL enemies.",
    effects: [
      { type: "DAMAGE", value: 14 },
      { type: "APPLY_DEBUFF", value: 6, buff: "BLEED", duration: 4 },
    ],
    inkedVariant: {
      description:
        "Deal 18 damage to ALL enemies. Apply 9 Bleed to ALL enemies.",
      effects: [
        { type: "DAMAGE", value: 18 },
        { type: "APPLY_DEBUFF", value: 9, buff: "BLEED", duration: 4 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Deal 19 damage to ALL enemies. Apply 8 Bleed to ALL enemies.",
      effects: [
        { type: "DAMAGE", value: 19 },
        { type: "APPLY_DEBUFF", value: 8, buff: "BLEED", duration: 4 },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
    characterId: "scribe",
  },
  {
    id: "void_scripture",
    name: "Void Scripture",
    type: "SKILL",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    description:
      "Add 1 Haunting Regret to your discard. Draw 2 cards. Deal 5 damage. Deal 5 damage per Status/Curse in your discard. Exhaust.",
    effects: [
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "haunting_regret" },
      { type: "DRAW_CARDS", value: 2 },
      { type: "DAMAGE", value: 5 },
      { type: "DAMAGE_PER_CLOG_IN_DISCARD", value: 5 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Add 1 Haunting Regret to your discard. Draw 3 cards. Deal 6 damage. Deal 6 damage per Status/Curse in your discard. Exhaust.",
      effects: [
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "haunting_regret" },
        { type: "DRAW_CARDS", value: 3 },
        { type: "DAMAGE", value: 6 },
        { type: "DAMAGE_PER_CLOG_IN_DISCARD", value: 6 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
    characterId: "scribe",
  },
  // =========================================================
  // AZTEC — Scribe
  // =========================================================
  {
    id: "obsidian_quill",
    name: "Obsidian Quill",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Gain 3 ink. Deal 6 damage to target.",
    effects: [
      { type: "GAIN_INK", value: 3 },
      { type: "DAMAGE", value: 6 },
    ],
    inkedVariant: {
      description: "Gain 4 ink. Deal 9 damage to target.",
      effects: [
        { type: "GAIN_INK", value: 4 },
        { type: "DAMAGE", value: 9 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 4 ink. Deal 8 damage to target.",
      effects: [
        { type: "GAIN_INK", value: 4 },
        { type: "DAMAGE", value: 8 },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
    characterId: "scribe",
  },
  {
    id: "codex_strike",
    name: "Codex Strike",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Deal 8 damage. Apply 2 Bleed.",
    effects: [
      { type: "DAMAGE", value: 8 },
      { type: "APPLY_DEBUFF", value: 2, buff: "BLEED", duration: 4 },
    ],
    inkedVariant: {
      description: "Deal 11 damage. Apply 3 Bleed.",
      effects: [
        { type: "DAMAGE", value: 11 },
        { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 11 damage. Apply 3 Bleed.",
      effects: [
        { type: "DAMAGE", value: 11 },
        { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
    characterId: "scribe",
  },
  {
    id: "sacrificial_word",
    name: "Sacrificial Word",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description:
      "Deal 4 damage to ALL enemies. Apply 1 Vulnerable to ALL enemies. Gain 2 ink.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
      { type: "GAIN_INK", value: 2 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Deal 6 damage to ALL enemies. Apply 1 Vulnerable to ALL enemies. Gain 2 ink.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
        { type: "GAIN_INK", value: 2 },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
    characterId: "scribe",
  },
  {
    id: "xipe_shield",
    name: "Xipe Shield",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description:
      "Gain 8 block. Gain 2 ink. Your next draw goes to discard this turn.",
    effects: [
      { type: "BLOCK", value: 8 },
      { type: "GAIN_INK", value: 2 },
      { type: "NEXT_DRAW_TO_DISCARD_THIS_TURN", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Gain 12 block. Gain 2 ink. Your next draw goes to discard this turn.",
      effects: [
        { type: "BLOCK", value: 12 },
        { type: "GAIN_INK", value: 2 },
        { type: "NEXT_DRAW_TO_DISCARD_THIS_TURN", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
    characterId: "scribe",
  },
  {
    id: "sun_codex",
    name: "Sun Codex",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Gain 3 ink. Draw 1 card. Gain 1 Strength.",
    effects: [
      { type: "GAIN_INK", value: 3 },
      { type: "DRAW_CARDS", value: 1 },
      { type: "GAIN_STRENGTH", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Gain 3 ink. Draw 2 cards. Gain 1 Strength.",
      effects: [
        { type: "GAIN_INK", value: 3 },
        { type: "DRAW_CARDS", value: 2 },
        { type: "GAIN_STRENGTH", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
    characterId: "scribe",
    isCollectible: false,
  },
  {
    id: "hummingbird_strike",
    name: "Hummingbird Strike",
    type: "ATTACK",
    energyCost: 3,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    description: "Deal 26 damage. Gain 3 Strength. Apply 4 Bleed.",
    effects: [
      { type: "DAMAGE", value: 26 },
      { type: "GAIN_STRENGTH", value: 3 },
      { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
    ],
    inkedVariant: {
      description: "Deal 35 damage. Gain 4 Strength. Apply 4 Bleed.",
      effects: [
        { type: "DAMAGE", value: 35 },
        { type: "GAIN_STRENGTH", value: 4 },
        { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description: "Deal 33 damage. Gain 3 Strength. Apply 4 Bleed.",
      effects: [
        { type: "DAMAGE", value: 33 },
        { type: "GAIN_STRENGTH", value: 3 },
        { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
    characterId: "scribe",
  },
  {
    id: "blood_codex",
    name: "Blood Codex",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description:
      "Lose 8 HP. At the start of each turn, gain 1 Strength and 1 Ink.",
    effects: [
      { type: "DAMAGE", value: 8 },
      { type: "BLOOD_EACH_TURN", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Lose 8 HP. At the start of each turn, gain 2 Strength and 1 Ink.",
      effects: [
        { type: "DAMAGE", value: 8 },
        { type: "BLOOD_EACH_TURN", value: 2 },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
    characterId: "scribe",
  },
  // =========================================================
  // CELTIC — Scribe
  // =========================================================
  {
    id: "kells_strike",
    name: "Kells Strike",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Deal 7 damage. Apply 3 Poison. Draw 1 card.",
    effects: [
      { type: "DAMAGE", value: 7 },
      { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: {
      description: "Deal 10 damage. Apply 4 Poison. Draw 1 card.",
      effects: [
        { type: "DAMAGE", value: 10 },
        { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
        { type: "DRAW_CARDS", value: 1 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 9 damage. Apply 4 Poison. Draw 1 card.",
      effects: [
        { type: "DAMAGE", value: 9 },
        { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
    characterId: "scribe",
  },
  {
    id: "bardic_verse",
    name: "Bardic Verse",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Gain 2 ink. Draw 1 card. Apply 3 Poison.",
    effects: [
      { type: "GAIN_INK", value: 2 },
      { type: "DRAW_CARDS", value: 1 },
      { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Gain 2 ink. Draw 1 card. Apply 5 Poison.",
      effects: [
        { type: "GAIN_INK", value: 2 },
        { type: "DRAW_CARDS", value: 1 },
        { type: "APPLY_DEBUFF", value: 5, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
    characterId: "scribe",
  },
  {
    id: "illuminated_shield",
    name: "Illuminated Shield",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gain 8 block. Gain 1 ink. Gain 2 Thorns.",
    effects: [
      { type: "BLOCK", value: 8 },
      { type: "GAIN_INK", value: 1 },
      { type: "APPLY_BUFF", value: 2, buff: "THORNS" },
    ],
    inkedVariant: {
      description: "Gain 11 block. Gain 2 ink. Gain 3 Thorns.",
      effects: [
        { type: "BLOCK", value: 11 },
        { type: "GAIN_INK", value: 2 },
        { type: "APPLY_BUFF", value: 3, buff: "THORNS" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 11 block. Gain 1 ink. Gain 3 Thorns.",
      effects: [
        { type: "BLOCK", value: 11 },
        { type: "GAIN_INK", value: 1 },
        { type: "APPLY_BUFF", value: 3, buff: "THORNS" },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
    characterId: "scribe",
  },
  {
    id: "iron_bard",
    name: "Iron Bard",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description:
      "Deal 10 damage. Apply 3 Bleed. Gain 2 Block per Bleed on enemies.",
    effects: [
      { type: "DAMAGE", value: 10 },
      { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
      { type: "BLOCK_PER_DEBUFF", value: 2, buff: "BLEED" },
    ],
    inkedVariant: {
      description:
        "Deal 13 damage. Apply 4 Bleed. Gain 2 Block per Bleed on enemies.",
      effects: [
        { type: "DAMAGE", value: 13 },
        { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
        { type: "BLOCK_PER_DEBUFF", value: 2, buff: "BLEED" },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description:
        "Deal 13 damage. Apply 4 Bleed. Gain 2 Block per Bleed on enemies.",
      effects: [
        { type: "DAMAGE", value: 13 },
        { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
        { type: "BLOCK_PER_DEBUFF", value: 2, buff: "BLEED" },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
    characterId: "scribe",
  },
  {
    id: "triquetra_mark",
    name: "Triquetra Mark",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description:
      "Apply 2 Vulnerable to target. Apply 2 Weak to target. Draw 1 card.",
    effects: [
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: {
      description:
        "Apply 3 Vulnerable to target. Apply 3 Weak to target. Draw 1 card.",
      effects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
      inkMarkCost: 2,
      upgradedDescription:
        "Apply 4 Vulnerable to target. Apply 3 Weak to target. Draw 1 card.",
      upgradedEffects: [
        { type: "APPLY_DEBUFF", value: 4, buff: "VULNERABLE", duration: 2 },
        { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    upgrade: {
      description:
        "Apply 3 Vulnerable to target. Apply 3 Weak to target. Draw 1 card.",
      effects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
    characterId: "scribe",
  },
  {
    id: "ogham_inscription",
    name: "Ogham Inscription",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Gain 2 ink. Draw 2 cards. Discard 1 random card.",
    effects: [
      { type: "GAIN_INK", value: 2 },
      { type: "DRAW_CARDS", value: 2 },
      { type: "FORCE_DISCARD_RANDOM", value: 1 },
    ],
    inkedVariant: {
      description: "Gain 3 ink. Draw 3 cards. Discard 1 random card.",
      effects: [
        { type: "GAIN_INK", value: 3 },
        { type: "DRAW_CARDS", value: 3 },
        { type: "FORCE_DISCARD_RANDOM", value: 1 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 2 ink. Draw 3 cards. Discard 1 random card.",
      effects: [
        { type: "GAIN_INK", value: 2 },
        { type: "DRAW_CARDS", value: 3 },
        { type: "FORCE_DISCARD_RANDOM", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
    characterId: "scribe",
  },
  {
    id: "celtic_illumination",
    name: "Celtic Illumination",
    type: "SKILL",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    description: "Gain 8 ink. Draw 3 cards. Apply 4 Poison. Exhaust.",
    effects: [
      { type: "GAIN_INK", value: 8 },
      { type: "DRAW_CARDS", value: 3 },
      { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      targeting: "ALL_ENEMIES",
      description:
        "Gain 9 ink. Draw 4 cards. Apply 5 Poison to ALL enemies. Exhaust.",
      effects: [
        { type: "GAIN_INK", value: 9 },
        { type: "DRAW_CARDS", value: 4 },
        { type: "APPLY_DEBUFF", value: 5, buff: "POISON" },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 9 ink. Draw 4 cards. Apply 5 Poison. Exhaust.",
      effects: [
        { type: "GAIN_INK", value: 9 },
        { type: "DRAW_CARDS", value: 4 },
        { type: "APPLY_DEBUFF", value: 5, buff: "POISON" },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
    characterId: "scribe",
  },
  {
    id: "green_man_verse",
    name: "Green Man Verse",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description:
      "Exhausting a card grants 1 Thorns and heals 1 HP, up to 3 times per turn.",
    effects: [{ type: "THORNS_ON_EXHAUST", value: 1 }],
    inkedVariant: null,
    upgrade: {
      description:
        "Exhausting a card grants 2 Thorns and heals 1 HP, up to 3 times per turn.",
      effects: [{ type: "THORNS_ON_EXHAUST", value: 2 }],
    },
    isStarterCard: false,
    biome: "CELTIC",
    characterId: "scribe",
  },
  // =========================================================
  // RUSSIAN — Scribe
  // =========================================================
  {
    id: "byliny_verse",
    name: "Byliny Verse",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "COMMON",
    description: "Gain 2 ink. Draw 1 card. Apply 1 Weak to ALL enemies.",
    effects: [
      { type: "GAIN_INK", value: 2 },
      { type: "DRAW_CARDS", value: 1 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Gain 3 ink. Draw 1 card. Apply 1 Weak to ALL enemies.",
      effects: [
        { type: "GAIN_INK", value: 3 },
        { type: "DRAW_CARDS", value: 1 },
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
    characterId: "scribe",
    isCollectible: false,
  },
  {
    id: "bogatyr_strike",
    name: "Bogatyr Strike",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Deal 7 damage. Apply 1 Weak. Gain 4 block.",
    effects: [
      { type: "DAMAGE", value: 7 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      { type: "BLOCK", value: 4 },
    ],
    inkedVariant: {
      description: "Deal 10 damage. Apply 2 Weak. Gain 7 block.",
      effects: [
        { type: "DAMAGE", value: 10 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        { type: "BLOCK", value: 7 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 10 damage. Apply 1 Weak. Gain 6 block.",
      effects: [
        { type: "DAMAGE", value: 10 },
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
        { type: "BLOCK", value: 6 },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
    characterId: "scribe",
  },
  {
    id: "winter_inscription",
    name: "Winter Inscription",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gain 5 block. Gain 1 Thorns per Weak on enemies.",
    effects: [
      { type: "BLOCK", value: 5 },
      {
        type: "APPLY_BUFF_PER_DEBUFF",
        value: 1,
        buff: "THORNS",
        scalingBuff: "WEAK",
      },
    ],
    inkedVariant: {
      description: "Gain 7 block. Gain 2 Thorns per Weak on enemies.",
      effects: [
        { type: "BLOCK", value: 7 },
        {
          type: "APPLY_BUFF_PER_DEBUFF",
          value: 2,
          buff: "THORNS",
          scalingBuff: "WEAK",
        },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 7 block. Gain 2 Thorns per Weak on enemies.",
      effects: [
        { type: "BLOCK", value: 7 },
        {
          type: "APPLY_BUFF_PER_DEBUFF",
          value: 2,
          buff: "THORNS",
          scalingBuff: "WEAK",
        },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
    characterId: "scribe",
  },
  {
    id: "blizzard_verse",
    name: "Blizzard Verse",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description:
      "Deal 9 damage to ALL enemies. Apply 3 Weak to ALL enemies. Gain 10 block.",
    effects: [
      { type: "DAMAGE", value: 9 },
      { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
      { type: "BLOCK", value: 10 },
    ],
    inkedVariant: {
      description:
        "Deal 13 damage to ALL enemies. Apply 4 Weak to ALL enemies. Gain 16 block.",
      effects: [
        { type: "DAMAGE", value: 13 },
        { type: "APPLY_DEBUFF", value: 4, buff: "WEAK", duration: 2 },
        { type: "BLOCK", value: 16 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Deal 13 damage to ALL enemies. Apply 4 Weak to ALL enemies. Gain 14 block.",
      effects: [
        { type: "DAMAGE", value: 13 },
        { type: "APPLY_DEBUFF", value: 4, buff: "WEAK", duration: 2 },
        { type: "BLOCK", value: 14 },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
    characterId: "scribe",
  },
  defineCard({
    id: "firebird_script",
    name: "Firebird Script",
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    rarity: "UNCOMMON",
    biome: "RUSSIAN",
    characterId: "scribe",
    description:
      "Gain 9 block. Gain 1 Strength. Borrow 1 Energy now; repay it at the start of upcoming turns.",
    effects: [
      { type: "BLOCK", value: 9 },
      { type: "GAIN_STRENGTH", value: 1 },
      { type: "TAKE_ENERGY_DEBT", value: 1 },
    ],
    a: {
      description:
        "Gain 13 block. Gain 1 Strength. Borrow 1 Energy now; repay it at the start of upcoming turns.",
      effects: [
        { type: "BLOCK", value: 13 },
        { type: "GAIN_STRENGTH", value: 1 },
        { type: "TAKE_ENERGY_DEBT", value: 1 },
      ],
    },
    b: {
      description:
        "Gain 11 block. Gain 1 Strength. Borrow 1 Energy now; repay it at the start of upcoming turns. Gain 2 ink.",
      effects: [
        { type: "BLOCK", value: 11 },
        { type: "GAIN_STRENGTH", value: 1 },
        { type: "TAKE_ENERGY_DEBT", value: 1 },
        { type: "GAIN_INK", value: 2 },
      ],
    },
  }),
  {
    id: "baba_yaga_deal",
    name: "Baba Yaga's Deal",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Lose 4 HP. Gain 3 ink. Draw 2 cards.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "GAIN_INK", value: 3 },
      { type: "DRAW_CARDS", value: 2 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Lose 3 HP. Gain 4 ink. Draw 2 cards.",
      effects: [
        { type: "DAMAGE", value: 3 },
        { type: "GAIN_INK", value: 4 },
        { type: "DRAW_CARDS", value: 2 },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
    characterId: "scribe",
  },
  {
    id: "koschei_strike",
    name: "Koschei Strike",
    type: "ATTACK",
    energyCost: 3,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    description:
      "Deal 14 damage. Apply 4 Bleed. Deal 3 damage per Bleed on target.",
    effects: [
      { type: "DAMAGE", value: 14 },
      { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
      { type: "DAMAGE_PER_DEBUFF", value: 3, buff: "BLEED" },
    ],
    inkedVariant: {
      description:
        "Deal 18 damage. Apply 5 Bleed. Deal 4 damage per Bleed on target.",
      effects: [
        { type: "DAMAGE", value: 18 },
        { type: "APPLY_DEBUFF", value: 5, buff: "BLEED", duration: 4 },
        { type: "DAMAGE_PER_DEBUFF", value: 4, buff: "BLEED" },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description:
        "Deal 18 damage. Apply 5 Bleed. Deal 4 damage per Bleed on target.",
      effects: [
        { type: "DAMAGE", value: 18 },
        { type: "APPLY_DEBUFF", value: 5, buff: "BLEED", duration: 4 },
        { type: "DAMAGE_PER_DEBUFF", value: 4, buff: "BLEED" },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
    characterId: "scribe",
  },
  {
    id: "folk_epic",
    name: "Folk Epic",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description:
      "Gain 6 block. Gain 2 Thorns. Weak attackers trigger your Thorns 1 extra time this combat. Exhaust.",
    effects: [
      { type: "BLOCK", value: 6 },
      { type: "APPLY_BUFF", value: 2, buff: "THORNS" },
      { type: "RETRIGGER_THORNS_ON_WEAK_ATTACK", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Gain 9 block. Gain 3 Thorns. Weak attackers trigger your Thorns 1 extra time this combat. Exhaust.",
      effects: [
        { type: "BLOCK", value: 9 },
        { type: "APPLY_BUFF", value: 3, buff: "THORNS" },
        { type: "RETRIGGER_THORNS_ON_WEAK_ATTACK", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
    characterId: "scribe",
  },
  // =========================================================
  // AFRICAN — Scribe
  // =========================================================
  {
    id: "drum_strike",
    name: "Griot's Beat",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Deal 4 damage. Apply 2 Bleed. Draw 1 card.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "APPLY_DEBUFF", value: 2, buff: "BLEED", duration: 4 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: {
      description: "Deal 6 damage. Apply 3 Bleed. Draw 1 card.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
        { type: "DRAW_CARDS", value: 1 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 7 damage. Apply 3 Bleed. Draw 1 card.",
      effects: [
        { type: "DAMAGE", value: 7 },
        { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
    characterId: "scribe",
  },
  {
    id: "war_dance",
    name: "Battle Chant",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "COMMON",
    description: "Deal 5 damage to ALL enemies. Gain 1 Strength.",
    effects: [
      { type: "DAMAGE", value: 5 },
      { type: "GAIN_STRENGTH", value: 1 },
    ],
    inkedVariant: {
      description: "Deal 7 damage to ALL enemies. Gain 2 Strength.",
      effects: [
        { type: "DAMAGE", value: 7 },
        { type: "GAIN_STRENGTH", value: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 7 damage to ALL enemies. Gain 1 Strength.",
      effects: [
        { type: "DAMAGE", value: 7 },
        { type: "GAIN_STRENGTH", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
    characterId: "scribe",
  },
  {
    id: "ink_of_ancestors",
    name: "Ink of Ancestors",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gain 3 ink. Draw 1 card. Gain 1 Strength.",
    effects: [
      { type: "GAIN_INK", value: 3 },
      { type: "DRAW_CARDS", value: 1 },
      { type: "GAIN_STRENGTH", value: 1 },
    ],
    inkedVariant: {
      description: "Gain 4 ink. Draw 2 cards. Gain 2 Strength.",
      effects: [
        { type: "GAIN_INK", value: 4 },
        { type: "DRAW_CARDS", value: 2 },
        { type: "GAIN_STRENGTH", value: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 4 ink. Draw 1 card. Gain 1 Strength.",
      effects: [
        { type: "GAIN_INK", value: 4 },
        { type: "DRAW_CARDS", value: 1 },
        { type: "GAIN_STRENGTH", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
    characterId: "scribe",
  },
  {
    id: "griot_strike",
    name: "Storyteller's Strike",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 8 damage. Apply 2 Vulnerable. Draw 1 card.",
    effects: [
      { type: "DAMAGE", value: 8 },
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Deal 11 damage. Apply 3 Vulnerable. Draw 1 card.",
      effects: [
        { type: "DAMAGE", value: 11 },
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
    characterId: "scribe",
  },
  {
    id: "anansi_tale",
    name: "Anansi's Tale",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description: "Gain 2 ink. Apply 2 Weak to ALL enemies. Draw 1 card.",
    effects: [
      { type: "GAIN_INK", value: 2 },
      { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Gain 2 ink. Apply 3 Weak to ALL enemies. Draw 1 card.",
      effects: [
        { type: "GAIN_INK", value: 2 },
        { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
    characterId: "scribe",
  },
  {
    id: "buffalo_charge",
    name: "Epic of the Savannas",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 11 damage. Apply 2 Bleed. Gain 1 Strength.",
    effects: [
      { type: "DAMAGE", value: 11 },
      { type: "APPLY_DEBUFF", value: 2, buff: "BLEED", duration: 4 },
      { type: "GAIN_STRENGTH", value: 1 },
    ],
    inkedVariant: {
      description: "Deal 15 damage. Apply 3 Bleed. Gain 2 Strength.",
      effects: [
        { type: "DAMAGE", value: 15 },
        { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
        { type: "GAIN_STRENGTH", value: 2 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description: "Deal 15 damage. Apply 3 Bleed. Gain 1 Strength.",
      effects: [
        { type: "DAMAGE", value: 15 },
        { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 4 },
        { type: "GAIN_STRENGTH", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
    characterId: "scribe",
  },
  {
    id: "ancestral_verse",
    name: "Ancestral Verse",
    type: "SKILL",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description:
      "Draw 3 cards. Gain 5 ink. Apply 2 Vulnerable to ALL enemies. Exhaust.",
    effects: [
      { type: "DRAW_CARDS", value: 3 },
      { type: "GAIN_INK", value: 5 },
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description:
        "Draw 4 cards. Gain 6 ink. Apply 3 Vulnerable to ALL enemies. Exhaust.",
      effects: [
        { type: "DRAW_CARDS", value: 4 },
        { type: "GAIN_INK", value: 6 },
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description:
        "Draw 4 cards. Gain 6 ink. Apply 3 Vulnerable to ALL enemies. Exhaust.",
      effects: [
        { type: "DRAW_CARDS", value: 4 },
        { type: "GAIN_INK", value: 6 },
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
    characterId: "scribe",
  },
  {
    id: "sunbird_power",
    name: "Sunbird's Script",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description: "Gain 2 Strength. Gain 2 ink. Draw 1 card. Exhaust.",
    effects: [
      { type: "GAIN_STRENGTH", value: 2 },
      { type: "GAIN_INK", value: 2 },
      { type: "DRAW_CARDS", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Gain 3 Strength. Gain 2 ink. Draw 1 card. Exhaust.",
      effects: [
        { type: "GAIN_STRENGTH", value: 3 },
        { type: "GAIN_INK", value: 2 },
        { type: "DRAW_CARDS", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
    characterId: "scribe",
    isCollectible: false,
  },
  // =========================================================
  // AFRICAN — Bibliothécaire
  // =========================================================
  {
    id: "spider_web",
    name: "Web of Lore",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "COMMON",
    description:
      "Deal 3 damage to ALL enemies. Apply 1 Weak to ALL. Gain 1 Thorns per Weak on enemies.",
    effects: [
      { type: "DAMAGE", value: 3 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      {
        type: "APPLY_BUFF_PER_DEBUFF",
        value: 1,
        buff: "THORNS",
        scalingBuff: "WEAK",
      },
    ],
    inkedVariant: {
      description:
        "Deal 5 damage to ALL. Apply 2 Weak to ALL. Gain 1 Thorns per Weak on enemies.",
      effects: [
        { type: "DAMAGE", value: 5 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        {
          type: "APPLY_BUFF_PER_DEBUFF",
          value: 1,
          buff: "THORNS",
          scalingBuff: "WEAK",
        },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Deal 5 damage to ALL enemies. Apply 1 Weak to ALL. Gain 1 Thorns per Weak on enemies.",
      effects: [
        { type: "DAMAGE", value: 5 },
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
        {
          type: "APPLY_BUFF_PER_DEBUFF",
          value: 1,
          buff: "THORNS",
          scalingBuff: "WEAK",
        },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
    characterId: "bibliothecaire",
  },
  {
    id: "baobab_shield",
    name: "Baobab Codex",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Gain 7 block. Heal 2. Gain 1 Thorns.",
    effects: [
      { type: "BLOCK", value: 7 },
      { type: "HEAL", value: 2 },
      { type: "APPLY_BUFF", value: 1, buff: "THORNS" },
    ],
    inkedVariant: {
      description: "Gain 10 block. Heal 4. Gain 2 Thorns.",
      effects: [
        { type: "BLOCK", value: 10 },
        { type: "HEAL", value: 4 },
        { type: "APPLY_BUFF", value: 2, buff: "THORNS" },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description: "Gain 10 block. Heal 2. Gain 1 Thorns.",
      effects: [
        { type: "BLOCK", value: 10 },
        { type: "HEAL", value: 2 },
        { type: "APPLY_BUFF", value: 1, buff: "THORNS" },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
    characterId: "bibliothecaire",
  },
  {
    id: "healing_rhythm",
    name: "Keeper's Song",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Heal 5. Draw 1 card. Gain 1 ink. Gain 1 Strength.",
    effects: [
      { type: "HEAL", value: 5 },
      { type: "DRAW_CARDS", value: 1 },
      { type: "GAIN_INK", value: 1 },
      { type: "GAIN_STRENGTH", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Heal 7. Draw 1 card. Gain 1 ink. Gain 1 Strength.",
      effects: [
        { type: "HEAL", value: 7 },
        { type: "DRAW_CARDS", value: 1 },
        { type: "GAIN_INK", value: 1 },
        { type: "GAIN_STRENGTH", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
    characterId: "bibliothecaire",
  },
  {
    id: "oral_history",
    name: "Oral History",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description:
      "Deal 10 damage to ALL enemies. Apply 3 Vulnerable to ALL. Draw 1 card.",
    effects: [
      drawDamage(10),
      { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Deal 14 damage to ALL. Apply 4 Vulnerable to ALL. Draw 1 card.",
      effects: [
        drawDamage(14),
        { type: "APPLY_DEBUFF", value: 4, buff: "VULNERABLE", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
    characterId: "bibliothecaire",
  },
  {
    id: "trickster_lore",
    name: "Trickster Lore",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Gain 3 ink. Apply 3 Vulnerable to target.",
    effects: [
      { type: "GAIN_INK", value: 3 },
      { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
    ],
    inkedVariant: {
      description: "Gain 4 ink. Apply 4 Vulnerable to target.",
      effects: [
        { type: "GAIN_INK", value: 4 },
        { type: "APPLY_DEBUFF", value: 4, buff: "VULNERABLE", duration: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 4 ink. Apply 4 Vulnerable to target.",
      effects: [
        { type: "GAIN_INK", value: 4 },
        { type: "APPLY_DEBUFF", value: 4, buff: "VULNERABLE", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
    characterId: "bibliothecaire",
  },
  {
    id: "ancestor_archive",
    name: "Ancestor Archive",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description:
      "Draw 2 cards. Gain 1 energy. Apply 1 Vulnerable to ALL enemies. Exhaust.",
    effects: [
      { type: "DRAW_CARDS", value: 2 },
      { type: "GAIN_ENERGY", value: 1 },
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description:
        "Draw 3 cards. Gain 1 energy. Apply 2 Vulnerable to ALL enemies. Exhaust.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "GAIN_ENERGY", value: 1 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Draw 3 cards. Gain 1 energy. Apply 2 Vulnerable to ALL enemies. Exhaust.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "GAIN_ENERGY", value: 1 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "AFRICAN",
    characterId: "bibliothecaire",
  },
  {
    id: "cosmic_spider",
    name: "Anansi Codex",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description:
      "Once per turn, drawing or receiving a Status or a Curse grants 1 Strength and 1 Ink.",
    effects: [{ type: "STRENGTH_ON_CLOG", value: 1 }],
    inkedVariant: null,
    upgrade: {
      description:
        "Once per turn, drawing or receiving a Status or a Curse grants 2 Strength and 1 Ink.",
      effects: [{ type: "STRENGTH_ON_CLOG", value: 2 }],
    },
    isStarterCard: false,
    biome: "AFRICAN",
    characterId: "bibliothecaire",
  },

  // =========================================================
  // RUSSIAN — Bibliothécaire
  // =========================================================
  {
    id: "fur_binding",
    name: "Fur Binding",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gain 12 block. Discard 1 random card.",
    effects: [
      { type: "BLOCK", value: 12 },
      { type: "FORCE_DISCARD_RANDOM", value: 1 },
    ],
    inkedVariant: {
      description: "Gain 16 block. Discard 1 random card.",
      effects: [
        { type: "BLOCK", value: 16 },
        { type: "FORCE_DISCARD_RANDOM", value: 1 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 16 block. Discard 1 random card.",
      effects: [
        { type: "BLOCK", value: 16 },
        { type: "FORCE_DISCARD_RANDOM", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
    characterId: "bibliothecaire",
  },
  {
    id: "folk_curse",
    name: "Folk Curse",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "COMMON",
    description:
      "Apply 2 Weak to ALL enemies. Draw 2 cards. Discard 1 random card.",
    effects: [
      { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      { type: "DRAW_CARDS", value: 2 },
      { type: "FORCE_DISCARD_RANDOM", value: 1 },
    ],
    inkedVariant: {
      description:
        "Apply 3 Weak to ALL enemies. Draw 3 cards. Discard 1 random card.",
      effects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
        { type: "DRAW_CARDS", value: 3 },
        { type: "FORCE_DISCARD_RANDOM", value: 1 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Apply 2 Weak to ALL enemies. Draw 3 cards. Discard 1 random card.",
      effects: [
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        { type: "DRAW_CARDS", value: 3 },
        { type: "FORCE_DISCARD_RANDOM", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
    characterId: "bibliothecaire",
  },
  {
    id: "matryoshka_lore",
    name: "Matryoshka Lore",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description:
      "Draw 2 cards. Gain 1 ink. Discard 1 random card. If this card is randomly discarded, gain 1 energy and draw 1 card.",
    effects: [
      { type: "DRAW_CARDS", value: 2 },
      { type: "GAIN_INK", value: 1 },
      { type: "FORCE_DISCARD_RANDOM", value: 1 },
    ],
    onRandomDiscardEffects: [
      { type: "GAIN_ENERGY", value: 1 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Draw 3 cards. Gain 1 ink. Discard 1 random card. If this card is randomly discarded, gain 1 energy and draw 1 card.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "GAIN_INK", value: 1 },
        { type: "FORCE_DISCARD_RANDOM", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
    characterId: "bibliothecaire",
  },
  {
    id: "snowstorm_trap",
    name: "Snowstorm Trap",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description:
      "Deal 4 damage to ALL enemies. Apply 2 Vulnerable to ALL. Gain 1 Focus. Exhaust.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      { type: "GAIN_FOCUS", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description:
        "Deal 6 damage to ALL. Apply 3 Vulnerable to ALL. Gain 2 Focus. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "GAIN_FOCUS", value: 2 },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Deal 6 damage to ALL enemies. Apply 3 Vulnerable to ALL. Gain 1 Focus. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "GAIN_FOCUS", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
    characterId: "bibliothecaire",
  },
  {
    id: "leshy_ward",
    name: "Leshy Ward",
    type: "SKILL",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Gain 16 block. Heal 6. Gain 4 block per Weak on enemies.",
    effects: [
      { type: "BLOCK", value: 16 },
      { type: "HEAL", value: 6 },
      { type: "BLOCK_PER_DEBUFF", value: 4, buff: "WEAK" },
    ],
    inkedVariant: {
      description: "Gain 20 block. Heal 10. Gain 5 block per Weak on enemies.",
      effects: [
        { type: "BLOCK", value: 20 },
        { type: "HEAL", value: 10 },
        { type: "BLOCK_PER_DEBUFF", value: 5, buff: "WEAK" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 21 block. Heal 8. Gain 4 block per Weak on enemies.",
      effects: [
        { type: "BLOCK", value: 21 },
        { type: "HEAL", value: 8 },
        { type: "BLOCK_PER_DEBUFF", value: 4, buff: "WEAK" },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
    characterId: "bibliothecaire",
  },
  {
    id: "zhar_ptitsa",
    name: "Zhar-Ptitsa",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description: "Gain 3 ink. Apply 2 Vulnerable to ALL enemies.",
    effects: [
      { type: "GAIN_INK", value: 3 },
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Gain 3 ink. Apply 3 Vulnerable to ALL enemies.",
      effects: [
        { type: "GAIN_INK", value: 3 },
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  {
    id: "folklore_archive",
    name: "Folklore Archive",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description: "Draw 2 cards. Gain 1 energy. Gain 2 Focus. Exhaust.",
    effects: [
      { type: "DRAW_CARDS", value: 2 },
      { type: "GAIN_ENERGY", value: 1 },
      { type: "GAIN_FOCUS", value: 2 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description: "Draw 3 cards. Gain 1 energy. Gain 3 Focus. Exhaust.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "GAIN_ENERGY", value: 1 },
        { type: "GAIN_FOCUS", value: 3 },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Draw 3 cards. Gain 1 energy. Gain 2 Focus. Exhaust.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "GAIN_ENERGY", value: 1 },
        { type: "GAIN_FOCUS", value: 2 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  {
    id: "frost_witch",
    name: "Frost Witch",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description:
      "Apply 1 Weak to ALL enemies. At the start of each turn, apply 1 Weak to ALL enemies, then gain 1 Thorns per Weak enemy.",
    effects: [
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      { type: "FROST_EACH_TURN", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Apply 1 Weak to ALL enemies. At the start of each turn, apply 1 Weak to ALL enemies, then gain 2 Thorns per Weak enemy.",
      effects: [
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
        { type: "FROST_EACH_TURN", value: 2 },
      ],
    },
    isStarterCard: false,
    biome: "RUSSIAN",
    characterId: "bibliothecaire",
  },

  // =========================================================
  // CELTIC — Bibliothécaire
  // =========================================================
  {
    id: "herb_lore",
    name: "Herb Lore",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Heal 6. Apply 1 Weak to target. Draw 1 card.",
    effects: [
      { type: "HEAL", value: 6 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: {
      description: "Heal 9. Apply 2 Weak to target. Draw 2 cards.",
      effects: [
        { type: "HEAL", value: 9 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        { type: "DRAW_CARDS", value: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Heal 9. Apply 1 Weak to target. Draw 1 card.",
      effects: [
        { type: "HEAL", value: 9 },
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
    characterId: "bibliothecaire",
  },
  {
    id: "fairy_veil",
    name: "Fairy Veil",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gain 6 block. Gain 2 Thorns.",
    effects: [
      { type: "BLOCK", value: 6 },
      { type: "APPLY_BUFF", value: 2, buff: "THORNS" },
    ],
    inkedVariant: {
      description: "Gain 9 block. Gain 3 Thorns.",
      effects: [
        { type: "BLOCK", value: 9 },
        { type: "APPLY_BUFF", value: 3, buff: "THORNS" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 9 block. Gain 3 Thorns.",
      effects: [
        { type: "BLOCK", value: 9 },
        { type: "APPLY_BUFF", value: 3, buff: "THORNS" },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
    characterId: "bibliothecaire",
  },
  {
    id: "morrigan_curse",
    name: "Morrigan Curse",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description:
      "Deal 4 damage to ALL enemies. Apply 2 Vulnerable to ALL. Heal 3.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      { type: "HEAL", value: 3 },
    ],
    inkedVariant: {
      description: "Deal 6 damage to ALL. Apply 3 Vulnerable to ALL. Heal 5.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "HEAL", value: 5 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 6 damage to ALL. Apply 2 Vulnerable to ALL. Heal 3.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
        { type: "HEAL", value: 3 },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  {
    id: "cauldron_lore",
    name: "Cauldron Lore",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Heal 3. Gain 1 ink. Apply 2 Poison to target. Draw 1 card.",
    effects: [
      { type: "HEAL", value: 3 },
      { type: "GAIN_INK", value: 1 },
      { type: "APPLY_DEBUFF", value: 2, buff: "POISON" },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Heal 5. Gain 1 ink. Apply 3 Poison to target. Draw 1 card.",
      effects: [
        { type: "HEAL", value: 5 },
        { type: "GAIN_INK", value: 1 },
        { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
    characterId: "bibliothecaire",
  },
  {
    id: "selkie_song",
    name: "Selkie Song",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Heal 4. Draw 2 cards. Gain 2 Thorns.",
    effects: [
      { type: "HEAL", value: 4 },
      { type: "DRAW_CARDS", value: 2 },
      { type: "APPLY_BUFF", value: 2, buff: "THORNS" },
    ],
    inkedVariant: {
      description: "Heal 6. Draw 3 cards. Gain 3 Thorns.",
      effects: [
        { type: "HEAL", value: 6 },
        { type: "DRAW_CARDS", value: 3 },
        { type: "APPLY_BUFF", value: 3, buff: "THORNS" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Heal 6. Draw 2 cards. Gain 2 Thorns.",
      effects: [
        { type: "HEAL", value: 6 },
        { type: "DRAW_CARDS", value: 2 },
        { type: "APPLY_BUFF", value: 2, buff: "THORNS" },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
    characterId: "bibliothecaire",
  },
  {
    id: "ancient_manuscript",
    name: "Ancient Manuscript",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description:
      "Deal 4 damage to ALL enemies. Apply 2 Vulnerable to ALL. Gain 1 ink.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      { type: "GAIN_INK", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Deal 6 damage to ALL. Apply 2 Vulnerable to ALL. Gain 1 ink.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
        { type: "GAIN_INK", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  {
    id: "world_tree",
    name: "World Tree",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description: "Gain 2 Strength. Heal 6. Gain 2 ink. Exhaust.",
    effects: [
      { type: "GAIN_STRENGTH", value: 2 },
      { type: "HEAL", value: 6 },
      { type: "GAIN_INK", value: 2 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Gain 3 Strength. Heal 6. Gain 2 ink. Exhaust.",
      effects: [
        { type: "GAIN_STRENGTH", value: 3 },
        { type: "HEAL", value: 6 },
        { type: "GAIN_INK", value: 2 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "CELTIC",
    characterId: "bibliothecaire",
    isCollectible: false,
  },

  // =========================================================
  // AZTEC — Bibliothécaire
  // =========================================================
  {
    id: "calendric_ward",
    name: "Calendric Ward",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description:
      "Gain 6 block. Draw 1 card. Gain 2 block per Vulnerable on enemies.",
    effects: [
      { type: "BLOCK", value: 6 },
      { type: "DRAW_CARDS", value: 1 },
      { type: "BLOCK_PER_DEBUFF", value: 2, buff: "VULNERABLE" },
    ],
    inkedVariant: {
      description:
        "Gain 8 block. Draw 2 cards. Gain 3 block per Vulnerable on enemies.",
      effects: [
        { type: "BLOCK", value: 8 },
        { type: "DRAW_CARDS", value: 2 },
        { type: "BLOCK_PER_DEBUFF", value: 3, buff: "VULNERABLE" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Gain 9 block. Draw 1 card. Gain 2 block per Vulnerable on enemies.",
      effects: [
        { type: "BLOCK", value: 9 },
        { type: "DRAW_CARDS", value: 1 },
        { type: "BLOCK_PER_DEBUFF", value: 2, buff: "VULNERABLE" },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
    characterId: "bibliothecaire",
  },
  {
    id: "poison_herb",
    name: "Sacred Herb",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Apply 3 Poison to target.",
    effects: [{ type: "APPLY_DEBUFF", value: 3, buff: "POISON" }],
    inkedVariant: {
      description: "Apply 5 Poison to target.",
      effects: [{ type: "APPLY_DEBUFF", value: 5, buff: "POISON" }],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Apply 5 Poison to target.",
      effects: [{ type: "APPLY_DEBUFF", value: 5, buff: "POISON" }],
    },
    isStarterCard: false,
    biome: "AZTEC",
    characterId: "bibliothecaire",
  },
  {
    id: "star_chart",
    name: "Star Chart",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description:
      "Gain 1 Ink and 6 Block. Alternate Attack and Skill to gain 1 more Ink; every third beat draws a card and grants 1 Energy.",
    effects: [
      { type: "GAIN_INK", value: 1 },
      { type: "BLOCK", value: 6 },
      { type: "RHYTHM_REWARD", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Gain 1 Ink and 8 Block. Alternate Attack and Skill to gain 1 more Ink; every third beat draws a card and grants 1 Energy.",
      effects: [
        { type: "GAIN_INK", value: 1 },
        { type: "BLOCK", value: 8 },
        { type: "RHYTHM_REWARD", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
    characterId: "bibliothecaire",
  },
  {
    id: "quetzal_shield",
    name: "Quetzal Shield",
    type: "SKILL",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description: "Gain 14 block. Gain 4 ink. Apply 3 Weak to ALL enemies.",
    effects: [
      { type: "BLOCK", value: 14 },
      { type: "GAIN_INK", value: 4 },
      { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
    ],
    inkedVariant: {
      description: "Gain 20 block. Gain 5 ink. Apply 4 Weak to ALL enemies.",
      effects: [
        { type: "BLOCK", value: 20 },
        { type: "GAIN_INK", value: 5 },
        { type: "APPLY_DEBUFF", value: 4, buff: "WEAK", duration: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 19 block. Gain 4 ink. Apply 4 Weak to ALL enemies.",
      effects: [
        { type: "BLOCK", value: 19 },
        { type: "GAIN_INK", value: 4 },
        { type: "APPLY_DEBUFF", value: 4, buff: "WEAK", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
    characterId: "bibliothecaire",
  },
  {
    id: "temple_archive",
    name: "Temple Archive",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Draw 2 cards. Heal 4. Upgrade 1 random card in hand.",
    effects: [
      { type: "DRAW_CARDS", value: 2 },
      { type: "HEAL", value: 4 },
      { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
    ],
    inkedVariant: {
      description: "Draw 3 cards. Heal 5. Upgrade 1 random card in hand.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "HEAL", value: 5 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      ],
      inkMarkCost: 2,
      upgradedDescription:
        "Draw 3 cards. Heal 6. Upgrade 1 random card in hand.",
      upgradedEffects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "HEAL", value: 6 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      ],
    },
    upgrade: {
      description: "Draw 3 cards. Heal 4. Upgrade 1 random card in hand.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "HEAL", value: 4 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
    characterId: "bibliothecaire",
  },
  {
    id: "obsidian_ward",
    name: "Obsidian Curse",
    type: "ATTACK",
    energyCost: 3,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description:
      "Deal 18 damage to ALL enemies. Apply 3 Poison to ALL enemies.",
    effects: [
      drawDamage(18),
      { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
    ],
    inkedVariant: {
      description:
        "Deal 25 damage to ALL enemies. Apply 4 Poison to ALL enemies.",
      effects: [
        drawDamage(25),
        { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description:
        "Deal 23 damage to ALL enemies. Apply 4 Poison to ALL enemies.",
      effects: [
        drawDamage(23),
        { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
    characterId: "bibliothecaire",
  },
  {
    id: "feathered_serpent",
    name: "Feathered Serpent",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description: "Apply 2 Vulnerable to ALL enemies. Gain 3 ink. Exhaust.",
    effects: [
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      { type: "GAIN_INK", value: 3 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Apply 3 Vulnerable to ALL enemies. Gain 3 ink. Exhaust.",
      effects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "GAIN_INK", value: 3 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "AZTEC",
    characterId: "bibliothecaire",
    isCollectible: false,
  },

  // =========================================================
  // LOVECRAFTIAN — Bibliothécaire
  // =========================================================
  {
    id: "sealed_tome",
    name: "Sealed Tome",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description:
      "Gain 7 block. Gain 1 Focus. Add 1 Dazed to your discard pile. Exhaust.",
    effects: [
      { type: "BLOCK", value: 7 },
      { type: "GAIN_FOCUS", value: 1 },
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description:
        "Gain 10 block. Gain 2 Focus. Add 1 Dazed to your discard pile. Exhaust.",
      effects: [
        { type: "BLOCK", value: 10 },
        { type: "GAIN_FOCUS", value: 2 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Gain 11 block. Gain 1 Focus. Add 1 Dazed to your discard pile. Exhaust.",
      effects: [
        { type: "BLOCK", value: 11 },
        { type: "GAIN_FOCUS", value: 1 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
    characterId: "bibliothecaire",
  },
  {
    id: "library_horror",
    name: "Library Horror",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "COMMON",
    description:
      "Deal 4 damage to ALL enemies. Apply 2 Weak to ALL. Add 1 Dazed to your discard pile.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
    ],
    inkedVariant: {
      description:
        "Deal 6 damage to ALL. Apply 2 Weak to ALL. Add 1 Dazed to your discard pile.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Deal 6 damage to ALL. Apply 2 Weak to ALL. Add 1 Dazed to your discard pile.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  {
    id: "readers_pact",
    name: "Reader's Pact",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Gain 3 ink. Gain 1 energy. Exhaust.",
    effects: [
      { type: "GAIN_INK", value: 3 },
      { type: "GAIN_ENERGY", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description: "Gain 4 ink. Gain 2 energy. Exhaust.",
      effects: [
        { type: "GAIN_INK", value: 4 },
        { type: "GAIN_ENERGY", value: 2 },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 4 ink. Gain 1 energy. Exhaust.",
      effects: [
        { type: "GAIN_INK", value: 4 },
        { type: "GAIN_ENERGY", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
    characterId: "bibliothecaire",
  },
  {
    id: "forbidden_index",
    name: "Forbidden Index",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description:
      "Draw 2 cards. Apply 1 Vulnerable to ALL enemies. Add 1 Dazed to your discard pile.",
    effects: [
      { type: "DRAW_CARDS", value: 2 },
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Draw 2 cards. Apply 2 Vulnerable to ALL enemies. Add 1 Dazed to your discard pile.",
      effects: [
        { type: "DRAW_CARDS", value: 2 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  {
    id: "void_librarian",
    name: "Void Librarian",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description:
      "Gain 2 ink. Apply 2 Vulnerable to target. Gain 1 Focus. Add 1 Dazed to your discard pile. Exhaust.",
    effects: [
      { type: "GAIN_INK", value: 2 },
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      { type: "GAIN_FOCUS", value: 1 },
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Gain 2 ink. Apply 3 Vulnerable to target. Gain 1 Focus. Add 1 Dazed to your discard pile. Exhaust.",
      effects: [
        { type: "GAIN_INK", value: 2 },
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "GAIN_FOCUS", value: 1 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  {
    id: "necronomicon_page",
    name: "Necronomicon Page",
    type: "ATTACK",
    energyCost: 4,
    costReduction: { per: "ARCHIVE_MOVE", step: 1 },
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description:
      "Deal 26 damage to ALL enemies. Apply 3 Vulnerable to ALL enemies.",
    effects: [
      { type: "DAMAGE", value: 26 },
      { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
    ],
    inkedVariant: {
      description:
        "Deal 35 damage to ALL enemies. Apply 4 Vulnerable to ALL enemies.",
      effects: [
        { type: "DAMAGE", value: 35 },
        { type: "APPLY_DEBUFF", value: 4, buff: "VULNERABLE", duration: 2 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description:
        "Deal 33 damage to ALL enemies. Apply 3 Vulnerable to ALL enemies.",
      effects: [
        { type: "DAMAGE", value: 33 },
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
    characterId: "bibliothecaire",
  },
  {
    id: "cosmic_archive",
    name: "Cosmic Archive",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description: "Once per turn, archiving a card grants 4 Block and 1 Focus.",
    effects: [{ type: "ARCHIVE_REWARD", value: 4 }],
    inkedVariant: null,
    upgrade: {
      description:
        "Once per turn, archiving a card grants 6 Block and 1 Focus.",
      effects: [{ type: "ARCHIVE_REWARD", value: 6 }],
    },
    isStarterCard: false,
    biome: "LOVECRAFTIAN",
    characterId: "bibliothecaire",
  },

  // =========================================================
  // EGYPTIAN — Bibliothécaire
  // =========================================================
  {
    id: "death_scroll",
    name: "Death Scroll",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description:
      "Deal 3 damage. Apply 2 Poison. Deal 1 damage per Poison on target.",
    effects: [
      { type: "DAMAGE", value: 3 },
      { type: "APPLY_DEBUFF", value: 2, buff: "POISON" },
      { type: "DAMAGE_PER_DEBUFF", value: 1, buff: "POISON" },
    ],
    inkedVariant: {
      description:
        "Deal 5 damage. Apply 3 Poison. Deal 2 damage per Poison on target.",
      effects: [
        { type: "DAMAGE", value: 5 },
        { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
        { type: "DAMAGE_PER_DEBUFF", value: 2, buff: "POISON" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Deal 5 damage. Apply 3 Poison. Deal 1 damage per Poison on target.",
      effects: [
        { type: "DAMAGE", value: 5 },
        { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
        { type: "DAMAGE_PER_DEBUFF", value: 1, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    characterId: "bibliothecaire",
  },
  {
    id: "mummy_ward",
    name: "Mummy Ward",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "COMMON",
    description:
      "Apply 2 Weak to ALL enemies. Apply 1 Vulnerable to ALL enemies.",
    effects: [
      { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
    ],
    inkedVariant: {
      description:
        "Apply 2 Weak to ALL enemies. Apply 2 Vulnerable to ALL enemies.",
      effects: [
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Apply 3 Weak to ALL enemies. Apply 1 Vulnerable to ALL enemies.",
      effects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
        { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    characterId: "bibliothecaire",
  },
  {
    id: "plague_of_words",
    name: "Plague of Words",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description: "Deal 9 damage to ALL enemies. Apply 6 Poison to ALL enemies.",
    effects: [
      { type: "DAMAGE", value: 9 },
      { type: "APPLY_DEBUFF", value: 6, buff: "POISON" },
    ],
    inkedVariant: {
      description:
        "Deal 13 damage to ALL enemies. Apply 9 Poison to ALL enemies.",
      effects: [
        { type: "DAMAGE", value: 13 },
        { type: "APPLY_DEBUFF", value: 9, buff: "POISON" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Deal 13 damage to ALL enemies. Apply 8 Poison to ALL enemies.",
      effects: [
        { type: "DAMAGE", value: 13 },
        { type: "APPLY_DEBUFF", value: 8, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    characterId: "bibliothecaire",
  },
  {
    id: "osiris_archive",
    name: "Osiris Archive",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Draw 2 cards. Heal 3. Gain 1 ink. Exhaust.",
    effects: [
      { type: "DRAW_CARDS", value: 2 },
      { type: "HEAL", value: 3 },
      { type: "GAIN_INK", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Draw 3 cards. Heal 3. Gain 1 ink. Exhaust.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "HEAL", value: 3 },
        { type: "GAIN_INK", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    characterId: "bibliothecaire",
  },
  {
    id: "funerary_rite",
    name: "Funerary Rite",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Heal 5. Apply 2 Vulnerable to target. Draw 1 card.",
    effects: [
      { type: "HEAL", value: 5 },
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description: "Heal 8. Apply 2 Vulnerable to target. Draw 1 card.",
      effects: [
        { type: "HEAL", value: 8 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    characterId: "bibliothecaire",
  },
  {
    id: "desert_wisdom",
    name: "Desert Papyrus",
    type: "SKILL",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description:
      "Gain 14 block. Heal 6. Gain 4 block per Vulnerable on enemies.",
    effects: [
      { type: "BLOCK", value: 14 },
      { type: "HEAL", value: 6 },
      { type: "BLOCK_PER_DEBUFF", value: 4, buff: "VULNERABLE" },
    ],
    inkedVariant: {
      description:
        "Gain 18 block. Heal 10. Gain 5 block per Vulnerable on enemies.",
      effects: [
        { type: "BLOCK", value: 18 },
        { type: "HEAL", value: 10 },
        { type: "BLOCK_PER_DEBUFF", value: 5, buff: "VULNERABLE" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Gain 19 block. Heal 8. Gain 4 block per Vulnerable on enemies.",
      effects: [
        { type: "BLOCK", value: 19 },
        { type: "HEAL", value: 8 },
        { type: "BLOCK_PER_DEBUFF", value: 4, buff: "VULNERABLE" },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    characterId: "bibliothecaire",
  },
  {
    id: "embalmed_tome",
    name: "Embalmed Tome",
    type: "SKILL",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description:
      "Gain 8 ink. Draw 3 cards. Apply 2 Weak to ALL enemies. Exhaust.",
    effects: [
      { type: "GAIN_INK", value: 8 },
      { type: "DRAW_CARDS", value: 3 },
      { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description:
        "Gain 9 ink. Draw 4 cards. Apply 3 Weak to ALL enemies. Exhaust.",
      effects: [
        { type: "GAIN_INK", value: 9 },
        { type: "DRAW_CARDS", value: 4 },
        { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Gain 9 ink. Draw 4 cards. Apply 3 Weak to ALL enemies. Exhaust.",
      effects: [
        { type: "GAIN_INK", value: 9 },
        { type: "DRAW_CARDS", value: 4 },
        { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    characterId: "bibliothecaire",
  },
  {
    id: "book_of_the_dead",
    name: "Book of the Dead",
    type: "SKILL",
    energyCost: 0,
    inkCost: 2,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description:
      "Draw 1 card. Gain 2 Strength. Apply 2 Vulnerable to ALL enemies. Exhaust.",
    effects: [
      { type: "DRAW_CARDS", value: 1 },
      { type: "GAIN_STRENGTH", value: 2 },
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Draw 1 card. Gain 2 Strength. Apply 3 Vulnerable to ALL enemies. Exhaust.",
      effects: [
        { type: "DRAW_CARDS", value: 1 },
        { type: "GAIN_STRENGTH", value: 2 },
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "EXHAUST", value: 0 },
        { type: "EMPTY_DRAW_PILE_BLOCK", value: 14 },
      ],
    },
    isStarterCard: false,
    biome: "EGYPTIAN",
    characterId: "bibliothecaire",
  },

  // =========================================================
  // GREEK — Bibliothécaire
  // =========================================================
  {
    id: "oracle_scroll",
    name: "Oracle Scroll",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Draw 2 cards. Apply 1 Weak to target.",
    effects: [
      { type: "DRAW_CARDS", value: 2 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
    ],
    inkedVariant: {
      description: "Draw 3 cards. Apply 2 Weak to target.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Draw 2 cards. Apply 3 Weak to target.",
      effects: [
        { type: "DRAW_CARDS", value: 2 },
        { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
    characterId: "bibliothecaire",
  },
  {
    id: "shield_of_athena",
    name: "Shield of Athena",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gain 5 block. Gain 2 block per Vulnerable on enemies.",
    effects: [
      { type: "BLOCK", value: 5 },
      { type: "BLOCK_PER_DEBUFF", value: 2, buff: "VULNERABLE" },
    ],
    inkedVariant: {
      description: "Gain 7 block. Gain 3 block per Vulnerable on enemies.",
      effects: [
        { type: "BLOCK", value: 7 },
        { type: "BLOCK_PER_DEBUFF", value: 3, buff: "VULNERABLE" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 7 block. Gain 2 block per Vulnerable on enemies.",
      effects: [
        { type: "BLOCK", value: 7 },
        { type: "BLOCK_PER_DEBUFF", value: 2, buff: "VULNERABLE" },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  defineCard({
    id: "sphinx_riddle",
    name: "Sphinx Riddle",
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    rarity: "UNCOMMON",
    biome: "GREEK",
    characterId: "bibliothecaire",
    description:
      "Draw 1 card. An Attack: apply 2 Vulnerable to ALL enemies. A Skill: gain 8 block. A Power: gain 1 Energy.",
    effects: [
      { type: "DRAW_AND_READ", value: 1 },
      { type: "VULNERABLE_IF_ATTACK_READ", value: 2 },
      { type: "BLOCK_IF_SKILL_READ", value: 8 },
      { type: "ENERGY_IF_POWER_READ", value: 1 },
    ],
    a: {
      description:
        "Draw 1 card. An Attack: apply 3 Vulnerable to ALL enemies. A Skill: gain 12 block. A Power: gain 2 Energy.",
      effects: [
        { type: "DRAW_AND_READ", value: 1 },
        { type: "VULNERABLE_IF_ATTACK_READ", value: 3 },
        { type: "BLOCK_IF_SKILL_READ", value: 12 },
        { type: "ENERGY_IF_POWER_READ", value: 2 },
      ],
    },
    b: {
      description:
        "Draw 1 card. An Attack: apply 2 Vulnerable to ALL enemies. A Skill: gain 10 block. A Power: gain 1 Energy. Draw 1 more card.",
      effects: [
        { type: "DRAW_AND_READ", value: 1 },
        { type: "VULNERABLE_IF_ATTACK_READ", value: 2 },
        { type: "BLOCK_IF_SKILL_READ", value: 10 },
        { type: "ENERGY_IF_POWER_READ", value: 1 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
  }),
  {
    id: "apollos_archive",
    name: "Apollo's Archive",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Deal 6 damage. Gain 1 energy. Gain 1 ink.",
    effects: [
      archiveDamage(6),
      { type: "GAIN_ENERGY", value: 1 },
      { type: "GAIN_INK", value: 1 },
    ],
    inkedVariant: {
      description: "Deal 8 damage. Gain 1 energy. Gain 2 ink.",
      effects: [
        archiveDamage(8),
        { type: "GAIN_ENERGY", value: 1 },
        { type: "GAIN_INK", value: 2 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Deal 9 damage. Gain 1 energy. Gain 1 ink.",
      effects: [
        archiveDamage(9),
        { type: "GAIN_ENERGY", value: 1 },
        { type: "GAIN_INK", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
    characterId: "bibliothecaire",
  },
  {
    id: "labyrinth_trap",
    name: "Labyrinth Trap",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description:
      "Deal 4 damage to ALL enemies. Apply 2 Weak to ALL. Gain 5 Block.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      { type: "BLOCK", value: 5 },
    ],
    inkedVariant: {
      description: "Deal 6 damage to ALL. Apply 2 Weak to ALL. Gain 8 Block.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        { type: "BLOCK", value: 8 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Deal 6 damage to ALL enemies. Apply 2 Weak to ALL. Gain 7 Block.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        { type: "BLOCK", value: 7 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
    characterId: "bibliothecaire",
  },
  {
    id: "pythian_codex",
    name: "Pythian Codex",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    description:
      "Deal 4 damage per current Ink to target. Upgrade 1 random card in hand. Drain all Ink. Exhaust.",
    effects: [
      { type: "DAMAGE_PER_CURRENT_INK", value: 4 },
      { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Deal 5 damage per current Ink to target. Upgrade 1 random card in hand. Drain all Ink. Exhaust.",
      effects: [
        { type: "DAMAGE_PER_CURRENT_INK", value: 5 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
    characterId: "bibliothecaire",
  },
  {
    id: "fates_decree",
    name: "Fate's Decree",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description:
      "Deal 3 damage to ALL enemies. Deal 3 damage per Vulnerable on enemies. Exhaust.",
    effects: [
      { type: "DAMAGE", value: 3 },
      { type: "DAMAGE_PER_DEBUFF", value: 3, buff: "VULNERABLE" },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Deal 5 damage to ALL enemies. Deal 4 damage per Vulnerable on enemies. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 5 },
        { type: "DAMAGE_PER_DEBUFF", value: 4, buff: "VULNERABLE" },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "GREEK",
    characterId: "bibliothecaire",
  },

  // =========================================================
  // VIKING — Bibliothécaire
  // =========================================================
  {
    id: "nordic_treatise",
    name: "Nordic Treatise",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gain 5 block. Draw 1 card. Gain 1 Focus. Exhaust.",
    effects: [
      { type: "BLOCK", value: 5 },
      { type: "DRAW_CARDS", value: 1 },
      { type: "GAIN_FOCUS", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description: "Gain 7 block. Draw 2 cards. Gain 1 Focus. Exhaust.",
      effects: [
        { type: "BLOCK", value: 7 },
        { type: "DRAW_CARDS", value: 2 },
        { type: "GAIN_FOCUS", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gain 8 block. Draw 1 card. Gain 1 Focus. Exhaust.",
      effects: [
        { type: "BLOCK", value: 8 },
        { type: "DRAW_CARDS", value: 1 },
        { type: "GAIN_FOCUS", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
    characterId: "bibliothecaire",
  },
  {
    id: "rune_curse",
    name: "Rune Curse",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "UNCOMMON",
    description: "Apply 2 Weak to ALL enemies. Apply 2 Poison to ALL enemies.",
    effects: [
      { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      { type: "APPLY_DEBUFF", value: 2, buff: "POISON" },
    ],
    inkedVariant: {
      description:
        "Apply 3 Weak to ALL enemies. Apply 3 Poison to ALL enemies.",
      effects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
        { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
      ],
      inkMarkCost: 2,
      upgradedDescription:
        "Apply 3 Weak to ALL enemies. Apply 4 Poison to ALL enemies.",
      upgradedEffects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
        { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
      ],
    },
    upgrade: {
      description:
        "Apply 2 Weak to ALL enemies. Apply 3 Poison to ALL enemies.",
      effects: [
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
    characterId: "bibliothecaire",
  },
  {
    id: "saga_archive",
    name: "Saga Archive",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Draw 2 cards. Gain 1 energy. Gain 1 Strength. Exhaust.",
    effects: [
      { type: "DRAW_CARDS", value: 2 },
      { type: "GAIN_ENERGY", value: 1 },
      { type: "GAIN_STRENGTH", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: {
      description: "Draw 3 cards. Gain 2 energy. Gain 1 Strength. Exhaust.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "GAIN_ENERGY", value: 2 },
        { type: "GAIN_STRENGTH", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Draw 3 cards. Gain 1 energy. Gain 1 Strength. Exhaust.",
      effects: [
        { type: "DRAW_CARDS", value: 3 },
        { type: "GAIN_ENERGY", value: 1 },
        { type: "GAIN_STRENGTH", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  {
    id: "norn_prophecy",
    name: "Norn Prophecy",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description:
      "Gain 2 ink. Apply 2 Vulnerable to target. Draw 1 card. Gain 1 Focus.",
    effects: [
      { type: "GAIN_INK", value: 2 },
      { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
      { type: "DRAW_CARDS", value: 1 },
      { type: "GAIN_FOCUS", value: 1 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Gain 2 ink. Apply 3 Vulnerable to target. Draw 1 card. Gain 1 Focus.",
      effects: [
        { type: "GAIN_INK", value: 2 },
        { type: "APPLY_DEBUFF", value: 3, buff: "VULNERABLE", duration: 2 },
        { type: "DRAW_CARDS", value: 1 },
        { type: "GAIN_FOCUS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  {
    id: "ancient_ward",
    name: "Ancient Ward",
    type: "SKILL",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Gain 14 block. Draw 1 card.",
    effects: [
      { type: "BLOCK", value: 14 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: {
      description: "Gain 18 block. Draw 2 cards.",
      effects: [
        { type: "BLOCK", value: 18 },
        { type: "DRAW_CARDS", value: 2 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description: "Gain 19 block. Draw 1 card.",
      effects: [
        { type: "BLOCK", value: 19 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
    characterId: "bibliothecaire",
  },
  {
    id: "saga_keeper",
    name: "Saga Keeper",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description: "Exhausting a card grants 1 Strength, up to 1 times per turn.",
    effects: [{ type: "STRENGTH_ON_EXHAUST", value: 1 }],
    inkedVariant: null,
    upgrade: {
      description:
        "Exhausting a card grants 1 Strength, up to 2 times per turn.",
      effects: [{ type: "STRENGTH_ON_EXHAUST", value: 2 }],
    },
    isStarterCard: false,
    biome: "VIKING",
    characterId: "bibliothecaire",
  },
  {
    id: "valhalla_codex",
    name: "Valhalla Codex",
    type: "POWER",
    energyCost: 2,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description:
      "Gain 2 Strength. Apply 2 Weak to ALL enemies. Gain 2 ink. Exhaust.",
    effects: [
      { type: "GAIN_STRENGTH", value: 2 },
      { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      { type: "GAIN_INK", value: 2 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: {
      description:
        "Gain 2 Strength. Apply 3 Weak to ALL enemies. Gain 2 ink. Exhaust.",
      effects: [
        { type: "GAIN_STRENGTH", value: 2 },
        { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
        { type: "GAIN_INK", value: 2 },
        { type: "EXHAUST", value: 0 },
      ],
    },
    isStarterCard: false,
    biome: "VIKING",
    characterId: "bibliothecaire",
    isCollectible: false,
  },
  {
    id: "eagle_knight_sun_dive",
    name: "Sun Dive",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description:
      "Deal 8 damage. Add Solar Ascent to your discard pile. Exhaust.",
    effects: [
      { type: "DAMAGE", value: 8 },
      {
        type: "ADD_CARD_TO_DISCARD",
        value: 1,
        cardId: "eagle_knight_solar_ascent",
      },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: null,
    isStarterCard: false,
    isCollectible: false,
    biome: "AZTEC",
  },
  {
    id: "eagle_knight_solar_ascent",
    name: "Solar Ascent",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description:
      "Deal 11 damage. Add Solar Verdict to your discard pile. Exhaust.",
    effects: [
      { type: "DAMAGE", value: 11 },
      {
        type: "ADD_CARD_TO_DISCARD",
        value: 1,
        cardId: "eagle_knight_solar_verdict",
      },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: null,
    isStarterCard: false,
    isCollectible: false,
    biome: "AZTEC",
  },
  {
    id: "eagle_knight_solar_verdict",
    name: "Solar Verdict",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    description: "Deal 14 damage. Apply 5 Bleed. Exhaust.",
    effects: [
      { type: "DAMAGE", value: 14 },
      { type: "APPLY_DEBUFF", value: 5, buff: "BLEED", duration: 5 },
      { type: "EXHAUST", value: 0 },
    ],
    inkedVariant: null,
    upgrade: null,
    isStarterCard: false,
    isCollectible: false,
    biome: "AZTEC",
  },

  // Added to the draw pile by Koschei's Herald, for the time of the fight.
  {
    id: "herald_soul",
    name: "Herald's Soul",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "STARTER",
    description: "Exhaust.",
    effects: [{ type: "EXHAUST", value: 0 }],
    inkedVariant: null,
    upgrade: {
      energyCost: 0,
      description: "Exhaust.",
      effects: [{ type: "EXHAUST", value: 0 }],
    },
    isStarterCard: false,
    isCollectible: false,
    biome: "RUSSIAN",
  },

  // =========================================================
  // Status / Curse cards (non-collectible, non-upgradeable)
  // =========================================================
  {
    id: "dazed",
    name: "Dazed",
    type: "STATUS",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "STARTER",
    description: "Unplayable. Exhaust at end of turn.",
    effects: [],
    inkedVariant: null,
    upgrade: null,
    isStarterCard: false,
    isCollectible: false,
    isStatusCard: true,
    biome: "LIBRARY",
  },
  {
    id: "ink_burn",
    name: "Ink Burn",
    type: "STATUS",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "STARTER",
    description: "Unplayable. When drawn, lose 1 Ink.",
    effects: [],
    inkedVariant: null,
    upgrade: null,
    isStarterCard: false,
    isCollectible: false,
    isStatusCard: true,
    biome: "LIBRARY",
  },
  {
    id: "torn_index",
    name: "Torn Index",
    type: "STATUS",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "STARTER",
    description:
      "Unplayable. When drawn, freeze the next card you draw this turn.",
    effects: [],
    inkedVariant: null,
    upgrade: null,
    isStarterCard: false,
    isCollectible: false,
    isStatusCard: true,
    biome: "LIBRARY",
  },
  {
    id: "smudged_lens",
    name: "Smudged Lens",
    type: "STATUS",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "STARTER",
    description: "Unplayable. When drawn, draw 1 fewer card next turn.",
    effects: [],
    inkedVariant: null,
    upgrade: null,
    isStarterCard: false,
    isCollectible: false,
    isStatusCard: true,
    biome: "LIBRARY",
  },
  {
    id: "hexed_parchment",
    name: "Hexed Parchment",
    type: "CURSE",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "STARTER",
    description: "Unplayable. When drawn, your cards cost 1 more this turn.",
    effects: [],
    inkedVariant: null,
    upgrade: null,
    isStarterCard: false,
    isCollectible: false,
    isCurseCard: true,
    biome: "LIBRARY",
  },
  {
    id: "haunting_regret",
    name: "Haunting Regret",
    type: "CURSE",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "STARTER",
    description:
      "Unplayable. When drawn, the next card you draw this turn goes to discard.",
    effects: [],
    inkedVariant: null,
    upgrade: null,
    isStarterCard: false,
    isCollectible: false,
    isCurseCard: true,
    biome: "LIBRARY",
  },
  {
    id: "binding_curse",
    name: "Binding Curse",
    type: "CURSE",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "STARTER",
    description: "Unplayable. When drawn, freeze 1 random card in your hand.",
    effects: [],
    inkedVariant: null,
    upgrade: null,
    isStarterCard: false,
    isCollectible: false,
    isCurseCard: true,
    biome: "LIBRARY",
  },
  {
    id: "echo_curse",
    name: "Echo Curse",
    type: "CURSE",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "STARTER",
    description: "Unplayable. When drawn, add 1 Dazed to your discard pile.",
    effects: [],
    inkedVariant: null,
    upgrade: null,
    isStarterCard: false,
    isCollectible: false,
    isCurseCard: true,
    biome: "LIBRARY",
  },
  {
    id: "shrouded_omen",
    name: "Shrouded Omen",
    type: "CURSE",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "STARTER",
    description:
      "Unplayable. While this is in your hand, enemy intents are hidden.",
    effects: [],
    inkedVariant: null,
    upgrade: null,
    isStarterCard: false,
    isCollectible: false,
    isCurseCard: true,
    biome: "LIBRARY",
  },

  // =========================================================
  // GRIOT — cartes lootables (biome LIBRARY)
  // =========================================================
  {
    id: "danse_des_esprits",
    name: "Danse des Esprits",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Inflige 4 dégâts. Applique 3 Poison.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
    ],
    inkedVariant: {
      description: "Inflige 6 dégâts. Applique 5 Poison.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 5, buff: "POISON" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Inflige 6 dégâts. Applique 4 Poison.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "APPLY_DEBUFF", value: 4, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "griot",
  },
  {
    id: "scarification",
    name: "Scarification",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "COMMON",
    description: "Applique 5 Saignement.",
    effects: [{ type: "APPLY_DEBUFF", value: 5, buff: "BLEED", duration: 4 }],
    inkedVariant: {
      description: "Applique 7 Saignement.",
      effects: [{ type: "APPLY_DEBUFF", value: 7, buff: "BLEED", duration: 4 }],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Applique 7 Saignement.",
      effects: [{ type: "APPLY_DEBUFF", value: 7, buff: "BLEED", duration: 4 }],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "griot",
  },
  {
    id: "coup_de_tambour",
    name: "Coup de Tambour",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "COMMON",
    description: "Piochez 2 cartes. Applique 1 Poison à tous les ennemis.",
    effects: [
      { type: "DRAW_CARDS", value: 2 },
      { type: "APPLY_DEBUFF", value: 1, buff: "POISON" },
    ],
    inkedVariant: {
      description: "Piochez 2 cartes. Applique 2 Poison à tous les ennemis.",
      effects: [
        { type: "DRAW_CARDS", value: 2 },
        { type: "APPLY_DEBUFF", value: 2, buff: "POISON" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Piochez 2 cartes. Applique 2 Poison à tous les ennemis.",
      effects: [
        { type: "DRAW_CARDS", value: 2 },
        { type: "APPLY_DEBUFF", value: 2, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "griot",
  },
  {
    id: "venin_du_serpent",
    name: "Venin du Serpent",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Inflige 12 dégâts. Applique 7 Poison.",
    effects: [
      { type: "DAMAGE", value: 12 },
      { type: "APPLY_DEBUFF", value: 7, buff: "POISON" },
    ],
    inkedVariant: {
      description: "Inflige 17 dégâts. Applique 10 Poison.",
      effects: [
        { type: "DAMAGE", value: 17 },
        { type: "APPLY_DEBUFF", value: 10, buff: "POISON" },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description: "Inflige 16 dégâts. Applique 9 Poison.",
      effects: [
        { type: "DAMAGE", value: 16 },
        { type: "APPLY_DEBUFF", value: 9, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "griot",
  },
  {
    id: "transe_vaudou",
    name: "Transe Vaudou",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Applique 1 Poison, puis double le Poison sur la cible.",
    effects: [
      { type: "APPLY_DEBUFF", value: 1, buff: "POISON" },
      { type: "DOUBLE_POISON", value: 2 },
    ],
    inkedVariant: {
      description: "Applique 1 Poison, puis triple le Poison sur la cible.",
      effects: [
        { type: "APPLY_DEBUFF", value: 1, buff: "POISON" },
        { type: "DOUBLE_POISON", value: 3 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Applique 3 Poison, puis double le Poison sur la cible.",
      effects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
        { type: "DOUBLE_POISON", value: 2 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "griot",
  },
  {
    id: "frappe_maudite",
    name: "Frappe Maudite",
    type: "ATTACK",
    energyCost: 1,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description:
      "Inflige 6 dégâts. Inflige 2 dégâts supplémentaires par débuff sur la cible.",
    effects: [
      { type: "DAMAGE", value: 6 },
      { type: "DAMAGE_PER_DEBUFF", value: 2, buff: "POISON" },
    ],
    inkedVariant: {
      description:
        "Inflige 8 dégâts. Inflige 3 dégâts supplémentaires par débuff sur la cible.",
      effects: [
        { type: "DAMAGE", value: 8 },
        { type: "DAMAGE_PER_DEBUFF", value: 3, buff: "POISON" },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Inflige 9 dégâts. Inflige 2 dégâts supplémentaires par débuff sur la cible.",
      effects: [
        { type: "DAMAGE", value: 9 },
        { type: "DAMAGE_PER_DEBUFF", value: 2, buff: "POISON" },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "griot",
  },
  {
    id: "rituel_interdit",
    name: "Rituel Interdit",
    type: "SKILL",
    energyCost: 3,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description:
      "Exhaust. Applique 12 Poison et 7 Saignement à tous les ennemis.",
    effects: [
      { type: "EXHAUST", value: 0 },
      { type: "APPLY_DEBUFF", value: 12, buff: "POISON" },
      { type: "APPLY_DEBUFF", value: 7, buff: "BLEED", duration: 5 },
    ],
    inkedVariant: {
      description:
        "Exhaust. Applique 18 Poison et 10 Saignement à tous les ennemis.",
      effects: [
        { type: "EXHAUST", value: 0 },
        { type: "APPLY_DEBUFF", value: 18, buff: "POISON" },
        { type: "APPLY_DEBUFF", value: 10, buff: "BLEED", duration: 5 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description:
        "Exhaust. Applique 15 Poison et 9 Saignement à tous les ennemis.",
      effects: [
        { type: "EXHAUST", value: 0 },
        { type: "APPLY_DEBUFF", value: 15, buff: "POISON" },
        { type: "APPLY_DEBUFF", value: 9, buff: "BLEED", duration: 5 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "griot",
  },
  {
    id: "invocation_ancestrale",
    name: "Invocation Ancestrale",
    type: "ATTACK",
    energyCost: 4,
    costReduction: { per: "ENEMY_DOT", step: 8 },
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "RARE",
    description:
      "Inflige des dégâts égaux aux stacks de Poison + Saignement de la cible × 5.",
    effects: [{ type: "DAMAGE_PER_DOT_STACKS", value: 5 }],
    inkedVariant: {
      description:
        "Inflige des dégâts égaux aux stacks de Poison + Saignement de la cible × 8.",
      effects: [{ type: "DAMAGE_PER_DOT_STACKS", value: 8 }],
      inkMarkCost: 3,
    },
    upgrade: {
      description:
        "Inflige des dégâts égaux aux stacks de Poison + Saignement de la cible × 6.",
      effects: [{ type: "DAMAGE_PER_DOT_STACKS", value: 6 }],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "griot",
  },

  // =========================================================
  // FOU — cartes lootables (biome LIBRARY)
  // =========================================================
  {
    id: "eclair_ephemere",
    name: "Éclair Éphémère",
    type: "ATTACK",
    energyCost: 0,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "COMMON",
    description:
      "Inflige 3 dégâts par encre actuelle à tous les ennemis. Dépense toute l'encre.",
    effects: [{ type: "DAMAGE_PER_CURRENT_INK", value: 3 }],
    inkedVariant: {
      description:
        "Inflige 4 dégâts par encre actuelle à tous les ennemis. Dépense toute l'encre.",
      effects: [{ type: "DAMAGE_PER_CURRENT_INK", value: 4 }],
      inkMarkCost: 2,
    },
    upgrade: {
      description:
        "Inflige 4 dégâts par encre actuelle à tous les ennemis. Dépense toute l'encre.",
      effects: [{ type: "DAMAGE_PER_CURRENT_INK", value: 4 }],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "fou",
  },
  {
    id: "frisson_du_risque",
    name: "Frisson du Risque",
    type: "SKILL",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "COMMON",
    description: "Gagnez 1 Force. Piochez 1 carte.",
    effects: [
      { type: "GAIN_STRENGTH", value: 1 },
      { type: "DRAW_CARDS", value: 1 },
    ],
    inkedVariant: {
      description: "Gagnez 2 Force. Piochez 1 carte.",
      effects: [
        { type: "GAIN_STRENGTH", value: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Gagnez 2 Force. Piochez 1 carte.",
      effects: [
        { type: "GAIN_STRENGTH", value: 2 },
        { type: "DRAW_CARDS", value: 1 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "fou",
  },
  {
    id: "concentration_totale",
    name: "Concentration Totale",
    type: "SKILL",
    energyCost: 1,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Exhaust. Gagnez 3 Force.",
    effects: [
      { type: "EXHAUST", value: 0 },
      { type: "GAIN_STRENGTH", value: 3 },
    ],
    inkedVariant: {
      description: "Exhaust. Gagnez 4 Force.",
      effects: [
        { type: "EXHAUST", value: 0 },
        { type: "GAIN_STRENGTH", value: 4 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Exhaust. Gagnez 4 Force.",
      effects: [
        { type: "EXHAUST", value: 0 },
        { type: "GAIN_STRENGTH", value: 4 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "fou",
  },
  {
    id: "double_ou_rien",
    name: "Double ou Rien",
    type: "ATTACK",
    energyCost: 2,
    inkCost: 0,
    targeting: "SINGLE_ENEMY",
    rarity: "UNCOMMON",
    description: "Inflige 22 dégâts.",
    effects: [{ type: "DAMAGE", value: 22 }],
    inkedVariant: {
      description: "Inflige 32 dégâts.",
      effects: [{ type: "DAMAGE", value: 32 }],
      inkMarkCost: 3,
    },
    upgrade: {
      description: "Inflige 29 dégâts.",
      effects: [{ type: "DAMAGE", value: 29 }],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "fou",
  },
  {
    id: "adrenaline_pure",
    name: "Adrénaline Pure",
    type: "SKILL",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "UNCOMMON",
    description: "Exhaust. Gagnez 2 énergie.",
    effects: [
      { type: "EXHAUST", value: 0 },
      { type: "GAIN_ENERGY", value: 2 },
    ],
    inkedVariant: {
      description: "Exhaust. Gagnez 3 énergie.",
      effects: [
        { type: "EXHAUST", value: 0 },
        { type: "GAIN_ENERGY", value: 3 },
      ],
      inkMarkCost: 2,
    },
    upgrade: {
      description: "Exhaust. Gagnez 3 énergie.",
      effects: [
        { type: "EXHAUST", value: 0 },
        { type: "GAIN_ENERGY", value: 3 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "fou",
    isCollectible: false,
  },
  {
    id: "tempete_d_encre",
    name: "Tempête d'Encre",
    type: "ATTACK",
    energyCost: 3,
    inkCost: 0,
    targeting: "ALL_ENEMIES",
    rarity: "RARE",
    description:
      "Inflige 4 dégâts par encre actuelle à tous les ennemis. Dépense toute l'encre.",
    effects: [{ type: "DAMAGE_PER_CURRENT_INK", value: 4 }],
    inkedVariant: {
      description:
        "Inflige 6 dégâts par encre actuelle à tous les ennemis. Dépense toute l'encre.",
      effects: [{ type: "DAMAGE_PER_CURRENT_INK", value: 6 }],
      inkMarkCost: 4,
    },
    upgrade: {
      description:
        "Inflige 6 dégâts par encre actuelle à tous les ennemis. Dépense toute l'encre.",
      effects: [{ type: "DAMAGE_PER_CURRENT_INK", value: 6 }],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "fou",
  },
  {
    id: "pacte_final",
    name: "Pacte Final",
    type: "SKILL",
    energyCost: 0,
    inkCost: 0,
    targeting: "SELF",
    rarity: "RARE",
    description: "Exhaust. Gagnez 5 Force. Piochez 3 cartes.",
    effects: [
      { type: "EXHAUST", value: 0 },
      { type: "GAIN_STRENGTH", value: 5 },
      { type: "DRAW_CARDS", value: 3 },
    ],
    inkedVariant: {
      description: "Exhaust. Gagnez 7 Force. Piochez 3 cartes.",
      effects: [
        { type: "EXHAUST", value: 0 },
        { type: "GAIN_STRENGTH", value: 7 },
        { type: "DRAW_CARDS", value: 3 },
      ],
      inkMarkCost: 3,
    },
    upgrade: {
      description: "Exhaust. Gagnez 6 Force. Piochez 3 cartes.",
      effects: [
        { type: "EXHAUST", value: 0 },
        { type: "GAIN_STRENGTH", value: 6 },
        { type: "DRAW_CARDS", value: 3 },
      ],
    },
    isStarterCard: false,
    biome: "LIBRARY",
    characterId: "fou",
  },
];

function buildEnemyCardName(enemy: EnemyDefinition, suffix: string): string {
  return `${enemy.name} ${suffix}`;
}

// Ten active mastery cards per character, assigned by mechanics rather than
// by a checksum that excluded Griot and Fool entirely. Existing IDs stay valid.
const BESTIARY_CHARACTER_OVERRIDES: Record<string, string> = {
  shield_maiden: "scribe",
  cyclops: "scribe",
  tomb_priest: "scribe",
  ushabti_servant: "scribe",
  tzitzimitl: "scribe",
  mask_hunter: "scribe",
  sekhmet_chosen: "scribe",
  huitzilopochtli_enforcer: "scribe",
  domovoi_titan: "scribe",
  morrigan_chosen: "scribe",
  arachne_daughter: "scribe",
  snow_maiden: "bibliothecaire",
  rusalka: "bibliothecaire",
  cultist_scribe: "bibliothecaire",
  sidhe_raider: "bibliothecaire",
  tokoloshe: "bibliothecaire",
  gorgon: "bibliothecaire",
  harpy: "bibliothecaire",
  koschei_herald: "bibliothecaire",
  legba_emissary: "bibliothecaire",
  minotaur: "bibliothecaire",
  abyssal_whisperer: "bibliothecaire",
  frost_troll: "griot",
  satyr: "griot",
  scarab_swarm: "griot",
  jaguar_warrior: "griot",
  morrigan_wisp: "griot",
  briar_beast: "griot",
  serpent_oracle: "griot",
  anubis_champion: "griot",
  jormungandr_spawn: "griot",
  wild_hunt_hound: "griot",
  valravn: "griot",
  draugr: "fou",
  deep_one: "fou",
  star_spawn: "fou",
  byakhee: "fou",
  eagle_knight: "fou",
  winter_wolf: "fou",
  hyena_pack: "fou",
  elder_hybrid: "fou",
  quetzal_harbinger: "fou",
  valkyrie: "fou",
  kishi: "fou",
};

function getBestiaryCharacterId(enemy: EnemyDefinition): string | undefined {
  return BESTIARY_CHARACTER_OVERRIDES[enemy.id];
}

type BestiaryCardTemplate = Omit<
  CardDefinition,
  "id" | "name" | "rarity" | "biome"
>;

function makeBestiaryCardTemplate(
  template: Pick<
    CardDefinition,
    | "type"
    | "energyCost"
    | "targeting"
    | "description"
    | "effects"
    | "onRandomDiscardEffects"
  > & {
    inkCost?: number;
    upgrade?: CardDefinition["upgrade"];
  }
): BestiaryCardTemplate {
  return {
    type: template.type,
    energyCost: template.energyCost,
    inkCost: template.inkCost ?? 0,
    targeting: template.targeting,
    description: template.description,
    effects: template.effects,
    onRandomDiscardEffects: template.onRandomDiscardEffects ?? [],
    inkedVariant: null,
    upgrade: template.upgrade ?? null,
    isStarterCard: false,
  };
}

const BESTIARY_NORMAL_CARD_OVERRIDES: Record<string, BestiaryCardTemplate> = {
  // VIKING
  draugr: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description:
      "Deal 5 damage. If the target survives, this card returns to your hand next turn (once per combat).",
    effects: [
      { type: "DAMAGE", value: 5 },
      { type: "RETURN_NEXT_TURN", value: 1 },
    ],
    upgrade: {
      description:
        "Deal 8 damage. If the target survives, this card returns to your hand next turn (once per combat).",
      effects: [
        { type: "DAMAGE", value: 8 },
        { type: "RETURN_NEXT_TURN", value: 1 },
      ],
    },
  }),
  frost_troll: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    description: "Gain 4 Block. Keep up to 4 Block next turn.",
    effects: [
      { type: "BLOCK", value: 4 },
      { type: "KEEP_BLOCK_NEXT_TURN", value: 4 },
    ],
    upgrade: {
      description: "Gain 6 Block. Keep up to 6 Block next turn.",
      effects: [
        { type: "BLOCK", value: 6 },
        { type: "KEEP_BLOCK_NEXT_TURN", value: 6 },
      ],
    },
  }),
  shield_maiden: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description: "Gain 5 block. Deal damage equal to your Block.",
    effects: [
      { type: "BLOCK", value: 5 },
      { type: "DAMAGE_EQUAL_BLOCK", value: 1 },
    ],
    upgrade: {
      description: "Gain 8 block. Deal damage equal to your Block.",
      effects: [
        { type: "BLOCK", value: 8 },
        { type: "DAMAGE_EQUAL_BLOCK", value: 1 },
      ],
    },
  }),

  // GREEK
  satyr: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description:
      "If the target has at least 8 Poison, draw 1 card. Draw 1 card. Apply 3 Poison.",
    effects: [
      {
        type: "DRAW_IF_TARGET_HAS_DEBUFF",
        value: 1,
        buff: "POISON",
        threshold: 8,
      },
      { type: "DRAW_CARDS", value: 1 },
      { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
    ],
    upgrade: {
      description:
        "If the target has at least 8 Poison, draw 1 card. Draw 1 card. Apply 5 Poison.",
      effects: [
        {
          type: "DRAW_IF_TARGET_HAS_DEBUFF",
          value: 1,
          buff: "POISON",
          threshold: 8,
        },
        { type: "DRAW_CARDS", value: 1 },
        { type: "APPLY_DEBUFF", value: 5, buff: "POISON" },
      ],
    },
  }),
  harpy: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description: "Deal 3 damage twice. Apply 1 Weak.",
    effects: [
      { type: "DAMAGE", value: 3 },
      { type: "DAMAGE", value: 3 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
    ],
    upgrade: {
      description: "Deal 4 damage twice. Apply 1 Weak.",
      effects: [
        { type: "DAMAGE", value: 4 },
        { type: "DAMAGE", value: 4 },
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      ],
    },
  }),
  cyclops: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description:
      "Deal 6 damage. If you have another upgraded card in hand, deal 6 more damage.",
    effects: [
      { type: "DAMAGE", value: 6 },
      { type: "DAMAGE_BONUS_IF_UPGRADED_IN_HAND", value: 6 },
    ],
    upgrade: {
      description:
        "Deal 8 damage. If you have another upgraded card in hand, deal 9 more damage.",
      effects: [
        { type: "DAMAGE", value: 8 },
        { type: "DAMAGE_BONUS_IF_UPGRADED_IN_HAND", value: 9 },
      ],
    },
  }),
  gorgon: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 1,
    targeting: "ALL_ENEMIES",
    description:
      "Enemies that are already Weak and Vulnerable lose 6 damage per hit on their next attack. Apply 1 Weak and 1 Vulnerable to ALL enemies. Exhaust.",
    effects: [
      { type: "SAP_NEXT_ATTACK", value: 6 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
      { type: "EXHAUST", value: 0 },
    ],
    upgrade: {
      description:
        "Enemies that are already Weak and Vulnerable lose 9 damage per hit on their next attack. Apply 1 Weak and 1 Vulnerable to ALL enemies. Exhaust.",
      effects: [
        { type: "SAP_NEXT_ATTACK", value: 9 },
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
        { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
        { type: "EXHAUST", value: 0 },
      ],
    },
  }),

  // EGYPTIAN
  scarab_swarm: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "ALL_ENEMIES",
    description:
      "Deal 1 damage to ALL enemies. Apply 2 Poison to ALL enemies. Add 1 Dazed to your discard pile.",
    effects: [
      { type: "DAMAGE", value: 1 },
      { type: "APPLY_DEBUFF", value: 2, buff: "POISON" },
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
    ],
    upgrade: {
      description:
        "Deal 2 damage to ALL enemies. Apply 3 Poison to ALL enemies. Add 1 Dazed to your discard pile.",
      effects: [
        { type: "DAMAGE", value: 2 },
        { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
    },
  }),
  tomb_priest: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description:
      "Apply 1 Vulnerable. The next card you play with Ink this turn costs 1 less Ink.",
    effects: [
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
      { type: "NEXT_INK_DISCOUNT", value: 1 },
    ],
    upgrade: {
      description:
        "Apply 2 Vulnerable. The next card you play with Ink this turn costs 1 less Ink.",
      effects: [
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
        { type: "NEXT_INK_DISCOUNT", value: 1 },
      ],
    },
  }),
  ushabti_servant: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    description: "Gain 6 block. Upgrade a random card in your hand.",
    effects: [
      { type: "BLOCK", value: 6 },
      { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
    ],
    upgrade: {
      description: "Gain 9 block. Upgrade a random card in your hand.",
      effects: [
        { type: "BLOCK", value: 9 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      ],
    },
  }),

  // LOVECRAFTIAN
  cultist_scribe: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    description:
      "Draw 2 cards. Discard a card of your choice: a Status or a Curse grants 1 Ink and 1 Energy.",
    effects: [
      { type: "DRAW_CARDS", value: 2 },
      { type: "DISCARD_CHOICE", value: 1 },
    ],
    upgrade: {
      description:
        "Draw 2 cards. Discard a card of your choice: a Status or a Curse grants 2 Ink and 1 Energy.",
      effects: [
        { type: "DRAW_CARDS", value: 2 },
        { type: "DISCARD_CHOICE", value: 2 },
      ],
    },
  }),
  deep_one: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description:
      "Deal 4 damage. Deal 3 more damage for each time Deep One Dossier was played this combat.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "DAMAGE_PER_THIS_CARD_PLAYED", value: 3 },
    ],
    upgrade: {
      description:
        "Deal 6 damage. Deal 4 more damage for each time Deep One Dossier was played this combat.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "DAMAGE_PER_THIS_CARD_PLAYED", value: 4 },
      ],
    },
  }),
  star_spawn: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description:
      "Deal 4 damage. Deal 2 more per card in your Exhaust pile. Add 1 Dazed to your discard pile.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "DAMAGE_PER_EXHAUSTED_CARD", value: 2 },
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
    ],
    upgrade: {
      description:
        "Deal 6 damage. Deal 3 more per card in your Exhaust pile. Add 1 Dazed to your discard pile.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "DAMAGE_PER_EXHAUSTED_CARD", value: 3 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
    },
  }),
  byakhee: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 0,
    targeting: "SINGLE_ENEMY",
    description:
      "Deal 2 damage. Add a copy of this card to your discard pile. Exhaust.",
    effects: [
      { type: "DAMAGE", value: 2 },
      { type: "ADD_CARD_TO_DISCARD", value: 1, copySourceCard: true },
      { type: "EXHAUST", value: 0 },
    ],
    upgrade: {
      description:
        "Deal 4 damage. Add a copy of this card to your discard pile. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 4 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, copySourceCard: true },
        { type: "EXHAUST", value: 0 },
      ],
    },
  }),

  // AZTEC
  jaguar_warrior: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description: "Deal 5 damage. Deal 2 more per Bleed on target.",
    effects: [
      { type: "DAMAGE", value: 5 },
      { type: "DAMAGE_PER_DEBUFF", value: 2, buff: "BLEED" },
    ],
    upgrade: {
      description: "Deal 7 damage. Deal 3 more per Bleed on target.",
      effects: [
        { type: "DAMAGE", value: 7 },
        { type: "DAMAGE_PER_DEBUFF", value: 3, buff: "BLEED" },
      ],
    },
  }),
  eagle_knight: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description: "Deal 4 damage. Add Sun Dive to your discard pile. Exhaust.",
    effects: [
      { type: "DAMAGE", value: 4 },
      {
        type: "ADD_CARD_TO_DISCARD",
        value: 1,
        cardId: "eagle_knight_sun_dive",
      },
      { type: "EXHAUST", value: 0 },
    ],
    upgrade: {
      description: "Deal 7 damage. Add Sun Dive to your discard pile. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 7 },
        {
          type: "ADD_CARD_TO_DISCARD",
          value: 1,
          cardId: "eagle_knight_sun_dive",
        },
        { type: "EXHAUST", value: 0 },
      ],
    },
  }),
  tzitzimitl: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 1,
    targeting: "ALL_ENEMIES",
    description:
      "Gain 1 ink. Apply 1 Weak to ALL enemies. Add 1 Dazed to your discard pile.",
    effects: [
      { type: "GAIN_INK", value: 1 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
    ],
    upgrade: {
      description:
        "Gain 2 ink. Apply 1 Weak to ALL enemies. Add 1 Dazed to your discard pile.",
      effects: [
        { type: "GAIN_INK", value: 2 },
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
    },
  }),

  // CELTIC
  sidhe_raider: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description:
      "Deal 5 damage. Return 1 random non-Clog card from discard to hand.",
    effects: [
      { type: "DAMAGE", value: 5 },
      { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 1 },
    ],
    upgrade: {
      description:
        "Deal 8 damage. Return 1 random non-Clog card from discard to hand.",
      effects: [
        { type: "DAMAGE", value: 8 },
        { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 1 },
      ],
    },
  }),
  morrigan_wisp: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 1,
    targeting: "ALL_ENEMIES",
    description:
      "Apply 1 Weak to ALL enemies. Until your next turn, Weak enemies that attack take 3 Poison.",
    effects: [
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      { type: "POISON_ON_WEAK_ATTACK", value: 3 },
    ],
    upgrade: {
      description:
        "Apply 1 Weak to ALL enemies. Until your next turn, Weak enemies that attack take 5 Poison.",
      effects: [
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
        { type: "POISON_ON_WEAK_ATTACK", value: 5 },
      ],
    },
  }),
  briar_beast: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    description: "Gain 5 block. Apply 2 Poison to ALL enemies. Gain 1 Thorns.",
    effects: [
      { type: "BLOCK", value: 5 },
      { type: "APPLY_DEBUFF", value: 2, buff: "POISON" },
      { type: "APPLY_BUFF", value: 1, buff: "THORNS" },
    ],
    upgrade: {
      description:
        "Gain 7 block. Apply 3 Poison to ALL enemies. Gain 1 Thorns.",
      effects: [
        { type: "BLOCK", value: 7 },
        { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
        { type: "APPLY_BUFF", value: 1, buff: "THORNS" },
      ],
    },
  }),

  // RUSSIAN
  winter_wolf: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description:
      "Deal 5 damage. Deal 3 more per Weak on target. Deal 3 more if you already played an Attack this turn.",
    effects: [
      { type: "DAMAGE", value: 5 },
      { type: "DAMAGE_PER_DEBUFF", value: 3, buff: "WEAK" },
      { type: "DAMAGE_IF_ATTACK_PLAYED", value: 3 },
    ],
    upgrade: {
      description:
        "Deal 7 damage. Deal 3 more per Weak on target. Deal 5 more if you already played an Attack this turn.",
      effects: [
        { type: "DAMAGE", value: 7 },
        { type: "DAMAGE_PER_DEBUFF", value: 3, buff: "WEAK" },
        { type: "DAMAGE_IF_ATTACK_PLAYED", value: 5 },
      ],
    },
  }),
  snow_maiden: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    description:
      "Gain 1 Ward. Freeze 1 card in your hand. Draw 1 card. Exhaust.",
    effects: [
      { type: "APPLY_BUFF", value: 1, buff: "WARD" },
      { type: "FREEZE_HAND_CARDS", value: 1 },
      { type: "DRAW_CARDS", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    upgrade: {
      description:
        "Gain 1 Ward. Freeze 1 card in your hand. Draw 2 cards. Exhaust.",
      effects: [
        { type: "APPLY_BUFF", value: 1, buff: "WARD" },
        { type: "FREEZE_HAND_CARDS", value: 1 },
        { type: "DRAW_CARDS", value: 2 },
        { type: "EXHAUST", value: 0 },
      ],
    },
  }),
  rusalka: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    description:
      "Gain 4 block. Return 1 random non-Clog card from discard to hand. If this card is randomly discarded, return 2 random non-Clog cards from discard to hand.",
    effects: [
      { type: "BLOCK", value: 4 },
      { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 1 },
    ],
    onRandomDiscardEffects: [
      { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 2 },
    ],
    upgrade: {
      description:
        "Gain 7 block. Return 1 random non-Clog card from discard to hand. If this card is randomly discarded, return 2 random non-Clog cards from discard to hand.",
      effects: [
        { type: "BLOCK", value: 7 },
        { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 1 },
      ],
    },
  }),

  // AFRICAN
  hyena_pack: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description:
      "Deal 4 damage. Discard 1 random card. If this card is randomly discarded, draw 2 cards.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "FORCE_DISCARD_RANDOM", value: 1 },
    ],
    onRandomDiscardEffects: [{ type: "DRAW_CARDS", value: 2 }],
    upgrade: {
      description:
        "Deal 7 damage. Discard 1 random card. If this card is randomly discarded, draw 2 cards.",
      effects: [
        { type: "DAMAGE", value: 7 },
        { type: "FORCE_DISCARD_RANDOM", value: 1 },
      ],
    },
  }),
  mask_hunter: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description: "Deal 7 damage. Apply 1 Vulnerable. Gain 1 ink.",
    effects: [
      { type: "DAMAGE", value: 7 },
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
      { type: "GAIN_INK", value: 1 },
    ],
    upgrade: {
      description: "Deal 9 damage. Apply 2 Vulnerable. Gain 1 ink.",
      effects: [
        { type: "DAMAGE", value: 9 },
        { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
        { type: "GAIN_INK", value: 1 },
      ],
    },
  }),
  serpent_oracle: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description:
      "Deal 4 damage. If target already has Poison, deal 4 damage again. Apply 2 Poison.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "DAMAGE_IF_TARGET_HAS_DEBUFF", value: 4, buff: "POISON" },
      { type: "APPLY_DEBUFF", value: 2, buff: "POISON" },
    ],
    upgrade: {
      description:
        "Deal 6 damage. If target already has Poison, deal 5 damage again. Apply 3 Poison.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "DAMAGE_IF_TARGET_HAS_DEBUFF", value: 5, buff: "POISON" },
        { type: "APPLY_DEBUFF", value: 3, buff: "POISON" },
      ],
    },
  }),
  tokoloshe: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    description:
      "Draw 1 card. Add 1 Dazed to your discard pile. If this card is randomly discarded, gain 1 energy and 1 ink.",
    effects: [
      { type: "DRAW_CARDS", value: 1 },
      { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
    ],
    onRandomDiscardEffects: [
      { type: "GAIN_ENERGY", value: 1 },
      { type: "GAIN_INK", value: 1 },
    ],
    upgrade: {
      description:
        "Draw 2 cards. Add 1 Dazed to your discard pile. If this card is randomly discarded, gain 1 energy and 1 ink.",
      effects: [
        { type: "DRAW_CARDS", value: 2 },
        { type: "ADD_CARD_TO_DISCARD", value: 1, cardId: "dazed" },
      ],
    },
  }),

  // MET FROM D3 ON: each card turns the rule of its enemy around
  valravn: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description:
      "Deal 10 damage. Apply 2 Bleed. If an enemy died this turn, gain 2 Strength.",
    effects: [
      { type: "DAMAGE", value: 10 },
      { type: "APPLY_DEBUFF", value: 2, buff: "BLEED", duration: 3 },
      { type: "STRENGTH_IF_ENEMY_DIED", value: 2 },
    ],
    upgrade: {
      description:
        "Deal 13 damage. Apply 3 Bleed. If an enemy died this turn, gain 3 Strength.",
      effects: [
        { type: "DAMAGE", value: 13 },
        { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 3 },
        { type: "STRENGTH_IF_ENEMY_DIED", value: 3 },
      ],
    },
  }),
  arachne_daughter: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 1,
    targeting: "SELF",
    description: "Gain 3 Block per card played this turn, this one included.",
    effects: [{ type: "BLOCK_PER_CARD_PLAYED", value: 3 }],
    upgrade: {
      description: "Gain 4 Block per card played this turn, this one included.",
      effects: [{ type: "BLOCK_PER_CARD_PLAYED", value: 4 }],
    },
  }),
  abyssal_whisperer: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description: "Deal 4 damage. Deal 2 damage per other card in your hand.",
    effects: [
      { type: "DAMAGE", value: 4 },
      { type: "DAMAGE_PER_CARD_IN_HAND", value: 2 },
    ],
    upgrade: {
      description: "Deal 6 damage. Deal 3 damage per other card in your hand.",
      effects: [
        { type: "DAMAGE", value: 6 },
        { type: "DAMAGE_PER_CARD_IN_HAND", value: 3 },
      ],
    },
  }),
  kishi: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 1,
    targeting: "SINGLE_ENEMY",
    description:
      "If you have no Block, deal 13 damage. If you have Block, gain 9 Block.",
    effects: [
      { type: "DAMAGE_WITHOUT_BLOCK", value: 13 },
      { type: "BLOCK_WITH_BLOCK", value: 9 },
    ],
    upgrade: {
      description:
        "If you have no Block, deal 17 damage. If you have Block, gain 12 Block.",
      effects: [
        { type: "DAMAGE_WITHOUT_BLOCK", value: 17 },
        { type: "BLOCK_WITH_BLOCK", value: 12 },
      ],
    },
  }),
};

const BESTIARY_ELITE_CARD_OVERRIDES: Record<string, BestiaryCardTemplate> = {
  // VIKING
  valkyrie: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 2,
    targeting: "SELF",
    description:
      "Gain 1 Strength. Gain 6 Block. If an enemy died this turn, gain 1 Energy and heal 5 HP. Exhaust.",
    effects: [
      { type: "GAIN_STRENGTH", value: 1 },
      { type: "BLOCK", value: 6 },
      { type: "KILL_REWARD", value: 5 },
      { type: "EXHAUST", value: 0 },
    ],
    upgrade: {
      description:
        "Gain 2 Strength. Gain 9 Block. If an enemy died this turn, gain 1 Energy and heal 5 HP. Exhaust.",
      effects: [
        { type: "GAIN_STRENGTH", value: 2 },
        { type: "BLOCK", value: 9 },
        { type: "KILL_REWARD", value: 5 },
        { type: "EXHAUST", value: 0 },
      ],
    },
  }),
  jormungandr_spawn: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 2,
    targeting: "SINGLE_ENEMY",
    description:
      "Double Poison on target. Apply 1 Weak. Gain 6 block. Exhaust.",
    effects: [
      { type: "DOUBLE_POISON", value: 2 },
      { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      { type: "BLOCK", value: 6 },
      { type: "EXHAUST", value: 0 },
    ],
    upgrade: {
      description:
        "Double Poison on target. Apply 2 Weak. Gain 9 block. Exhaust.",
      effects: [
        { type: "DOUBLE_POISON", value: 2 },
        { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
        { type: "BLOCK", value: 9 },
        { type: "EXHAUST", value: 0 },
      ],
    },
  }),

  // GREEK
  minotaur: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 2,
    targeting: "SINGLE_ENEMY",
    description:
      "Deal 8 damage. Deal 2 more per Vulnerable on target. Gain 8 block. Exhaust.",
    effects: [
      { type: "DAMAGE", value: 8 },
      { type: "DAMAGE_PER_DEBUFF", value: 2, buff: "VULNERABLE" },
      { type: "BLOCK", value: 8 },
      { type: "EXHAUST", value: 0 },
    ],
    upgrade: {
      description:
        "Deal 11 damage. Deal 3 more per Vulnerable on target. Gain 11 block. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 11 },
        { type: "DAMAGE_PER_DEBUFF", value: 3, buff: "VULNERABLE" },
        { type: "BLOCK", value: 11 },
        { type: "EXHAUST", value: 0 },
      ],
    },
  }),

  // EGYPTIAN
  anubis_champion: makeBestiaryCardTemplate({
    type: "POWER",
    energyCost: 2,
    targeting: "SELF",
    description:
      "Gain Venom Rite. Venom Rite: Every time your cards apply 6 Poison, deal 5 damage to ALL enemies.",
    effects: [{ type: "APPLY_BUFF", value: 1, buff: "POISON_BURST" }],
    upgrade: {
      description:
        "Gain Venom Rite. Venom Rite: Every time your cards apply 6 Poison, deal 5 damage to ALL enemies.",
      effects: [{ type: "APPLY_BUFF", value: 1, buff: "POISON_BURST" }],
    },
  }),
  sekhmet_chosen: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 2,
    targeting: "SINGLE_ENEMY",
    description: "Deal 12 damage. Apply 2 Weak. Gain 1 Strength. Exhaust.",
    effects: [
      { type: "DAMAGE", value: 12 },
      { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      { type: "GAIN_STRENGTH", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    upgrade: {
      description: "Deal 16 damage. Apply 3 Weak. Gain 2 Strength. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 16 },
        { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
        { type: "GAIN_STRENGTH", value: 2 },
        { type: "EXHAUST", value: 0 },
      ],
    },
  }),

  // LOVECRAFTIAN
  elder_hybrid: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 2,
    targeting: "SINGLE_ENEMY",
    description:
      "Deal 5 damage. Deal 5 more per Status or Curse in your discard pile, then exhaust them. Exhaust.",
    effects: [
      { type: "DAMAGE", value: 5 },
      { type: "DAMAGE_PER_CLOG_IN_DISCARD", value: 5 },
      { type: "EXHAUST_CLOGS_IN_DISCARD", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    upgrade: {
      description:
        "Deal 8 damage. Deal 6 more per Status or Curse in your discard pile, then exhaust them. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 8 },
        { type: "DAMAGE_PER_CLOG_IN_DISCARD", value: 6 },
        { type: "EXHAUST_CLOGS_IN_DISCARD", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
  }),

  // AZTEC
  quetzal_harbinger: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 2,
    targeting: "SELF",
    description:
      "Gain 1 energy. Apply 3 Bleed to ALL enemies. Upgrade a random card in your hand. Exhaust.",
    effects: [
      { type: "GAIN_ENERGY", value: 1 },
      { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 3 },
      { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    upgrade: {
      description:
        "Gain 1 energy. Apply 5 Bleed to ALL enemies. Upgrade a random card in your hand. Exhaust.",
      effects: [
        { type: "GAIN_ENERGY", value: 1 },
        { type: "APPLY_DEBUFF", value: 5, buff: "BLEED", duration: 5 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
  }),
  huitzilopochtli_enforcer: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 2,
    targeting: "SINGLE_ENEMY",
    description:
      "Deal 10 damage. Apply 5 Bleed. Upgrade a random card in your hand. Exhaust.",
    effects: [
      { type: "DAMAGE", value: 10 },
      { type: "APPLY_DEBUFF", value: 5, buff: "BLEED", duration: 5 },
      { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    upgrade: {
      description:
        "Deal 14 damage. Apply 6 Bleed. Upgrade a random card in your hand. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 14 },
        { type: "APPLY_DEBUFF", value: 6, buff: "BLEED", duration: 6 },
        { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
  }),

  // CELTIC
  morrigan_chosen: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 2,
    targeting: "SELF",
    description:
      "Apply 2 Weak to ALL enemies. Gain 1 Thorns per Weak on enemies. Weak attackers trigger your Thorns 1 extra time this combat. Exhaust.",
    effects: [
      { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
      {
        type: "APPLY_BUFF_PER_DEBUFF",
        value: 1,
        buff: "THORNS",
        scalingBuff: "WEAK",
      },
      { type: "RETRIGGER_THORNS_ON_WEAK_ATTACK", value: 1 },
      { type: "EXHAUST", value: 0 },
    ],
    upgrade: {
      description:
        "Apply 3 Weak to ALL enemies. Gain 1 Thorns per Weak on enemies. Weak attackers trigger your Thorns 1 extra time this combat. Exhaust.",
      effects: [
        { type: "APPLY_DEBUFF", value: 3, buff: "WEAK", duration: 2 },
        {
          type: "APPLY_BUFF_PER_DEBUFF",
          value: 1,
          buff: "THORNS",
          scalingBuff: "WEAK",
        },
        { type: "RETRIGGER_THORNS_ON_WEAK_ATTACK", value: 1 },
        { type: "EXHAUST", value: 0 },
      ],
    },
  }),
  wild_hunt_hound: makeBestiaryCardTemplate({
    type: "ATTACK",
    energyCost: 2,
    targeting: "SINGLE_ENEMY",
    description:
      "Deal 8 damage. Apply 3 Bleed. Deal 3 more damage per Weak on target. Exhaust.",
    effects: [
      { type: "DAMAGE", value: 8 },
      { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 3 },
      { type: "DAMAGE_PER_DEBUFF", value: 3, buff: "WEAK" },
      { type: "EXHAUST", value: 0 },
    ],
    upgrade: {
      description:
        "Deal 11 damage. Apply 4 Bleed. Deal 4 more damage per Weak on target. Exhaust.",
      effects: [
        { type: "DAMAGE", value: 11 },
        { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
        { type: "DAMAGE_PER_DEBUFF", value: 4, buff: "WEAK" },
        { type: "EXHAUST", value: 0 },
      ],
    },
  }),

  // RUSSIAN
  koschei_herald: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 2,
    targeting: "SELF",
    description:
      "Gain 6 block. Return 2 random non-Clog cards from discard to hand. Exhaust.",
    effects: [
      { type: "BLOCK", value: 6 },
      { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 2 },
      { type: "EXHAUST", value: 0 },
    ],
    upgrade: {
      description:
        "Gain 10 block. Return 2 random non-Clog cards from discard to hand. Exhaust.",
      effects: [
        { type: "BLOCK", value: 10 },
        { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 2 },
        { type: "EXHAUST", value: 0 },
      ],
    },
  }),
  domovoi_titan: makeBestiaryCardTemplate({
    type: "SKILL",
    energyCost: 4,
    targeting: "SELF",
    description:
      "Gain 60 block. Gain Stonebound for 3 turns. Stonebound: you cannot gain block. Exhaust.",
    effects: [
      { type: "BLOCK", value: 60 },
      { type: "APPLY_BUFF", value: 1, buff: "STONEBOUND", duration: 3 },
      { type: "EXHAUST", value: 0 },
    ],
    upgrade: {
      description:
        "Gain 75 block. Gain Stonebound for 3 turns. Stonebound: you cannot gain block. Exhaust.",
      effects: [
        { type: "BLOCK", value: 75 },
        { type: "APPLY_BUFF", value: 1, buff: "STONEBOUND", duration: 3 },
        { type: "EXHAUST", value: 0 },
      ],
    },
  }),

  // AFRICAN
  legba_emissary: makeBestiaryCardTemplate({
    type: "POWER",
    energyCost: 2,
    targeting: "SELF",
    description:
      "Gain Ember Flow. Ember Flow: Whenever one of your cards Exhausts, gain 1 energy.",
    effects: [{ type: "APPLY_BUFF", value: 1, buff: "EXHAUST_ENERGY" }],
    upgrade: {
      description:
        "Gain Ember Flow. Ember Flow: Whenever one of your cards Exhausts, gain 1 energy.",
      effects: [{ type: "APPLY_BUFF", value: 1, buff: "EXHAUST_ENERGY" }],
    },
  }),
};

function getBiomeNormalCardTemplate(
  biome: BiomeType
): Omit<CardDefinition, "id" | "name" | "rarity" | "biome"> {
  switch (biome) {
    case "LIBRARY":
      return {
        type: "SKILL",
        energyCost: 1,
        inkCost: 0,
        targeting: "SELF",
        description: "Gain 5 block. Gain 1 ink.",
        effects: [
          { type: "BLOCK", value: 5 },
          { type: "GAIN_INK", value: 1 },
        ],
        inkedVariant: null,
        upgrade: {
          description: "Gain 8 block. Gain 1 ink. Draw 1 card.",
          effects: [
            { type: "BLOCK", value: 8 },
            { type: "GAIN_INK", value: 1 },
            { type: "DRAW_CARDS", value: 1 },
          ],
        },
        isStarterCard: false,
      };
    case "VIKING":
      return {
        type: "ATTACK",
        energyCost: 1,
        inkCost: 0,
        targeting: "SINGLE_ENEMY",
        description: "Deal 7 damage. Apply 1 Vulnerable.",
        effects: [
          { type: "DAMAGE", value: 7 },
          { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
        ],
        inkedVariant: null,
        upgrade: {
          description: "Deal 10 damage. Apply 2 Vulnerable.",
          effects: [
            { type: "DAMAGE", value: 10 },
            { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
          ],
        },
        isStarterCard: false,
      };
    case "GREEK":
      return {
        type: "ATTACK",
        energyCost: 1,
        inkCost: 0,
        targeting: "SINGLE_ENEMY",
        description: "Deal 5 damage. Apply 2 Vulnerable.",
        effects: [
          { type: "DAMAGE", value: 5 },
          { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
        ],
        inkedVariant: null,
        upgrade: {
          description: "Deal 7 damage. Apply 2 Vulnerable. Draw 1 card.",
          effects: [
            { type: "DAMAGE", value: 7 },
            { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
            { type: "DRAW_CARDS", value: 1 },
          ],
        },
        isStarterCard: false,
      };
    case "EGYPTIAN":
      return {
        type: "ATTACK",
        energyCost: 1,
        inkCost: 0,
        targeting: "SINGLE_ENEMY",
        description: "Deal 6 damage. Drain 2 ink from the target.",
        effects: [
          { type: "DAMAGE", value: 6 },
          { type: "DRAIN_INK", value: 2 },
        ],
        inkedVariant: null,
        upgrade: {
          description: "Deal 9 damage. Drain 3 ink from the target.",
          effects: [
            { type: "DAMAGE", value: 9 },
            { type: "DRAIN_INK", value: 3 },
          ],
        },
        isStarterCard: false,
      };
    case "LOVECRAFTIAN":
      return {
        type: "SKILL",
        energyCost: 1,
        inkCost: 0,
        targeting: "SINGLE_ENEMY",
        description: "Deal 5 damage. Apply 1 Weak.",
        effects: [
          { type: "DAMAGE", value: 5 },
          { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
        ],
        inkedVariant: null,
        upgrade: {
          description: "Deal 8 damage. Apply 2 Weak.",
          effects: [
            { type: "DAMAGE", value: 8 },
            { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
          ],
        },
        isStarterCard: false,
      };
    case "AZTEC":
      return {
        type: "ATTACK",
        energyCost: 1,
        inkCost: 0,
        targeting: "SINGLE_ENEMY",
        description: "Deal 8 damage. Apply 3 Bleed.",
        effects: [
          { type: "DAMAGE", value: 8 },
          { type: "APPLY_DEBUFF", value: 3, buff: "BLEED", duration: 3 },
        ],
        inkedVariant: null,
        upgrade: {
          description: "Deal 11 damage. Apply 4 Bleed.",
          effects: [
            { type: "DAMAGE", value: 11 },
            { type: "APPLY_DEBUFF", value: 4, buff: "BLEED", duration: 4 },
          ],
        },
        isStarterCard: false,
      };
    case "CELTIC":
      return {
        type: "SKILL",
        energyCost: 1,
        inkCost: 0,
        targeting: "SELF",
        description: "Gain 6 block. Gain 1 Thorns.",
        effects: [
          { type: "BLOCK", value: 6 },
          { type: "APPLY_BUFF", value: 1, buff: "THORNS" },
        ],
        inkedVariant: null,
        upgrade: {
          description: "Gain 9 block. Gain 2 Thorns.",
          effects: [
            { type: "BLOCK", value: 9 },
            { type: "APPLY_BUFF", value: 2, buff: "THORNS" },
          ],
        },
        isStarterCard: false,
      };
    case "RUSSIAN":
      return {
        type: "ATTACK",
        energyCost: 1,
        inkCost: 0,
        targeting: "ALL_ENEMIES",
        description:
          "Deal 4 damage to all enemies. Apply 1 Weak to all enemies.",
        effects: [
          { type: "DAMAGE", value: 4 },
          { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 1 },
        ],
        inkedVariant: null,
        upgrade: {
          description:
            "Deal 6 damage to all enemies. Apply 1 Weak to all enemies.",
          effects: [
            { type: "DAMAGE", value: 6 },
            { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
          ],
        },
        isStarterCard: false,
      };
    case "AFRICAN":
      return {
        type: "SKILL",
        energyCost: 1,
        inkCost: 0,
        targeting: "SELF",
        description: "Draw 1 card. Gain 1 ink.",
        effects: [
          { type: "DRAW_CARDS", value: 1 },
          { type: "GAIN_INK", value: 1 },
        ],
        inkedVariant: null,
        upgrade: {
          description: "Draw 2 cards. Gain 1 ink.",
          effects: [
            { type: "DRAW_CARDS", value: 2 },
            { type: "GAIN_INK", value: 1 },
          ],
        },
        isStarterCard: false,
      };
  }
}

function getBiomeEliteCardTemplate(
  biome: BiomeType
): Omit<CardDefinition, "id" | "name" | "rarity" | "biome"> {
  switch (biome) {
    case "LIBRARY":
      return {
        type: "ATTACK",
        energyCost: 2,
        inkCost: 0,
        targeting: "SINGLE_ENEMY",
        description: "Deal 14 damage. Drain 4 ink from the target.",
        effects: [
          { type: "DAMAGE", value: 14 },
          { type: "DRAIN_INK", value: 4 },
        ],
        inkedVariant: null,
        upgrade: {
          description: "Deal 20 damage. Drain 6 ink from the target.",
          effects: [
            { type: "DAMAGE", value: 20 },
            { type: "DRAIN_INK", value: 6 },
          ],
        },
        isStarterCard: false,
      };
    case "VIKING":
      return {
        type: "SKILL",
        energyCost: 2,
        inkCost: 0,
        targeting: "SELF",
        description: "Gain 2 Strength. Exhaust.",
        effects: [
          { type: "GAIN_STRENGTH", value: 2 },
          { type: "EXHAUST", value: 0 },
        ],
        inkedVariant: null,
        upgrade: {
          description: "Gain 3 Strength. Exhaust.",
          effects: [
            { type: "GAIN_STRENGTH", value: 3 },
            { type: "EXHAUST", value: 0 },
          ],
        },
        isStarterCard: false,
      };
    case "GREEK":
      return {
        type: "ATTACK",
        energyCost: 2,
        inkCost: 0,
        targeting: "SINGLE_ENEMY",
        description:
          "Deal 10 damage. Deal 2 more per Vulnerable on target. Exhaust.",
        effects: [
          { type: "DAMAGE", value: 10 },
          { type: "DAMAGE_PER_DEBUFF", value: 2, buff: "VULNERABLE" },
          { type: "EXHAUST", value: 0 },
        ],
        inkedVariant: null,
        upgrade: {
          description:
            "Deal 14 damage. Deal 3 more per Vulnerable on target. Exhaust.",
          effects: [
            { type: "DAMAGE", value: 14 },
            { type: "DAMAGE_PER_DEBUFF", value: 3, buff: "VULNERABLE" },
            { type: "EXHAUST", value: 0 },
          ],
        },
        isStarterCard: false,
      };
    case "EGYPTIAN":
      return {
        type: "ATTACK",
        energyCost: 2,
        inkCost: 0,
        targeting: "ALL_ENEMIES",
        description:
          "Deal 8 damage to all enemies. Apply 1 Weak to all enemies.",
        effects: [
          { type: "DAMAGE", value: 8 },
          { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
        ],
        inkedVariant: null,
        upgrade: {
          description:
            "Deal 12 damage to all enemies. Apply 1 Weak to all enemies.",
          effects: [
            { type: "DAMAGE", value: 12 },
            { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
          ],
        },
        isStarterCard: false,
      };
    case "LOVECRAFTIAN":
      return {
        type: "SKILL",
        energyCost: 2,
        inkCost: 0,
        targeting: "SINGLE_ENEMY",
        description: "Deal 10 damage. Apply 2 Vulnerable. Draw 1 card.",
        effects: [
          { type: "DAMAGE", value: 10 },
          { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
          { type: "DRAW_CARDS", value: 1 },
        ],
        inkedVariant: null,
        upgrade: {
          description: "Deal 14 damage. Apply 2 Vulnerable. Draw 2 cards.",
          effects: [
            { type: "DAMAGE", value: 14 },
            { type: "APPLY_DEBUFF", value: 2, buff: "VULNERABLE", duration: 2 },
            { type: "DRAW_CARDS", value: 2 },
          ],
        },
        isStarterCard: false,
      };
    case "AZTEC":
      return {
        type: "ATTACK",
        energyCost: 2,
        inkCost: 0,
        targeting: "SINGLE_ENEMY",
        description: "Deal 16 damage. Apply 6 Bleed.",
        effects: [
          { type: "DAMAGE", value: 16 },
          { type: "APPLY_DEBUFF", value: 6, buff: "BLEED", duration: 4 },
        ],
        inkedVariant: null,
        upgrade: {
          description: "Deal 22 damage. Apply 8 Bleed.",
          effects: [
            { type: "DAMAGE", value: 22 },
            { type: "APPLY_DEBUFF", value: 8, buff: "BLEED", duration: 4 },
          ],
        },
        isStarterCard: false,
      };
    case "CELTIC":
      return {
        type: "SKILL",
        energyCost: 2,
        inkCost: 0,
        targeting: "SELF",
        description: "Gain 10 block. Gain 3 Thorns. Exhaust.",
        effects: [
          { type: "BLOCK", value: 10 },
          { type: "APPLY_BUFF", value: 3, buff: "THORNS" },
          { type: "EXHAUST", value: 0 },
        ],
        inkedVariant: null,
        upgrade: {
          description: "Gain 14 block. Gain 4 Thorns. Exhaust.",
          effects: [
            { type: "BLOCK", value: 14 },
            { type: "APPLY_BUFF", value: 4, buff: "THORNS" },
            { type: "EXHAUST", value: 0 },
          ],
        },
        isStarterCard: false,
      };
    case "RUSSIAN":
      return {
        type: "ATTACK",
        energyCost: 2,
        inkCost: 0,
        targeting: "ALL_ENEMIES",
        description:
          "Deal 10 damage to all enemies. Apply 1 Weak to all enemies.",
        effects: [
          { type: "DAMAGE", value: 10 },
          { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
        ],
        inkedVariant: null,
        upgrade: {
          description:
            "Deal 14 damage to all enemies. Apply 2 Weak to all enemies.",
          effects: [
            { type: "DAMAGE", value: 14 },
            { type: "APPLY_DEBUFF", value: 2, buff: "WEAK", duration: 2 },
          ],
        },
        isStarterCard: false,
      };
    case "AFRICAN":
      return {
        type: "SKILL",
        energyCost: 2,
        inkCost: 0,
        targeting: "SELF",
        description: "Gain 1 energy. Draw 2 cards.",
        effects: [
          { type: "GAIN_ENERGY", value: 1 },
          { type: "DRAW_CARDS", value: 2 },
        ],
        inkedVariant: null,
        upgrade: {
          description: "Gain 1 energy. Draw 3 cards.",
          effects: [
            { type: "GAIN_ENERGY", value: 1 },
            { type: "DRAW_CARDS", value: 3 },
          ],
        },
        isStarterCard: false,
      };
  }
}

function buildNormalEnemyMasteryCard(enemy: EnemyDefinition): CardDefinition {
  const characterId = getBestiaryCharacterId(enemy);
  return {
    id: `bestiary_normal_${enemy.id}`,
    name: buildEnemyCardName(enemy, "Dossier"),
    rarity: "UNCOMMON",
    biome: enemy.biome,
    ...(characterId ? { characterId } : {}),
    ...(BESTIARY_NORMAL_CARD_OVERRIDES[enemy.id] ??
      getBiomeNormalCardTemplate(enemy.biome)),
  };
}

function buildEliteEnemyMasteryCard(enemy: EnemyDefinition): CardDefinition {
  const characterId = getBestiaryCharacterId(enemy);
  return {
    id: `bestiary_elite_${enemy.id}`,
    name: buildEnemyCardName(enemy, "Trophy"),
    rarity: "RARE",
    biome: enemy.biome,
    ...(characterId ? { characterId } : {}),
    ...(BESTIARY_ELITE_CARD_OVERRIDES[enemy.id] ??
      getBiomeEliteCardTemplate(enemy.biome)),
  };
}

const generatedEnemyMasteryCards: CardDefinition[] = enemyDefinitions
  .filter(
    (enemy) =>
      !enemy.isBoss &&
      !enemy.isScriptedOnly &&
      !ENEMIES_WITHOUT_BESTIARY_CARDS_SET.has(enemy.id)
  )
  .map((enemy) =>
    enemy.isElite
      ? buildEliteEnemyMasteryCard(enemy)
      : buildNormalEnemyMasteryCard(enemy)
  );

// Character pools deliberately share the same size. These assignments reuse
// existing cards instead of inflating the already large catalogue, and give
// the Griot and Fool full biome coverage from the beginning.
const GRIOT_REASSIGNED_CARD_IDS = new Set([
  "iron_verse",
  "rune_curse",
  "scald_cry",
  "frost_rune_shield",
  "death_scroll",
  "embalmed_tome",
  "sacred_papyrus",
  "plague_of_words",
  "forbidden_verse",
  "cursed_inscription",
  "black_page",
  "library_horror",
  "jaguars_blood",
  "codex_strike",
  "poison_herb",
  "star_chart",
  "philosophers_quill",
  "oracle_scroll",
  "epic_simile",
  "labyrinth_trap",
  "kells_strike",
  "bardic_verse",
  "iron_bard",
  "cauldron_lore",
  "koschei_strike",
  "byliny_verse",
  "folk_curse",
  "blizzard_verse",
  "drum_strike",
  "anansi_tale",
  "spider_web",
]);

const FOOL_REASSIGNED_CARD_IDS = new Set([
  "saga_archive",
  "valhalla_codex",
  "epic_saga",
  "odin_script",
  "osiris_archive",
  "book_of_ra",
  "scribes_judgment",
  "desert_wisdom",
  "void_librarian",
  "void_scripture",
  "readers_pact",
  "forbidden_index",
  "blood_codex",
  "hummingbird_strike",
  "feathered_serpent",
  "sacrificial_word",
  "pythian_codex",
  "titans_wrath",
  "shield_of_athena",
  "olympian_scripture",
  "green_man_verse",
  "world_tree",
  "morrigan_curse",
  "ancient_manuscript",
  "snowstorm_trap",
  "firebird_script",
  "bogatyr_strike",
  "folklore_archive",
  "cosmic_spider",
  "sunbird_power",
  "healing_rhythm",
  "ancestor_archive",
]);

function applyCharacterPoolRebalance(card: CardDefinition): CardDefinition {
  if (GRIOT_REASSIGNED_CARD_IDS.has(card.id)) {
    return { ...card, characterId: "griot" };
  }
  if (FOOL_REASSIGNED_CARD_IDS.has(card.id)) {
    return { ...card, characterId: "fou" };
  }
  return card;
}

/**
 * Poison and Bleed keep growing during a fight: without a limit, one of these
 * cards alone could stop every hit. The Ink version may give more.
 */
const DOT_BLOCK_LIMIT = 10;
const INKED_DOT_BLOCK_LIMIT = 15;
/** The one card a Poison deck is built around: its Ink version has no limit. */
const UNLIMITED_INKED_DOT_BLOCK = "iron_samovar";

function limitDotBlock(effects: Effect[], limit: number): Effect[] {
  return effects.map((effect) =>
    effect.type === "BLOCK_PER_DEBUFF" &&
    (effect.buff === "POISON" || effect.buff === "BLEED")
      ? { ...effect, limit: effect.limit ?? limit }
      : effect
  );
}

function applyDotBlockLimit(card: CardDefinition): CardDefinition {
  const limitInked = (effects: Effect[]) =>
    card.id === UNLIMITED_INKED_DOT_BLOCK
      ? effects
      : limitDotBlock(effects, INKED_DOT_BLOCK_LIMIT);
  return {
    ...card,
    effects: limitDotBlock(card.effects, DOT_BLOCK_LIMIT),
    upgrade: card.upgrade && {
      ...card.upgrade,
      effects: limitDotBlock(card.upgrade.effects, DOT_BLOCK_LIMIT),
    },
    upgradeBranches: card.upgradeBranches?.map((branch) => ({
      ...branch,
      effects: limitDotBlock(branch.effects, DOT_BLOCK_LIMIT),
    })) as CardDefinition["upgradeBranches"],
    inkedVariant: card.inkedVariant && {
      ...card.inkedVariant,
      effects: limitInked(card.inkedVariant.effects),
      upgradedEffects:
        card.inkedVariant.upgradedEffects &&
        limitInked(card.inkedVariant.upgradedEffects),
    },
  };
}

/** A bonus to the hit reads right after it; anything else closes the card. */
function withSignature(effects: Effect[], signature: Effect): Effect[] {
  const hit = effects.findIndex((entry) => entry.type === "DAMAGE");
  return signature.type === "DAMAGE_BONUS_IF_UPGRADED_IN_HAND" && hit >= 0
    ? [...effects.slice(0, hit + 1), signature, ...effects.slice(hit + 1)]
    : [...effects, signature];
}

const DISTINCTIVE_EFFECTS: Record<string, Effect> = {
  heavy_strike: { type: "DAMAGE_BONUS_IF_UPGRADED_IN_HAND", value: 6 },
  hieroglyph_strike: { type: "DAMAGE_PER_CURRENT_INK", value: 1 },
  curse_word: { type: "DAMAGE_PER_CURRENT_INK", value: 1 },
  sand_whip: { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 1 },
  healing_script: { type: "RETAIN_CARDS", value: 1 },
  vulnerability_hex: { type: "DRAW_CARDS", value: 1 },
  transe_vaudou: { type: "RHYTHM_REWARD", value: 1 },
  mythic_blow: { type: "DAMAGE_BONUS_IF_UPGRADED_IN_HAND", value: 5 },
  double_ou_rien: { type: "TAKE_ENERGY_DEBT", value: 1 },
  scribes_judgment: { type: "DAMAGE_PER_DOT_STACKS", value: 1 },
  ancient_ward: { type: "TOPDECK_FROM_DISCARD", value: 1 },
  bear_claw: { type: "DAMAGE_IF_TARGET_HAS_DEBUFF", value: 7, buff: "WEAK" },
  codex_strike: { type: "RHYTHM_REWARD", value: 1 },
  spell_inscription: { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
  titans_wrath: { type: "TAKE_ENERGY_DEBT", value: 1 },
  jaguars_blood: { type: "BLOCK_PER_DEBUFF", value: 1, buff: "BLEED" },
  necrotic_words: { type: "DAMAGE_PER_CLOG_IN_DISCARD", value: 3 },
  ancient_manuscript: { type: "DRAW_CARDS", value: 1 },
  drum_strike: { type: "RHYTHM_REWARD", value: 1 },
  labyrinth_trap: { type: "NEXT_DRAW_TO_DISCARD_THIS_TURN", value: 1 },
  obsidian_ward: { type: "BLOCK_PER_DEBUFF", value: 2, buff: "POISON" },
  danse_des_esprits: { type: "PROPAGATE_DOT", value: 1 },
  tempete_d_encre: { type: "DRAIN_INK", value: 99 },
  war_dance: { type: "DAMAGE_PER_THIS_CARD_PLAYED", value: 1 },
  ink_of_ancestors: { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
  buffalo_charge: { type: "DAMAGE_PER_DRAWN_THIS_TURN", value: 1 },
  ancestral_verse: { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 1 },
  sunbird_power: {
    type: "APPLY_BUFF_PER_EXHAUSTED_CARD",
    value: 1,
    buff: "STRENGTH",
  },
  spider_web: { type: "BLOCK_PER_DEBUFF", value: 1, buff: "WEAK" },
  baobab_shield: { type: "BLOCK_PER_EXHAUSTED_CARD", value: 1 },
  healing_rhythm: { type: "RETAIN_CARDS", value: 1 },
  ancestor_archive: { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 1 },
  kells_strike: { type: "DAMAGE_BONUS_IF_UPGRADED_IN_HAND", value: 4 },
  bardic_verse: { type: "DAMAGE_PER_THIS_CARD_PLAYED", value: 1 },
  illuminated_shield: { type: "BLOCK_PER_CURRENT_INK", value: 1 },
  iron_bard: { type: "PROPAGATE_DOT", value: 0.5 },
  triquetra_mark: { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
  ogham_inscription: { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 1 },
  celtic_illumination: { type: "BLOCK_PER_EXHAUSTED_CARD", value: 1 },
  world_tree: { type: "BLOCK_PER_CURRENT_INK", value: 1 },
  hummingbird_strike: { type: "DAMAGE_PER_DRAWN_THIS_TURN", value: 1 },
  sacrificial_word: { type: "NEXT_CARD_DOUBLE_DAMAGE", value: 1 },
  poison_herb: { type: "BLOCK_PER_DEBUFF", value: 1, buff: "POISON" },
  sacred_papyrus: { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
  annotated_thesis: { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
  forbidden_appendix: { type: "COPY_LAST_CARD_TO_HAND", value: 1 },
  written_prophecy: { type: "COPY_LAST_CARD_TO_HAND", value: 1 },
  index_of_echoes: { type: "TOPDECK_FROM_DISCARD", value: 1 },
  apollos_archive: { type: "REVEAL_AND_REVERSE_TOP", value: 3 },
  book_of_the_dead: { type: "EMPTY_DRAW_PILE_BLOCK", value: 10 },
  temple_archive: { type: "ARCHIVE_AND_DRAW", value: 1 },
  necronomicon_page: { type: "ARCHIVE_AND_DRAW", value: 1 },
  frisson_du_risque: { type: "TAKE_ENERGY_DEBT", value: 2 },
  concentration_totale: { type: "EXACT_ENERGY_REWARD", value: 8 },
  eclair_ephemere: { type: "EXACT_INK_REWARD", value: 1 },
  pacte_final: { type: "EXACT_INK_REWARD", value: 2 },
};

function applyDistinctiveMechanics(card: CardDefinition): CardDefinition {
  const effect = DISTINCTIVE_EFFECTS[card.id];
  if (!effect) return card;
  const append = (effects: Effect[]) =>
    effects.some(
      (entry) =>
        entry.type === effect.type &&
        entry.buff === effect.buff &&
        entry.scalingBuff === effect.scalingBuff
    )
      ? effects
      : withSignature(effects, effect);
  return {
    ...card,
    description: `${card.description} Signature: ${effect.type}.`,
    effects: append(card.effects),
    upgrade: card.upgrade
      ? { ...card.upgrade, effects: append(card.upgrade.effects) }
      : card.upgrade,
    upgradeBranches: card.upgradeBranches?.map((branch) => ({
      ...branch,
      effects: append(branch.effects),
    })) as CardDefinition["upgradeBranches"],
    inkedVariant: card.inkedVariant
      ? {
          ...card.inkedVariant,
          effects: append(card.inkedVariant.effects),
          upgradedEffects: card.inkedVariant.upgradedEffects
            ? append(card.inkedVariant.upgradedEffects)
            : undefined,
        }
      : null,
  };
}

const TRANSFORMATIVE_INK_EFFECTS: Record<string, Effect> = {
  ink_flow: { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
  frost_rune_shield: { type: "APPLY_BUFF", value: 1, buff: "WARD" },
  mythic_blow: { type: "DAMAGE_PER_TARGET_BLOCK", value: 1 },
  fortify: { type: "DRAW_CARDS", value: 1 },
  healing_script: { type: "GAIN_INK", value: 2 },
  rage_of_ages: { type: "TAKE_ENERGY_DEBT", value: 1 },
  final_chapter: { type: "DAMAGE_PER_DOT_STACKS", value: 1 },
  berserker_charge: { type: "NEXT_CARD_DOUBLE_DAMAGE", value: 1 },
  saga_of_blood: { type: "BLOCK_PER_EXHAUSTED_CARD", value: 2 },
  olympian_guard: { type: "GAIN_STRENGTH", value: 1 },
  labyrinth: { type: "RETAIN_CARDS", value: 1 },
  eye_of_ra: { type: "EXACT_INK_REWARD", value: 1 },
  forbidden_whisper: { type: "DAMAGE_PER_CLOG_IN_DISCARD", value: 3 },
  void_shield: { type: "BLOCK_PER_EXHAUSTED_CARD", value: 2 },
  quick_recovery: { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 1 },
  jaguars_blood: { type: "DAMAGE_PER_DOT_STACKS", value: 1 },
  ancient_grove: { type: "APPLY_BUFF", value: 3, buff: "THORNS" },
  bear_claw: { type: "DAMAGE_IF_TARGET_HAS_DEBUFF", value: 8, buff: "WEAK" },
  trickster_snare: { type: "EXACT_ENERGY_REWARD", value: 7 },
  annotated_thesis: { type: "COPY_LAST_CARD_TO_HAND", value: 1 },
  rune_storm: { type: "DAMAGE_PER_EXHAUSTED_CARD", value: 1 },
  spell_inscription: { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
  drum_strike: { type: "DAMAGE_PER_THIS_CARD_PLAYED", value: 3 },
  tempete_d_encre: { type: "NEXT_CARD_DOUBLE_DAMAGE", value: 1 },
};

const TRANSFORMATIVE_INK_TARGETING: Record<
  string,
  CardDefinition["targeting"]
> = {
  fortify: "ALL_ALLIES",
};

// Resolved before the card's own effects: the hit would remove the target's
// Block, and the Ink gained would fill the reserve this bonus needs empty.
const TRANSFORMATIVE_INK_FIRST = new Set(["mythic_blow", "eye_of_ra"]);

function applyTransformativeInk(card: CardDefinition): CardDefinition {
  const extra = TRANSFORMATIVE_INK_EFFECTS[card.id];
  if (!extra || !card.inkedVariant) return card;
  // The Ink version of a conditional hit is stronger; it does not strike twice.
  const isWeakerCopy = (effect: Effect) =>
    effect.type === "DAMAGE_IF_TARGET_HAS_DEBUFF" &&
    effect.type === extra.type &&
    effect.buff === extra.buff;
  const withExtra = (effects: Effect[]) => {
    const others = effects.filter((effect) => !isWeakerCopy(effect));
    return TRANSFORMATIVE_INK_FIRST.has(card.id)
      ? [extra, ...others]
      : [...others, extra];
  };
  return {
    ...card,
    inkedVariant: {
      ...card.inkedVariant,
      targeting: TRANSFORMATIVE_INK_TARGETING[card.id],
      description: `${card.inkedVariant.description} Ink transformation: ${extra.type}.`,
      effects: withExtra(card.inkedVariant.effects),
      upgradedEffects: card.inkedVariant.upgradedEffects
        ? withExtra(card.inkedVariant.upgradedEffects)
        : undefined,
    },
  };
}

function effectPattern(effects: Effect[]): string {
  return JSON.stringify(
    effects.map(({ value: _value, duration: _duration, ...effect }) => effect)
  );
}

function stableCardParity(id: string): number {
  return (
    [...id].reduce((total, character) => total + character.charCodeAt(0), 0) % 2
  );
}

function inkSpecializationCandidates(card: CardDefinition): Array<{
  effect: Effect;
  text: string;
}> {
  if (card.id === "ink_surge") {
    return [
      {
        effect: { type: "RETAIN_CARDS", value: 1 },
        text: "Retain another card for next turn.",
      },
    ];
  }
  if (card.characterId === "scribe") {
    return [
      {
        effect: { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
        text: "Upgrade a random card in your hand for this combat.",
      },
      {
        effect: { type: "COPY_LAST_CARD_TO_HAND", value: 1 },
        text: "Copy the last card played into your hand.",
      },
    ];
  }
  if (card.characterId === "bibliothecaire") {
    return [
      {
        effect: { type: "ARCHIVE_AND_DRAW", value: 1 },
        text: "Archive a card from your hand; it returns upgraded next turn. Draw a card.",
      },
      {
        effect: { type: "TOPDECK_FROM_DISCARD", value: 1 },
        text: "Put a card from your discard pile on top of your draw pile.",
      },
    ];
  }
  if (card.characterId === "griot") {
    return card.targeting === "SINGLE_ENEMY"
      ? [
          {
            effect: { type: "PROPAGATE_DOT", value: 1 },
            text: "Raise other enemies' Poison and Bleed to the target's concentration without adding to existing stacks.",
          },
          {
            effect: { type: "RHYTHM_REWARD", value: 1 },
            text: "Alternate Attack and Skill to gain Ink; every third beat draws a card and grants 1 Energy.",
          },
        ]
      : [
          {
            effect: { type: "RHYTHM_REWARD", value: 1 },
            text: "Alternate Attack and Skill to gain Ink; every third beat draws a card and grants 1 Energy.",
          },
        ];
  }
  if (card.characterId === "fou") {
    return [
      {
        effect: { type: "TAKE_ENERGY_DEBT", value: 1 },
        text: "Borrow 1 Energy now; repay it at the start of upcoming turns.",
      },
      {
        effect: { type: "EXACT_ENERGY_REWARD", value: 7 },
        text: "If this spends your last Energy, gain 7 Block.",
      },
      {
        effect: { type: "EXACT_INK_REWARD", value: 1 },
        text: "If your Ink is empty, gain 1 Energy.",
      },
    ];
  }

  const selfSafe = [
    {
      effect: {
        type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND",
        value: 1,
      } as Effect,
      text: "Return a non-Clog card from your discard pile to your hand.",
    },
    {
      effect: { type: "APPLY_BUFF", value: 2, buff: "THORNS" } as Effect,
      text: "Gain 2 Thorns.",
    },
    {
      effect: { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 } as Effect,
      text: "Upgrade a random card in your hand for this combat.",
    },
  ];
  const attackOnly = [
    {
      effect: { type: "DAMAGE_PER_EXHAUSTED_CARD", value: 2 } as Effect,
      text: "Deal 2 additional damage per exhausted card.",
    },
    {
      effect: { type: "DAMAGE_PER_CLOG_IN_DISCARD", value: 3 } as Effect,
      text: "Deal 3 additional damage per Clog in your discard pile.",
    },
    {
      effect: { type: "DAMAGE_PER_DOT_STACKS", value: 1 } as Effect,
      text: "Deal 1 additional damage per Poison or Bleed on the target.",
    },
  ];
  return card.type === "ATTACK" ? [...attackOnly, ...selfSafe] : selfSafe;
}

/** Their Ink version is written whole, with nothing to add. */
const WRITTEN_IN_INK = new Set([
  "heavy_strike",
  "brace",
  "iron_will",
  "double_strike",
  "shield_wall",
  "spirit_drum",
  "obsidian_jab",
  "permafrost_ward",
]);

/**
 * Completes the creative Ink pass without making every common card complex:
 * all uncommon/rare numeric variants and half of common numeric variants gain
 * a new role. Existing authored transformations always win.
 */
function applyCreativeInkSpecialization(card: CardDefinition): CardDefinition {
  if (!card.inkedVariant || TRANSFORMATIVE_INK_EFFECTS[card.id]) return card;
  if (WRITTEN_IN_INK.has(card.id)) return card;
  if (effectPattern(card.effects) !== effectPattern(card.inkedVariant.effects))
    return card;
  if (card.rarity === "COMMON" && stableCardParity(card.id) !== 0) return card;

  const existingTypes = new Set(
    card.inkedVariant.effects.map((effect) => effect.type)
  );
  const candidates = inkSpecializationCandidates(card);
  const offset = [...card.id].reduce(
    (sum, character) => sum + character.charCodeAt(0),
    0
  );
  const ordered = candidates.map(
    (_, index) => candidates[(index + offset) % candidates.length]!
  );
  const choice =
    ordered.find(({ effect }) => !existingTypes.has(effect.type)) ?? ordered[0];
  if (!choice) return card;

  return {
    ...card,
    inkedVariant: {
      ...card.inkedVariant,
      description: `${card.inkedVariant.description} ${choice.text}`,
      effects: [...card.inkedVariant.effects, choice.effect],
      upgradedEffects: card.inkedVariant.upgradedEffects
        ? [...card.inkedVariant.upgradedEffects, choice.effect]
        : undefined,
    },
  };
}

export const lootableCardDefinitions: CardDefinition[] = [
  ...baseLootableCardDefinitions,
  ...expansionCardDefinitions,
  ...pillarCardDefinitions,
  ...generatedEnemyMasteryCards,
]
  .map(applyCharacterPoolRebalance)
  .map(applyDistinctiveMechanics)
  .map(applyTransformativeInk)
  .map(applyCreativeInkSpecialization)
  .map(applyDotBlockLimit);
