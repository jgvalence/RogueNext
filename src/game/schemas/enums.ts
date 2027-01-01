import { z } from "zod";

export const CardType = z.enum(["ATTACK", "SKILL", "POWER", "STATUS", "CURSE"]);
export type CardType = z.infer<typeof CardType>;

export const Targeting = z.enum([
  "SINGLE_ENEMY",
  "ALL_ENEMIES",
  "SELF",
  "SINGLE_ALLY",
  "ALL_ALLIES",
]);
export type Targeting = z.infer<typeof Targeting>;

export const Rarity = z.enum(["STARTER", "COMMON", "UNCOMMON", "RARE"]);
export type Rarity = z.infer<typeof Rarity>;

export const RelicRarity = z.enum(["COMMON", "UNCOMMON", "RARE", "BOSS"]);
export type RelicRarity = z.infer<typeof RelicRarity>;

export const RoomType = z.enum(["COMBAT", "MERCHANT", "SPECIAL", "PRE_BOSS"]);
export type RoomType = z.infer<typeof RoomType>;

export const RunStatus = z.enum([
  "IN_PROGRESS",
  "VICTORY",
  "DEFEAT",
  "ABANDONED",
]);
export type RunStatus = z.infer<typeof RunStatus>;

export const EffectType = z.enum([
  "DAMAGE",
  "DAMAGE_PER_TARGET_BLOCK",
  "DAMAGE_EQUAL_BLOCK",
  "BLOCK",
  "HEAL",
  "DRAW_CARDS",
  "DOUBLE_POISON",
  "DAMAGE_PER_DEBUFF",
  "DAMAGE_IF_TARGET_HAS_DEBUFF",
  "DAMAGE_PER_THIS_CARD_PLAYED",
  "DAMAGE_PER_CURRENT_INK",
  "DAMAGE_PER_CLOG_IN_DISCARD",
  "DAMAGE_PER_EXHAUSTED_CARD",
  "DAMAGE_PER_DRAWN_THIS_TURN",
  "BLOCK_PER_CURRENT_INK",
  "GAIN_ENERGY",
  "GAIN_INK",
  "APPLY_BUFF",
  "APPLY_DEBUFF",
  "BLOCK_PER_DEBUFF",
  "BLOCK_PER_EXHAUSTED_CARD",
  "APPLY_BUFF_PER_DEBUFF",
  "APPLY_BUFF_PER_EXHAUSTED_CARD",
  "RETRIGGER_THORNS_ON_WEAK_ATTACK",
  "STRENGTH_ON_INK_SPENT",
  "KEEP_BLOCK",
  "DAMAGE_ON_EXHAUST",
  "BLOCK_EACH_TURN",
  "THORNS_EACH_TURN",
  "DRAW_ON_CLOG_DRAWN",
  "THIRD_CARD_REWARD",
  "QUIET_TURN_REWARD",
  "FROST_EACH_TURN",
  "ARCHIVE_REWARD",
  "STRENGTH_ON_EXHAUST",
  "DAMAGE_EACH_TURN",
  "BLOOD_EACH_TURN",
  "THORNS_ON_EXHAUST",
  "STRENGTH_ON_CLOG",
  "INK_ON_ALLY_ACTION",
  "BLOCK_ON_ALLY_ACTION",
  "DAMAGE_ON_INK_OVERFLOW",
  "BLOCK_ON_INK_OVERFLOW",
  "POISON_ON_EXHAUST",
  "DAMAGE_ON_UPGRADE",
  "BLEED_ON_REFRAIN",
  "BLEED_BEFORE_REFRAIN",
  "CYCLE_EACH_TURN",
  "DAMAGE_ON_RANDOM_DISCARD",
  "DAMAGE_ON_HEAL",
  "COSTLY_CARD_REWARD",
  "HERO_BLOCK_ON_ALLY_ACTION",
  "DISTILL_POISON",
  "DISTILL_LESS",
  "DAMAGE_PER_BORROWED_ENERGY",
  "POISON_PER_EXHAUSTED_CARD",
  "BURN_CLOGS",
  "BURN_CLOGS_IN_DISCARD",
  "DAMAGE_PER_THORNS",
  "DAMAGE_PER_REALM",
  "BLOCK_PER_CARD_IN_HAND",
  "DRAW_AND_READ",
  "VULNERABLE_IF_ATTACK_READ",
  "BLOCK_IF_SKILL_READ",
  "ENERGY_IF_POWER_READ",
  "UPGRADE_HAND",
  "INK_PER_UPGRADE",
  "STRIKE_PER_UPGRADED_IN_HAND",
  "BLOCK_ALLIES",
  "BLOCK_IF_NO_ALLY",
  "ALLY_ACTS_OR_DRAW",
  "TRIGGER_BLEED",
  "THORNS_IF_TARGET_WEAK",
  "OFFER_CHEAPEST_DISCARD",
  "SHORT_REFRAIN",
  "INK_ON_REFRAIN",
  "ALLY_ACTS",
  "ALLY_GUARD",
  "CALL_FAMILIAR",
  "SEND_ALLY_AWAY",
  "INK_STAIN",
  "INK_DEBT",
  "BLOCK_IF_NO_INK",
  "COIN_FLIP",
  "FREE_INKED_CARD",
  "DOUBLE_DOT",
  "NEXT_INK_DISCOUNT",
  "KEEP_BLOCK_NEXT_TURN",
  "DRAW_IF_TARGET_HAS_DEBUFF",
  "POISON_ON_WEAK_ATTACK",
  "SAP_NEXT_ATTACK",
  "DISCARD_CHOICE",
  "RETURN_NEXT_TURN",
  "KILL_REWARD",
  "EXHAUST_CLOGS_IN_DISCARD",
  "DAMAGE_IF_ATTACK_PLAYED",
  "DAMAGE_PER_CARD_IN_HAND",
  "BLOCK_PER_CARD_PLAYED",
  "DAMAGE_WITHOUT_BLOCK",
  "BLOCK_WITH_BLOCK",
  "STRENGTH_IF_ENEMY_DIED",
  "GAIN_STRENGTH",
  "GAIN_FOCUS",
  "EXHAUST",
  "DRAIN_INK",
  "ADD_CARD_TO_DRAW",
  "ADD_CARD_TO_DISCARD",
  "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND",
  "FREEZE_HAND_CARDS",
  "RETAIN_CARDS",
  "NEXT_DRAW_TO_DISCARD_THIS_TURN",
  "DISABLE_INK_POWER_THIS_TURN",
  "INCREASE_CARD_COST_THIS_TURN",
  "INCREASE_CARD_COST_NEXT_TURN",
  "REDUCE_DRAW_THIS_TURN",
  "REDUCE_DRAW_NEXT_TURN",
  "FORCE_DISCARD_RANDOM",
  "DAMAGE_BONUS_IF_UPGRADED_IN_HAND",
  "UPGRADE_RANDOM_CARD_IN_HAND",
  "DAMAGE_PER_DOT_STACKS",
  "NEXT_CARD_DOUBLE_DAMAGE",
  "RHYTHM_REWARD",
  "TAKE_ENERGY_DEBT",
  "COPY_LAST_CARD_TO_HAND",
  "TOPDECK_FROM_DISCARD",
  "ARCHIVE_AND_DRAW",
  "REVEAL_AND_REVERSE_TOP",
  "EMPTY_DRAW_PILE_BLOCK",
  "PROPAGATE_DOT",
  "EXACT_ENERGY_REWARD",
  "EXACT_INK_REWARD",
]);
export type EffectType = z.infer<typeof EffectType>;

