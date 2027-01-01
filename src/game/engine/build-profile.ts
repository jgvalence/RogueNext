import type { CardDefinition } from "../schemas/cards";

/** Roles describe usable effects, never a card's name or rarity. */
export const BUILD_PATHS = [
  "ink",
  "armor",
  "poison",
  "bleed",
  "draw",
  "exhaust",
  "discard",
  "strength",
  "rhythm",
  "archive",
  "upgrade",
  "debt",
] as const;
export type BuildPath = (typeof BUILD_PATHS)[number];
export type BuildRole = "enabler" | "payoff";
export type BuildProfile = Partial<Record<BuildPath, BuildRole[]>>;

export function getBuildProfile(card: CardDefinition): BuildProfile {
  const profile: BuildProfile = {};
  const add = (path: BuildPath, role: BuildRole) => {
    const roles = (profile[path] ??= []);
    if (!roles.includes(role)) roles.push(role);
  };
  if (card.inkCost > 0 || card.inkedVariant) add("ink", "payoff");
  if (card.type === "POWER") add("exhaust", "enabler");
  for (const effect of card.effects) {
    const type = effect.type;
    if (
      type === "GAIN_INK" ||
      type === "INK_PER_UPGRADE" ||
      type === "RHYTHM_REWARD" ||
      type === "INK_ON_ALLY_ACTION" ||
      type === "INK_ON_REFRAIN" ||
      type === "THIRD_CARD_REWARD" ||
      type === "BLOOD_EACH_TURN" ||
      type === "STRENGTH_ON_CLOG"
    )
      add("ink", "enabler");
    if (
      type === "BLOCK" ||
      type.startsWith("BLOCK_PER") ||
      type === "BLOCK_EACH_TURN" ||
      type === "BLOCK_ON_INK_OVERFLOW" ||
      type === "HERO_BLOCK_ON_ALLY_ACTION" ||
      type === "BLOCK_IF_SKILL_READ" ||
      type === "BLOCK_IF_NO_ALLY" ||
      type === "KEEP_BLOCK_NEXT_TURN" ||
      type === "DISTILL_POISON" ||
      effect.buff === "WARD"
    )
      add("armor", "enabler");
    if (
      type === "DAMAGE_EQUAL_BLOCK" ||
      effect.buff === "THORNS" ||
      type === "THORNS_EACH_TURN" ||
      type === "THORNS_IF_TARGET_WEAK" ||
      type === "THORNS_ON_EXHAUST" ||
      type === "FROST_EACH_TURN" ||
      type === "KEEP_BLOCK" ||
      type === "DAMAGE_PER_THORNS" ||
      type === "RETRIGGER_THORNS_ON_WEAK_ATTACK"
    )
      add("armor", "payoff");
    for (const [buff, path] of [
      ["POISON", "poison"],
      ["BLEED", "bleed"],
    ] as const) {
      if (type === "APPLY_DEBUFF" && effect.buff === buff && effect.value > 0)
        add(path, "enabler");
      if (
        (effect.buff === buff || effect.scalingBuff === buff) &&
        !["APPLY_DEBUFF", "APPLY_BUFF"].includes(type)
      )
        add(path, "payoff");
      if (
        type === "PROPAGATE_DOT" ||
        type === "DOUBLE_DOT" ||
        type === "DAMAGE_PER_DOT_STACKS"
      )
        add(path, "payoff");
    }
    if (
      type === "DOUBLE_POISON" ||
      type === "DISTILL_POISON" ||
      effect.buff === "POISON_BURST"
    )
      add("poison", "payoff");
    if (type === "POISON_ON_EXHAUST" || type === "POISON_PER_EXHAUSTED_CARD")
      add("poison", "enabler");
    if (type === "BLEED_ON_REFRAIN" || type === "TRIGGER_BLEED")
      add("bleed", "payoff");
    if (
      type === "DRAW_CARDS" ||
      type === "DRAW_AND_READ" ||
      type === "ALLY_ACTS_OR_DRAW" ||
      type === "SEND_ALLY_AWAY" ||
      type === "ARCHIVE_AND_DRAW" ||
      type === "THIRD_CARD_REWARD" ||
      type === "DRAW_ON_CLOG_DRAWN" ||
      type === "QUIET_TURN_REWARD" ||
      type === "CYCLE_EACH_TURN" ||
      type === "COSTLY_CARD_REWARD"
    )
      add("draw", "enabler");
    if (
      type === "DAMAGE_PER_DRAWN_THIS_TURN" ||
      effect.damageBonus?.trigger === "PLAYER_DRAW" ||
      type === "EMPTY_DRAW_PILE_BLOCK" ||
      type === "BLOCK_PER_CARD_IN_HAND"
    )
      add("draw", "payoff");
    if (
      type === "EXHAUST" ||
      type === "BURN_CLOGS" ||
      type === "OFFER_CHEAPEST_DISCARD"
    )
      add("exhaust", "enabler");
    if (
      type.includes("PER_EXHAUSTED") ||
      type === "DAMAGE_ON_EXHAUST" ||
      type === "STRENGTH_ON_EXHAUST" ||
      type === "THORNS_ON_EXHAUST" ||
      type === "POISON_ON_EXHAUST" ||
      effect.buff === "EXHAUST_ENERGY"
    )
      add("exhaust", "payoff");
    if (
      type === "FORCE_DISCARD_RANDOM" ||
      type === "CYCLE_EACH_TURN" ||
      type === "NEXT_DRAW_TO_DISCARD_THIS_TURN" ||
      type === "ADD_CARD_TO_DISCARD"
    )
      add("discard", "enabler");
    if (
      type === "DAMAGE_PER_CLOG_IN_DISCARD" ||
      type === "STRENGTH_ON_CLOG" ||
      type === "BURN_CLOGS" ||
      type === "DAMAGE_ON_RANDOM_DISCARD" ||
      type === "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND"
    )
      add("discard", "payoff");
    if (
      type === "GAIN_STRENGTH" ||
      type === "OFFER_CHEAPEST_DISCARD" ||
      type === "STRENGTH_ON_INK_SPENT" ||
      type === "STRENGTH_ON_EXHAUST" ||
      type === "STRENGTH_ON_CLOG" ||
      type === "BLOOD_EACH_TURN" ||
      effect.buff === "STRENGTH"
    )
      add("strength", "enabler");
    if (type === "STRENGTH_ON_INK_SPENT") add("ink", "payoff");
    if (type === "DAMAGE" && card.type === "ATTACK") add("strength", "payoff");
    if (type === "RHYTHM_REWARD") {
      add("rhythm", "enabler");
      add("rhythm", "payoff");
    }
    if (
      type === "ARCHIVE_AND_DRAW" ||
      type === "TOPDECK_FROM_DISCARD" ||
      type === "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND" ||
      type === "REVEAL_AND_REVERSE_TOP" ||
      type === "RETAIN_CARDS"
    )
      add("archive", "enabler");
    if (
      type === "EMPTY_DRAW_PILE_BLOCK" ||
      type === "ARCHIVE_REWARD" ||
      effect.damageBonus?.trigger === "ARCHIVE" ||
      type === "DAMAGE_PER_DRAWN_THIS_TURN"
    )
      add("archive", "payoff");
    if (
      type === "UPGRADE_RANDOM_CARD_IN_HAND" ||
      type === "UPGRADE_HAND" ||
      type === "ARCHIVE_AND_DRAW"
    )
      add("upgrade", "enabler");
    if (
      type === "DAMAGE_BONUS_IF_UPGRADED_IN_HAND" ||
      type === "DAMAGE_ON_UPGRADE" ||
      type === "STRIKE_PER_UPGRADED_IN_HAND" ||
      type === "COPY_LAST_CARD_TO_HAND"
    )
      add("upgrade", "payoff");
    if (
      type === "SHORT_REFRAIN" ||
      type === "INK_ON_REFRAIN" ||
      type === "BLEED_ON_REFRAIN"
    )
      add("rhythm", "payoff");
    if (type === "TAKE_ENERGY_DEBT") add("debt", "enabler");
    if (
      type === "BLOCK_IF_NO_INK" ||
      type === "DAMAGE_PER_BORROWED_ENERGY" ||
      type === "EXACT_ENERGY_REWARD" ||
      type === "EXACT_INK_REWARD" ||
      type === "NEXT_CARD_DOUBLE_DAMAGE"
    )
      add("debt", "payoff");
    if (
      type === "DAMAGE_PER_CURRENT_INK" ||
      type === "BLOCK_PER_CURRENT_INK" ||
      type === "INK_STAIN" ||
      type === "DAMAGE_ON_INK_OVERFLOW" ||
      type === "BLOCK_ON_INK_OVERFLOW" ||
      type === "FREE_INKED_CARD"
    )
      add("ink", "payoff");
  }
  if (card.onRandomDiscardEffects?.length) add("discard", "payoff");
  const per = card.costReduction?.per;
  if (per === "ARCHIVE_MOVE" || per === "ARCHIVED_TURN")
    add("archive", "payoff");
  if (per === "REFRAIN") add("rhythm", "payoff");
  if (per === "UPGRADED_IN_HAND") add("upgrade", "payoff");
  if (card.energyOnCredit) add("debt", "enabler");
  return profile;
}
