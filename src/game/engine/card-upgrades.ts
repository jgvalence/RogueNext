import type {
  CardDefinition,
  CardUpgrade,
  CardUpgradeBranch,
} from "../schemas/cards";
import type { Effect } from "../schemas/effects";
import type { CardInstance } from "../schemas/cards";
import { getUpgradeDirections } from "./upgrade-directions";

/*
 * Upgrade A is the stronger card: its numbers go up and nothing is added.
 * Upgrade B is another card: half of that gain, and an effect of its own.
 * Some costly cards make it a choice of cost instead: one upgrade costs 1 Energy
 * less and changes nothing else, the other one takes the whole gain.
 */

/** The upgrade that costs 1 Energy less. Never on a card that would cost 0. */
const CHEAPER_UPGRADE: Readonly<Record<string, CardUpgradeBranch>> = {
  annotation: "A",
  mythic_blow: "A",
  rage_of_ages: "A",
  curse_word: "A",
  folk_epic: "A",
  bestiary_elite_sekhmet_chosen: "A",
  bestiary_elite_huitzilopochtli_enforcer: "A",
  bestiary_elite_morrigan_chosen: "A",
  bestiary_elite_jormungandr_spawn: "A",
  bestiary_elite_anubis_champion: "A",
  bestiary_elite_wild_hunt_hound: "A",
  meditation: "A",
  frost_witch: "A",
  cosmic_archive: "A",
  fates_decree: "A",
  saga_keeper: "A",
  bestiary_elite_minotaur: "A",
  bestiary_elite_koschei_herald: "A",
  bestiary_elite_legba_emissary: "A",
  epic_saga: "A",
  olympian_scripture: "A",
  blood_codex: "A",
  green_man_verse: "A",
  cosmic_spider: "A",
  tempete_d_encre: "A",
  bestiary_elite_valkyrie: "A",
  bestiary_elite_elder_hybrid: "A",
  bestiary_elite_quetzal_harbinger: "A",
  labyrinth: "A",
  starborn_omen: "A",
  eclipse_vow: "A",
  ancient_grove: "A",
  scribes_judgment: "A",
  griot_legacy: "A",
  heavy_strike: "B",
  rune_storm: "B",
  spell_inscription: "B",
  iron_bard: "B",
  venin_du_serpent: "B",
  ancient_ward: "B",
  titans_wrath: "B",
  void_scripture: "B",
  double_ou_rien: "B",
  berserker_charge: "B",
  buffalo_charge: "B",
  koschei_strike: "A",
  rituel_interdit: "A",
  obsidian_ward: "A",
  hummingbird_strike: "A",
  final_chapter: "A",
  odin_script: "A",
  ancestral_verse: "A",
  celtic_illumination: "A",
  necrotic_words: "A",
  embalmed_tome: "A",
  blizzard_verse: "A",
  oral_history: "A",
  eye_of_ra: "A",
  plague_of_words: "B",
  leshy_ward: "B",
  quetzal_shield: "B",
  desert_wisdom: "B",
  permafrost_ward: "B",
  olympian_cleave: "B",
  anubis_strike: "B",
  jaguar_pounce: "B",
  iron_samovar: "B",
};

export function boostEffectsForUpgrade(effects: Effect[]): Effect[] {
  return effects.map((effect) => {
    switch (effect.type) {
      case "DAMAGE":
      case "BLOCK":
      case "HEAL":
      case "GAIN_INK":
        return {
          ...effect,
          value: Math.max(Math.floor(effect.value * 1.5), effect.value + 1),
        };
      case "DRAW_CARDS":
      case "GAIN_ENERGY":
      case "GAIN_STRENGTH":
      case "GAIN_FOCUS":
      case "DAMAGE_PER_DEBUFF":
      case "DAMAGE_PER_THIS_CARD_PLAYED":
      case "BLOCK_PER_DEBUFF":
      case "APPLY_BUFF_PER_DEBUFF":
      case "APPLY_BUFF":
      case "APPLY_DEBUFF":
        return { ...effect, value: effect.value + 1 };
      default:
        return effect;
    }
  });
}

