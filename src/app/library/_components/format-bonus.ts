import { FIRST_ALLY_STORY } from "@/game/data/histoires";
import { isReducedByCap } from "@/game/engine/meta";
import type { Histoire, MetaBonus } from "@/game/schemas/meta";

type Translate = (key: string, options?: Record<string, unknown>) => string;

/** The bonus of a story, named after what it opens when it is the first one. */
export function formatStoryBonus(
  story: Histoire,
  bonus: MetaBonus,
  t: Translate
): string {
  return story.id === FIRST_ALLY_STORY.id && bonus.type === "ALLY_SLOTS"
    ? t("library.bonus.unlockAllies", { count: bonus.value })
    : formatBonus(bonus, t);
}

/**
 * What a story would really give, and the full bonus when a cap reduces it:
 * "+1 HP after each combat instead of 3: cap reached".
 */
export function formatStoryGain(
  story: Histoire,
  gain: MetaBonus,
  t: Translate
): string {
  const text = formatStoryBonus(story, gain, t);
  return isReducedByCap(story, gain) && "value" in story.bonus
    ? t("library.bonusReducedByCap", { bonus: text, full: story.bonus.value })
    : text;
}

/** Short text of a permanent story bonus, e.g. "+15 max HP". */
export function formatBonus(bonus: MetaBonus, t: Translate): string {
  switch (bonus.type) {
    case "EXTRA_DRAW":
      return t("library.bonus.extraDraw", { value: bonus.value });
    case "EXTRA_ENERGY_MAX":
      return t("library.bonus.extraEnergyMax", { value: bonus.value });
    case "EXTRA_INK_MAX":
      return t("library.bonus.extraInkMax", { value: bonus.value });
    case "INK_PER_CARD_CHANCE":
      return t("library.bonus.inkPerCardChance", { value: bonus.value });
    case "INK_PER_CARD_VALUE":
      return t("library.bonus.inkPerCardValue", { value: bonus.value });
    case "STARTING_INK":
      return t("library.bonus.startingInk", { value: bonus.value });
    case "STARTING_BLOCK":
      return t("library.bonus.startingBlock", { value: bonus.value });
    case "STARTING_STRENGTH":
      return t("library.bonus.startingStrength", { value: bonus.value });
    case "STARTING_FOCUS":
      return t("library.bonus.startingFocus", { value: bonus.value });
    case "STARTING_REGEN":
      return t("library.bonus.startingRegen", { value: bonus.value });
    case "FIRST_HIT_DAMAGE_REDUCTION":
      return t("library.bonus.firstHitDamageReduction", { value: bonus.value });
    case "EXTRA_HP":
      return t("library.bonus.extraHp", { value: bonus.value });
    case "EXTRA_HAND_AT_START":
      return t("library.bonus.extraHandAtStart", { value: bonus.value });
    case "ATTACK_BONUS":
      return t("library.bonus.attackBonus", { value: bonus.value });
    case "ALLY_SLOTS":
      return t("library.bonus.allySlots", { count: bonus.value });
    case "STARTING_GOLD":
      return t("library.bonus.startingGold", { value: bonus.value });
    case "EXTRA_CARD_REWARD_CHOICES":
      return t("library.bonus.extraCardRewardChoices", { value: bonus.value });
    case "RELIC_DISCOUNT":
      return t("library.bonus.relicDiscount", { value: bonus.value });
    case "LOOT_LUCK":
      return t("library.bonus.lootLuck", { value: bonus.value });
    case "UNLOCK_POWER_SLOT":
      return t("library.bonus.unlockPowerSlot", { slot: bonus.slot });
    case "HEAL_AFTER_COMBAT":
      return t("library.bonus.healAfterCombat", { value: bonus.value });
    case "HEAL_AFTER_ELITE_OR_BOSS":
      return t("library.bonus.healAfterEliteOrBoss", { value: bonus.value });
    case "HEAL_AFTER_COMBAT_FLAT":
      return t("library.bonus.healAfterCombatFlat", { value: bonus.value });
    case "EXHAUST_KEEP_CHANCE":
      return t("library.bonus.exhaustKeepChance", { value: bonus.value });
    case "SURVIVAL_ONCE":
      return t("library.bonus.survivalOnce");
    case "FREE_UPGRADE_PER_RUN":
      return t("library.bonus.freeUpgradePerRun");
    case "STARTING_UNCOMMON_CARD_CHOICE":
      return t("library.bonus.startingUncommonCardChoice");
    case "STARTING_RARE_CARD":
      return t("library.bonus.startingRareCard");
    case "REWARD_REROLLS":
      return t("library.bonus.rewardRerolls", { count: bonus.value });
    default:
      return t("library.permanentBonus");
  }
}