export const BuffType = z.enum([
  "STRENGTH",
  "FOCUS",
  "VULNERABLE",
  "WEAK",
  "POISON",
  "THORNS",
  "BLEED",
  "WARD",
  "EXHAUST_ENERGY",
  "POISON_BURST",
  "STONEBOUND",
  "STUN",
  "STUN_IMMUNITY",
]);
export type BuffType = z.infer<typeof BuffType>;

export const InkPowerType = z.enum([
  // Scribe
  "CALLIGRAPHIE",
  "ENCRE_NOIRE",
  "SEAL",
  // Bibliothécaire
  "VISION",
  "INDEX",
  "SILENCE",
  // Griot
  "VENIN",
  "SAIGNEMENT",
  "GRISGRIS",
  // Fou
  "DOUBLE_MISE",
  "PACTE_SANG",
  "FRENETIQUE",
  // Legacy (conservés pour la compatibilité des saves existantes)
  "REWRITE",
  "LOST_CHAPTER",
]);
export type InkPowerType = z.infer<typeof InkPowerType>;

export const BiomeType = z.enum([
  "LIBRARY",
  "VIKING",
  "GREEK",
  "EGYPTIAN",
  "LOVECRAFTIAN",
  "AZTEC",
  "CELTIC",
  "RUSSIAN",
  "AFRICAN",
]);
export type BiomeType = z.infer<typeof BiomeType>;

export const EnemyRole = z.enum([
  "ASSAULT",
  "SUPPORT",
  "CONTROL",
  "TANK",
  "HYBRID",
]);
export type EnemyRole = z.infer<typeof EnemyRole>;

export const BiomeResource = z.enum([
  "PAGES",
  "RUNES",
  "LAURIERS",
  "GLYPHES",
  "FRAGMENTS",
  "OBSIDIENNE",
  "AMBRE",
  "SCEAUX",
  "MASQUES",
]);
export type BiomeResource = z.infer<typeof BiomeResource>;

export const CardArchetypeTag = z.enum([
  "BLEED",
  "BLOCK",
  "DRAW",
  "EXHAUST",
  "HEAL",
  "INK",
  "POISON",
  "STRENGTH",
]);
export type CardArchetypeTag = z.infer<typeof CardArchetypeTag>;
