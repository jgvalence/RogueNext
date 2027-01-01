import { getCardDefinitionById } from "../data";
import { allyDefinitions } from "../data/allies";
import { characterDefinitions } from "../data/characters";
import type { CardDefinition, CardInstance } from "../schemas/cards";
import type { Effect } from "../schemas/effects";
import { buildUpgradedCardDefinition } from "./card-upgrades";

/** What a hero carries when a relic is offered. */
export interface HeroKit {
  deck?: readonly CardInstance[];
  relicIds?: readonly string[];
  allyIds?: readonly string[];
  characterId?: string | null;
}

/** What a relic feeds on. "by card" leaves out relics, allies and ink powers. */
type Need =
  | "THORNS"
  | "POISON"
  | "BLEED"
  | "VULNERABLE"
  | "DEBUFF"
  | "DEBUFF_BY_CARD"
  | "VULNERABLE_BY_CARD"
  | "FOCUS_BY_CARD"
  | "EXHAUST"
  | "EXHAUST_WITHOUT_POWERS";

const RELIC_NEEDS: Partial<Record<string, Need>> = {
  celtic_grove_compass: "THORNS",
  egypt_scarab_idol: "POISON",
  venom_grimoire: "POISON",
  embalmers_wraps: "POISON",
  celtic_briar_seed: "BLEED",
  hemorrhage_codex: "BLEED",
  greek_medusa_eye: "VULNERABLE",
  aztec_jaguar_fang: "DEBUFF",
  greek_hydra_ichor: "DEBUFF_BY_CARD",
  celtic_morrigan_feather: "DEBUFF_BY_CARD",
  aztec_eagle_standard: "VULNERABLE_BY_CARD",
  egypt_ushabti_ward: "FOCUS_BY_CARD",
  spawn_void_ichor: "EXHAUST",
  surgeon_mi_go_tools: "EXHAUST",
  love_migo_lantern: "EXHAUST_WITHOUT_POWERS",
};

const THORNS_RELICS = [
  "warded_ribbon",
  "archon_ink_crown",
  "briar_codex",
  "shaman_storm_totem",
  "thorn_mantle",
  "runic_bulwark",
  "cernunnos_horn",
  "dagdas_club",
  "hels_crown",
  "hydra_scale",
  "viking_maiden_rune",
  "viking_hel_signet",
  "celtic_cernunnos_antler",
  "african_oya_anklet",
];
const POISON_RELICS = ["cultist_flayed_mask", "venom_pouch", "plague_vial"];
const BLEED_RELICS = ["bleeding_thistle", "crimson_covenant"];
const VULNERABLE_RELICS = [
  "apep_shadow_scale",
  "obsidian_mirror",
  "viking_raider_horn",
  "viking_hel_signet",
  "love_star_chart",
  "russian_koschei_needle",
];
const WEAK_RELICS = [
  "wyrm_venom_signet",
  "library_redaction_quill",
  "celtic_wild_hunt_horn",
];

const RELIC_SOURCES: Partial<Record<Need, readonly string[]>> = {
  THORNS: THORNS_RELICS,
  POISON: POISON_RELICS,
  BLEED: BLEED_RELICS,
  VULNERABLE: VULNERABLE_RELICS,
  DEBUFF: [
    ...POISON_RELICS,
    ...BLEED_RELICS,
    ...VULNERABLE_RELICS,
    ...WEAK_RELICS,
  ],
};

const givesThorns = ({ type, buff }: Effect) =>
  type === "THORNS_EACH_TURN" ||
  type === "THORNS_ON_EXHAUST" ||
  type === "FROST_EACH_TURN" ||
  (type.startsWith("APPLY_BUFF") && buff === "THORNS");
const applies =
  (debuff?: Effect["buff"]) =>
  ({ type, buff }: Effect) =>
    (type === "APPLY_DEBUFF" && (!debuff || buff === debuff)) ||
    (type === "POISON_ON_EXHAUST" && (!debuff || debuff === "POISON"));
const exhausts = ({ type }: Effect) => type === "EXHAUST";

const EFFECT_SOURCES: Record<Need, (effect: Effect) => boolean> = {
  THORNS: givesThorns,
  POISON: applies("POISON"),
  BLEED: applies("BLEED"),
  VULNERABLE: applies("VULNERABLE"),
  DEBUFF: applies(),
  DEBUFF_BY_CARD: applies(),
  VULNERABLE_BY_CARD: applies("VULNERABLE"),
  FOCUS_BY_CARD: ({ type }) =>
    type === "GAIN_FOCUS" || type === "ARCHIVE_REWARD",
  EXHAUST: exhausts,
  EXHAUST_WITHOUT_POWERS: exhausts,
};

function cardFeeds(card: CardDefinition, need: Need): boolean {
  // Playing a Power always exhausts it, and the lantern leaves Powers alone.
  if (card.type === "POWER") {
    if (need === "EXHAUST") return true;
    if (need === "EXHAUST_WITHOUT_POWERS") return false;
  }
  return [...card.effects, ...(card.inkedVariant?.effects ?? [])].some(
    EFFECT_SOURCES[need]
  );
}

function getCurrentDefinition(card: CardInstance): CardDefinition | undefined {
  const definition = getCardDefinitionById(card.definitionId);
  return definition && card.upgraded
    ? buildUpgradedCardDefinition(definition, card.upgradeBranch ?? "A")
    : definition;
}

/**
 * Whether the hero already has what a relic feeds on: a relic about Thorns is
 * dead weight for a hero who has none. Without a deck to read, none is ruled out.
 */
export function hasWhatRelicNeeds(
  relicId: string,
  { deck, relicIds = [], allyIds = [], characterId }: HeroKit
): boolean {
  const need = RELIC_NEEDS[relicId];
  if (!need || !deck?.length) return true;
  if (RELIC_SOURCES[need]?.some((id) => relicIds.includes(id))) return true;

  const isAnySource = need === "DEBUFF";
  const powers = characterDefinitions.find(
    ({ id }) => id === characterId
  )?.powers;
  if (powers?.includes("VENIN") && (need === "POISON" || isAnySource))
    return true;
  if (powers?.includes("SAIGNEMENT") && (need === "BLEED" || isAnySource))
    return true;

  const alliesCount =
    isAnySource ||
    need === "POISON" ||
    need === "BLEED" ||
    need === "VULNERABLE";
  if (
    alliesCount &&
    allyDefinitions.some(
      ({ id, abilities }) =>
        allyIds.includes(id) &&
        abilities.some(({ effects }) => effects.some(EFFECT_SOURCES[need]))
    )
  )
    return true;

  return deck.some((card) => {
    const definition = getCurrentDefinition(card);
    return definition !== undefined && cardFeeds(definition, need);
  });
}