function buildUpgradedDescriptionFromEffects(def: CardDefinition): string {
  return replaceValuesInDescription(
    def.description,
    def.effects,
    boostEffectsForUpgrade(def.effects)
  );
}

function replaceValuesInDescription(
  description: string,
  baseEffects: Effect[],
  upgradedEffects: Effect[]
): string {
  let nextDescription = description;
  for (let i = 0; i < baseEffects.length; i += 1) {
    const base = baseEffects[i];
    const boosted = upgradedEffects[i];
    if (!base || !boosted || base.value === boosted.value) continue;
    nextDescription = nextDescription.replace(
      new RegExp(`\\b${base.value}\\b`),
      String(boosted.value)
    );
  }
  return nextDescription;
}

export function buildUpgradedCardDefinition(
  def: CardDefinition,
  branch: CardUpgradeBranch = "A"
): CardDefinition {
  const selectedUpgrade = getCardUpgrade(def, branch);
  const baseKeys = new Set(def.effects.map(withoutValue));
  const inkEffects = keepRaisedValues(
    getUpgradedInkedEffects(def, branch),
    def.effects,
    selectedUpgrade.effects
  );
  const inkKeys = new Set(inkEffects.map(withoutValue));
  const inkTarget = def.inkedVariant?.targeting ?? def.targeting;
  const branchSpecificInkedEffects = selectedUpgrade.effects.filter(
    (effect) =>
      !baseKeys.has(withoutValue(effect)) &&
      !inkKeys.has(withoutValue(effect)) &&
      isCompatibleUpgradeEffect(effect, inkTarget)
  );
  const upgradedInkedVariant = def.inkedVariant
    ? {
        ...def.inkedVariant,
        effects: [...inkEffects, ...branchSpecificInkedEffects],
        description:
          (branch === "A" && !CHEAPER_UPGRADE[def.id]
            ? def.inkedVariant.upgradedDescription
            : undefined) ??
          replaceValuesInDescription(
            def.inkedVariant.description,
            def.inkedVariant.effects,
            inkEffects
          ),
      }
    : null;

  if (selectedUpgrade) {
    return {
      ...def,
      description: selectedUpgrade.description,
      energyCost:
        selectedUpgrade.energyCost !== undefined
          ? selectedUpgrade.energyCost
          : def.energyCost,
      effects: selectedUpgrade.effects,
      onRandomDiscardEffects:
        selectedUpgrade.onRandomDiscardEffects ?? def.onRandomDiscardEffects,
      inkedVariant: upgradedInkedVariant,
    };
  }

  return {
    ...def,
    description: buildUpgradedDescriptionFromEffects(def),
    effects: boostEffectsForUpgrade(def.effects),
    onRandomDiscardEffects: boostEffectsForUpgrade(
      def.onRandomDiscardEffects ?? []
    ),
    inkedVariant: upgradedInkedVariant,
  };
}

function withoutValue({
  value: _value,
  duration: _duration,
  ...effect
}: Effect): string {
  return JSON.stringify(effect);
}

/** The effects of `base`, raised to `share` of what they become in `upgraded`. */
function raise(base: Effect[], upgraded: Effect[], share: number): Effect[] {
  return base.map((effect) => {
    const target = upgraded.find(
      (candidate) => withoutValue(candidate) === withoutValue(effect)
    );
    return target
      ? {
          ...effect,
          value:
            effect.value + Math.trunc((target.value - effect.value) * share),
        }
      : effect;
  });
}

/** How much of the full gain an upgrade takes. */
function getGainShare(def: CardDefinition, branch: CardUpgradeBranch): number {
  const cheaper = CHEAPER_UPGRADE[def.id];
  if (cheaper) return cheaper === branch ? 0 : 1;
  return branch === "A" ? 1 : 0.5;
}

/** The full gain of a card: what its data says, or the usual raise. */
function getFullUpgrade(def: CardDefinition): CardUpgrade {
  return (
    def.upgrade ?? {
      description: buildUpgradedDescriptionFromEffects(def),
      effects: boostEffectsForUpgrade(def.effects),
      onRandomDiscardEffects: boostEffectsForUpgrade(
        def.onRandomDiscardEffects ?? []
      ),
    }
  );
}

function getUpgradedInkedEffects(
  def: CardDefinition,
  branch: CardUpgradeBranch
): Effect[] {
  if (!def.inkedVariant) return [];
  const { effects, upgradedEffects } = def.inkedVariant;
  const full = upgradedEffects ?? boostEffectsForUpgrade(effects);
  const share = getGainShare(def, branch);
  return share === 1 ? full : raise(effects, full, share);
}

/** Spending Ink never gives less than what the upgrade gives without it. */
function keepRaisedValues(
  inked: Effect[],
  base: Effect[],
  upgraded: Effect[]
): Effect[] {
  return inked.map((effect) => {
    const isSame = (other: Effect) =>
      withoutValue(other) === withoutValue(effect);
    const before = base.find(isSame)?.value ?? Infinity;
    const after = upgraded.find(isSame)?.value ?? 0;
    // A lower number can also be a gain, such as fewer HP lost.
    return after > before && after > effect.value
      ? { ...effect, value: after }
      : effect;
  });
}

function isCompatibleUpgradeEffect(
  effect: Effect,
  targeting: CardDefinition["targeting"]
): boolean {
  if (effect.type.startsWith("DAMAGE") || effect.type === "DOUBLE_POISON")
    return targeting === "SINGLE_ENEMY" || targeting === "ALL_ENEMIES";
  if (effect.type === "PROPAGATE_DOT") return targeting === "SINGLE_ENEMY";
  return true;
}

function buildAlternativeUpgrade(def: CardDefinition): CardUpgrade {
  // These cards offer a deliberate second build direction instead of the
  // class-wide default. Keep their base signatures in both branches.
  const authoredAlternatives: Record<string, { effect: Effect; text: string }> =
    {
      curse_word: {
        effect: { type: "GAIN_INK", value: 2 },
        text: " Gain 2 Ink.",
      },
      plague_of_words: {
        effect: { type: "PROPAGATE_DOT", value: 1 },
        text: " Spread the target's Poison and Bleed concentration to other enemies.",
      },
      sealed_tome: {
        effect: { type: "ARCHIVE_AND_DRAW", value: 1 },
        text: " Archive a card; it returns upgraded next turn. Draw a card.",
      },
      healing_script: {
        effect: { type: "ARCHIVE_AND_DRAW", value: 1 },
        text: " Archive a card; it returns upgraded next turn. Draw a card.",
      },
      // The more cards stay in hand, the harder it hits next turn.
      bestiary_normal_abyssal_whisperer: {
        effect: { type: "RETAIN_CARDS", value: 1 },
        text: " Retain another random card in your hand for the next turn.",
      },
    };
  const authored = authoredAlternatives[def.id];
  const effects = raise(
    def.effects,
    getFullUpgrade(def).effects,
    getGainShare(def, "B")
  );
  const describe = (text: string) =>
    `${replaceValuesInDescription(def.description, def.effects, effects)}${text}`;
  if (authored && isCompatibleUpgradeEffect(authored.effect, def.targeting)) {
    return {
      description: describe(authored.text),
      effects: [...effects, authored.effect],
      onRandomDiscardEffects: def.onRandomDiscardEffects,
    };
  }
  const identityCandidates: Effect[] =
    def.characterId === "griot"
      ? def.targeting === "SINGLE_ENEMY"
        ? [
            { type: "RHYTHM_REWARD", value: 1 },
            { type: "PROPAGATE_DOT", value: 1 },
          ]
        : [{ type: "RHYTHM_REWARD", value: 1 }]
      : def.characterId === "fou"
        ? [
            { type: "EXACT_ENERGY_REWARD", value: 6 },
            { type: "TAKE_ENERGY_DEBT", value: 1 },
            { type: "EXACT_INK_REWARD", value: 1 },
          ]
        : def.characterId === "scribe"
          ? [
              { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
              { type: "COPY_LAST_CARD_TO_HAND", value: 1 },
            ]
          : def.characterId === "bibliothecaire"
            ? [
                { type: "TOPDECK_FROM_DISCARD", value: 1 },
                { type: "ARCHIVE_AND_DRAW", value: 1 },
              ]
            : [];
  // Neutral cards express their biome instead of receiving the old generic
  // "costs one less" branch. This makes the second choice a build direction.
  const biomeCandidates: Partial<Record<CardDefinition["biome"], Effect[]>> = {
    VIKING: [
      { type: "DAMAGE_PER_EXHAUSTED_CARD", value: 2 },
      { type: "APPLY_BUFF_PER_EXHAUSTED_CARD", value: 1, buff: "STRENGTH" },
    ],
    GREEK: [
      { type: "TAKE_ENERGY_DEBT", value: 1 },
      { type: "EXACT_ENERGY_REWARD", value: 7 },
    ],
    EGYPTIAN: [
      { type: "ARCHIVE_AND_DRAW", value: 1 },
      { type: "TOPDECK_FROM_DISCARD", value: 1 },
    ],
    LOVECRAFTIAN: [{ type: "DAMAGE_PER_CLOG_IN_DISCARD", value: 3 }],
    AZTEC: [
      { type: "DAMAGE_PER_DOT_STACKS", value: 1 },
      { type: "EXACT_INK_REWARD", value: 1 },
    ],
    CELTIC: [
      { type: "BLOCK_PER_EXHAUSTED_CARD", value: 2 },
      { type: "APPLY_BUFF", value: 2, buff: "THORNS" },
    ],
    RUSSIAN: [
      { type: "COPY_LAST_CARD_TO_HAND", value: 1 },
      { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 1 },
    ],
    AFRICAN: [
      { type: "RHYTHM_REWARD", value: 1 },
      { type: "PROPAGATE_DOT", value: 1 },
    ],
    LIBRARY: [
      { type: "UPGRADE_RANDOM_CARD_IN_HAND", value: 1 },
      { type: "TOPDECK_FROM_DISCARD", value: 1 },
    ],
  };
  const genericCandidates: Effect[] = [
    ...(biomeCandidates[def.biome] ?? []),
    ...(def.type === "ATTACK"
      ? [
          {
            type: "DAMAGE_IF_TARGET_HAS_DEBUFF",
            value: 5,
            buff: "WEAK",
          } as Effect,
          { type: "NEXT_CARD_DOUBLE_DAMAGE", value: 1 } as Effect,
        ]
      : [
          { type: "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", value: 1 } as Effect,
          { type: "RETAIN_CARDS", value: 1 } as Effect,
        ]),
  ];
  const gainsInk = def.effects.some(
    ({ type }) => type === "GAIN_INK" || type === "RHYTHM_REWARD"
  );
  const upgradeA = getCardUpgrade(def, "A").effects;
  const getEnergyGain = (effects: Effect[]) =>
    effects.find(({ type }) => type === "GAIN_ENERGY")?.value ?? 0;
  const energyFromA = getEnergyGain(upgradeA) - getEnergyGain(def.effects);
  const candidates = [
    ...getUpgradeDirections(def),
    ...identityCandidates,
    ...genericCandidates,
  ]
    // When upgrade A already gives this Energy, whatever the Ink, the same bonus
    // under condition would never be worth taking.
    .map((effect) =>
      effect.type === "EXACT_INK_REWARD" && energyFromA > 0
        ? { ...effect, value: energyFromA + 1 }
        : effect
    )
    .filter(
      (effect) =>
        isCompatibleUpgradeEffect(effect, def.targeting) &&
        // A Power is neither an Attack nor a Skill: it never adds a beat.
        !(effect.type === "RHYTHM_REWARD" && def.type === "POWER") &&
        // The card fills the Ink first, so "if your Ink is empty" never happens.
        !(effect.type === "EXACT_INK_REWARD" && gainsInk)
    );
  const existingTypes = new Set(
    [...def.effects, ...upgradeA].map((effect) => effect.type)
  );
  const bonusEffect =
    candidates.find((candidate) => !existingTypes.has(candidate.type)) ??
    candidates[0]!;
  const debuffNames: Partial<Record<NonNullable<Effect["buff"]>, string>> = {
    WEAK: "Weak",
    VULNERABLE: "Vulnerable",
    POISON: "Poison",
  };
  const bonusDescriptions: Partial<Record<Effect["type"], string>> = {
    UPGRADE_RANDOM_CARD_IN_HAND:
      " Upgrade a random card in your hand for this combat.",
    COPY_LAST_CARD_TO_HAND: " Copy the last card played into your hand.",
    TOPDECK_FROM_DISCARD:
      " Put a card from your discard pile on top of your draw pile.",
    ARCHIVE_AND_DRAW:
      " Archive a card from your hand; it returns upgraded next turn. Draw a card.",
    RHYTHM_REWARD:
      " Alternate Attack and Skill to gain Ink; every third beat draws a card and grants 1 Energy.",
    PROPAGATE_DOT:
      " Raise other enemies' Poison and Bleed to the target's concentration without adding to existing stacks.",
    EXACT_ENERGY_REWARD: ` If this spends your last Energy, gain ${bonusEffect.value} Block.`,
    TAKE_ENERGY_DEBT: ` Borrow ${bonusEffect.value} Energy now; repay it at the start of upcoming turns.`,
    EXACT_INK_REWARD: ` If your Ink is empty, gain ${bonusEffect.value} Energy.`,
    DAMAGE_PER_EXHAUSTED_CARD: ` Deal ${bonusEffect.value} additional damage per exhausted card.`,
    APPLY_BUFF_PER_EXHAUSTED_CARD: ` Gain ${bonusEffect.value} Strength per exhausted card.`,
    DAMAGE_PER_CLOG_IN_DISCARD: ` Deal ${bonusEffect.value} additional damage per Clog in your discard pile.`,
    DAMAGE_PER_DOT_STACKS: ` Deal ${bonusEffect.value} additional damage per Poison or Bleed on the target.`,
    DAMAGE_PER_DEBUFF: ` Deal ${bonusEffect.value} additional damage per ${debuffNames[bonusEffect.buff ?? "WEAK"]} on the target.`,
    BLOCK_PER_DEBUFF: ` Gain ${bonusEffect.value} Block per ${debuffNames[bonusEffect.buff ?? "WEAK"]} on enemies.`,
    DAMAGE_PER_DRAWN_THIS_TURN: ` Deal ${bonusEffect.value} additional damage per card drawn this turn.`,
    BLOCK_PER_EXHAUSTED_CARD: ` Gain ${bonusEffect.value} Block per exhausted card.`,
    APPLY_BUFF: ` Gain ${bonusEffect.value} Thorns.`,
    MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND:
      " Return a non-Clog card from your discard pile to your hand.",
    DAMAGE_IF_TARGET_HAS_DEBUFF: ` Deal ${bonusEffect.value} additional damage if the target is Weak.`,
    NEXT_CARD_DOUBLE_DAMAGE:
      " Double the damage of your next card that deals any.",
    RETAIN_CARDS: " Retain another random card in your hand for the next turn.",
  };
  const bonusDescription =
    bonusDescriptions[bonusEffect.type] ?? ` Trigger ${bonusEffect.type}.`;
  return {
    description: describe(bonusDescription),
    effects: [...effects, bonusEffect],
    onRandomDiscardEffects: def.onRandomDiscardEffects,
  };
}

/** Whether playing this card, inked or not, takes a card back from the discard. */
export function takesCardBack(
  card: CardInstance,
  def: CardDefinition | undefined
): boolean {
  if (!def) return false;
  const effects = card.upgraded
    ? getCardUpgrade(def, card.upgradeBranch ?? "A").effects
    : def.effects;
  return [...effects, ...(def.inkedVariant?.effects ?? [])].some(
    (effect) => effect.type === "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND"
  );
}

export function getCardUpgrade(
  def: CardDefinition,
  branch: CardUpgradeBranch = "A"
): CardUpgrade {
  if (def.upgradeBranches) {
    return def.upgradeBranches[branch === "A" ? 0 : 1];
  }
  if (CHEAPER_UPGRADE[def.id] === branch) {
    return {
      energyCost: def.energyCost - 1,
      description: def.description,
      effects: def.effects,
      onRandomDiscardEffects: def.onRandomDiscardEffects,
    };
  }
  return branch === "B" ? buildAlternativeUpgrade(def) : getFullUpgrade(def);
}

export function getCardUpgradeBranches(
  def: CardDefinition
): [CardUpgrade, CardUpgrade] {
  return [getCardUpgrade(def, "A"), getCardUpgrade(def, "B")];
}
