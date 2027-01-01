import { registerBossInkSpent } from "./boss-progress";
import { getInkRage, triggerInkRage } from "./ink-rage";
import {
  registerCardPlay,
  triggerExhaustPowers,
} from "./lasting-power-triggers";
import { rewardReceivedClog } from "./lasting-powers";
import { registerRealmPlayed, triggerUpgradePowers } from "./pillar-effects";
import {
  getInkCost,
  isNextInkFree,
  keepHalfPlayed,
  spendInkDiscount,
} from "./creature-effects";
import { gainInk } from "./ink-gain";
import { getCardEnergyCost, spendCostlyCardDiscount } from "./card-cost";
import { appendCombatFeedback, collectCombatFeedback } from "./combat-feedback";
import {
  addEnergyDebt,
  applyScribeOpening,
  getScribeOpeningBlock,
} from "./opening-traits";
import type { CombatState } from "../schemas/combat-state";
import type { CardDefinition, CardUpgradeBranch } from "../schemas/cards";
import type { Targeting } from "../schemas/enums";
import { buildUpgradedCardDefinition, getCardUpgrade } from "./card-upgrades";
import { moveCardToDiscard, moveCardToExhaust } from "./deck";
import { getConditionalDamageBonus, isPrintedHit, raiseDamage } from "./damage";
import {
  applyBlockToTarget,
  resolveEffects,
  type EffectTarget,
} from "./effects";
import type { RNG } from "./rng";
import {
  getArchivistCardCostModifier,
  getArchivistEffectiveCardDefinition,
  getArchivistEffectiveUpgradeState,
  isArchivistCardTextRedacted,
  synchronizeArchivistCombatState,
} from "./archivist";
import { registerChapterGuardianAttackCardPlayed } from "./chapter-guardian";
import { registerBabaYagaAttackCardPlayed } from "./baba-yaga";
import {
  isCardWebbed,
  registerAnansiCardPlayed,
  releaseWebbedCard,
  synchronizeAnansiCombatState,
} from "./anansi-weaver";
import { synchronizeCernunnosCombatState } from "./cernunnos-shade";
import {
  beginDagdaCard,
  endDagdaCard,
  synchronizeDagdaCombatState,
} from "./dagda-shadow";
import {
  registerNyarlathotepCardPlayed,
  synchronizeNyarlathotepCombatState,
} from "./nyarlathotep";
import {
  getCardPetrifiedCostBonus,
  registerMedusaCardPlayed,
  releasePetrifiedCard,
  synchronizeMedusaCombatState,
} from "./medusa";
import { beginHydraPlayerAction, synchronizeHydraCombatState } from "./hydra";
import { synchronizeKoscheiCombatState } from "./koschei";
import {
  beginEliteCard,
  eraseCardPlayed,
  isCardSqueezed,
  registerEliteCardPlayed,
} from "./elite-rules";
import { registerWeaverCardPlayed } from "./late-enemies";
import { registerOrdinaryCardPlayed } from "./ordinary-rules";
import { synchronizeOsirisCombatState } from "./osiris-judgment";
import { synchronizeQuetzalcoatlCombatState } from "./quetzalcoatl";
import { synchronizeRaCombatState } from "./ra-avatar";
import { amplifyEffectsForInkRelic, applyRelicsOnInkSpent } from "./relics";
import { synchronizeShubCombatState } from "./shub-spawn";
import { synchronizeSoundiataCombatState } from "./soundiata-spirit";
import {
  registerTezcatlipocaCardPlayed,
  synchronizeTezcatlipocaCombatState,
} from "./tezcatlipoca";

function synchronizeBossStates(state: CombatState): CombatState {
  return synchronizeKoscheiCombatState(
    synchronizeHydraCombatState(
      synchronizeMedusaCombatState(
        synchronizeQuetzalcoatlCombatState(
          synchronizeTezcatlipocaCombatState(
            synchronizeOsirisCombatState(
              synchronizeShubCombatState(
                synchronizeNyarlathotepCombatState(
                  synchronizeSoundiataCombatState(
                    synchronizeAnansiCombatState(
                      synchronizeCernunnosCombatState(
                        synchronizeDagdaCombatState(
                          synchronizeRaCombatState(state)
                        )
                      )
                    )
                  )
                )
              )
            )
          )
        )
      )
    )
  );
}

const getPrintedEnergyCost = (
  definition: CardDefinition,
  upgraded: boolean,
  branch: CardUpgradeBranch
) =>
  (upgraded ? getCardUpgrade(definition, branch) : null)?.energyCost ??
  definition.energyCost;

function getEffectiveCardEnergyCost(
  state: CombatState,
  definition: CardDefinition,
  instanceId: string,
  upgraded: boolean,
  upgradeBranch: CardUpgradeBranch = "A"
): number {
  const petrifiedCostBonus = getCardPetrifiedCostBonus(state, instanceId);
  const printed = getPrintedEnergyCost(definition, upgraded, upgradeBranch);
  return (
    getCardEnergyCost(state, definition, printed, instanceId) +
    petrifiedCostBonus
  );
}

export function canPlayCard(
  state: CombatState,
  instanceId: string,
  cardDefs: Map<string, CardDefinition>
): boolean {
  const cardInst = state.hand.find((c) => c.instanceId === instanceId);
  if (!cardInst) return false;

  const def = cardDefs.get(cardInst.definitionId);
  if (!def) return false;
  const effectiveUpgraded = getArchivistEffectiveUpgradeState(
    state,
    instanceId,
    cardInst.upgraded
  );
  const statusCursePlayable = Boolean(
    state.relicFlags?.statusCursePlayable ?? false
  );
  if (!statusCursePlayable && (def.type === "STATUS" || def.type === "CURSE"))
    return false;
  if (state.playerDisruption?.frozenHandCardIds?.includes(instanceId))
    return false;
  if (isCardSqueezed(state, instanceId)) return false;

  const effectiveEnergyCost =
    getEffectiveCardEnergyCost(
      state,
      def,
      instanceId,
      effectiveUpgraded,
      cardInst.upgradeBranch ?? "A"
    ) +
    (state.playerDisruption?.extraCardCost ?? 0) +
    getArchivistCardCostModifier(state, instanceId);
  if (state.player.energyCurrent < effectiveEnergyCost && !def.energyOnCredit)
    return false;
  if (state.player.inkCurrent < getInkCost(state, def.inkCost)) return false;

  return true;
}

export function canPlayCardInked(
  state: CombatState,
  instanceId: string,
  cardDefs: Map<string, CardDefinition>
): boolean {
  if (!canPlayCard(state, instanceId, cardDefs)) return false;

  const cardInst = state.hand.find((c) => c.instanceId === instanceId);
  if (!cardInst) return false;

  const def = cardDefs.get(cardInst.definitionId);
  if (!def?.inkedVariant) return false;
  if (isArchivistCardTextRedacted(state, instanceId)) return false;

  return (
    state.player.inkCurrent >= getInkCost(state, def.inkedVariant.inkMarkCost)
  );
}

function targetingToEffectTarget(
  targeting: Targeting,
  targetId: string | null
): EffectTarget {
  switch (targeting) {
    case "SINGLE_ENEMY":
      return targetId ? { type: "enemy", instanceId: targetId } : "all_enemies";
    case "ALL_ENEMIES":
      return "all_enemies";
    case "SELF":
      return targetId ? { type: "ally", instanceId: targetId } : "player";
    case "SINGLE_ALLY":
      return targetId ? { type: "ally", instanceId: targetId } : "player";
    case "ALL_ALLIES":
      return "all_allies";
  }
}

/** Snapshot the attack before any of its own effects draw or recover cards. */
export function getCardPlayDetails(
  state: CombatState,
  definition: CardDefinition,
  upgraded: boolean,
  useInked: boolean,
  attackBonus: number,
  branch: CardUpgradeBranch = "A"
) {
  const inked = useInked ? definition.inkedVariant : null;
  const printedInkCost = definition.inkCost + (inked?.inkMarkCost ?? 0);
  let effects = inked?.effects ?? definition.effects;
  if (upgraded) {
    effects = inked
      ? buildUpgradedCardDefinition(definition, branch).inkedVariant!.effects
      : getCardUpgrade(definition, branch).effects;
  }
  if (definition.type === "ATTACK") {
    effects = effects.map((effect) => {
      if (!isPrintedHit(effect)) return effect;
      const extra =
        Math.max(0, attackBonus) +
        getConditionalDamageBonus(state, effect.damageBonus);
      return extra ? raiseDamage(effect, (damage) => damage + extra) : effect;
    });
  }
  return {
    effects: amplifyEffectsForInkRelic(state, effects, {
      amplifyAll: printedInkCost > 0,
    }),
    printedInkCost,
    inkCost: getInkCost(state, printedInkCost),
    isUsingInkedVariant: !!inked,
    effectiveTargeting: inked?.targeting ?? definition.targeting,
  };
}

export function playCard(
  state: CombatState,
  instanceId: string,
  targetId: string | null,
  useInked: boolean,
  cardDefs: Map<string, CardDefinition>,
  rng: RNG,
  metaBonuses?: { attackBonus?: number; exhaustKeepChance?: number }
): CombatState {
  const cardInst = state.hand.find((c) => c.instanceId === instanceId);
  if (!cardInst) return state;

  const def = cardDefs.get(cardInst.definitionId);
  if (!def) return state;
  const effectiveDefinition = getArchivistEffectiveCardDefinition(
    state,
    instanceId,
    def
  );
  const effectiveUpgraded = getArchivistEffectiveUpgradeState(
    state,
    instanceId,
    cardInst.upgraded
  );
  const {
    effects,
    inkCost,
    printedInkCost,
    isUsingInkedVariant,
    effectiveTargeting,
  } = getCardPlayDetails(
    state,
    effectiveDefinition,
    effectiveUpgraded,
    useInked,
    metaBonuses?.attackBonus ?? 0,
    cardInst.upgradeBranch ?? "A"
  );
  let energyCost = getEffectiveCardEnergyCost(
    state,
    effectiveDefinition,
    instanceId,
    effectiveUpgraded,
    cardInst.upgradeBranch ?? "A"
  );

  energyCost += state.playerDisruption?.extraCardCost ?? 0;
  energyCost += getArchivistCardCostModifier(state, instanceId);
  if (state.playerDisruption?.frozenHandCardIds?.includes(instanceId))
    return state;
  if (isCardSqueezed(state, instanceId)) return state;

  // Validate costs
  const missingEnergy = Math.max(0, energyCost - state.player.energyCurrent);
  if (missingEnergy > 0 && !effectiveDefinition.energyOnCredit) return state;
  if (inkCost > 0 && state.player.inkCurrent < inkCost) return state;

  // Deduct costs
  let current: CombatState = {
    ...beginDagdaCard(beginHydraPlayerAction(beginEliteCard(state))),
    analyticsInkSpent: (state.analyticsInkSpent ?? 0) + inkCost,
    analyticsInkedCardsPlayed:
      (state.analyticsInkedCardsPlayed ?? 0) + (isUsingInkedVariant ? 1 : 0),
    analyticsCardPlays: {
      ...(state.analyticsCardPlays ?? {}),
      [def.id]: (state.analyticsCardPlays?.[def.id] ?? 0) + 1,
    },
    analyticsCardModePlays: {
      ...(state.analyticsCardModePlays ?? {}),
      [`${def.id}:${isUsingInkedVariant ? "INKED" : "NORMAL"}`]:
        (state.analyticsCardModePlays?.[
          `${def.id}:${isUsingInkedVariant ? "INKED" : "NORMAL"}`
        ] ?? 0) + 1,
    },
    player: {
      ...state.player,
      energyCurrent: state.player.energyCurrent - energyCost + missingEnergy,
      inkCurrent: state.player.inkCurrent - inkCost,
    },
  };
  const isPalimpsest = printedInkCost > 0 && isNextInkFree(state);
  current = spendInkDiscount(current, printedInkCost);
  current = spendCostlyCardDiscount(
    state,
    current,
    effectiveDefinition,
    getPrintedEnergyCost(
      effectiveDefinition,
      effectiveUpgraded,
      cardInst.upgradeBranch ?? "A"
    ),
    instanceId
  );
  current = addEnergyDebt(current, missingEnergy);

  if (isUsingInkedVariant && current.openingTrait === "SCRIBE_INK") {
    const before = current;
    const block = getScribeOpeningBlock(current);
    current = applyScribeOpening(current);
    if (block > 0) {
      current = collectCombatFeedback(
        before,
        applyBlockToTarget(current, "player", block, 0, "player"),
        "player"
      );
    }
  }

  if (def.type === "ATTACK") {
    current = registerChapterGuardianAttackCardPlayed(current);
    current = registerBabaYagaAttackCardPlayed(current);
  }
  if (inkCost > 0) {
    current = applyRelicsOnInkSpent(current, inkCost);
    current = registerBossInkSpent(current, inkCost);
  }

  // Presentation cues are emitted only after a play is accepted and paid.
  if (
    isUsingInkedVariant ||
    inkCost > 0 ||
    effectiveDefinition.type !== "ATTACK"
  ) {
    current = appendCombatFeedback(current, [
      {
        kind: isUsingInkedVariant || inkCost > 0 ? "ink" : "skill",
        target: targetId ?? "player",
        source: "player",
      },
    ]);
  }
  current = registerRealmPlayed(current, def.biome);
  // Resolve effects
  const target = targetingToEffectTarget(effectiveTargeting, targetId);
  const hadBlock = current.player.block > 0;
  current = resolveEffects(
    current,
    effects,
    {
      source: "player",
      target,
      drawReason: `CARD:${def.id}`,
      cardDefs,
      sourceCardInstanceId: instanceId,
      energyAfterCardCost: current.player.energyCurrent,
    },
    rng
  );
  // The card that grants the rage does not set it off itself.
  if (inkCost > 0 && getInkRage(state) > 0) current = triggerInkRage(current);
  if (
    effectiveDefinition.type === "ATTACK" ||
    effectiveDefinition.type === "SKILL" ||
    effectiveDefinition.type === "POWER"
  ) {
    current = {
      ...current,
      // A card that copies cannot be copied: two of them would never stop.
      lastPlayedCardDefinitionId: effects.some(
        (effect) => effect.type === "COPY_LAST_CARD_TO_HAND"
      )
        ? undefined
        : effectiveDefinition.id,
      lastPlayedCardType: effectiveDefinition.type,
    };
  }
  current = synchronizeArchivistCombatState(current);
  const wasPetrified = getCardPetrifiedCostBonus(current, instanceId) > 0;
  const wasWebbed = isCardWebbed(current, instanceId);
  const medusaCardResult = registerMedusaCardPlayed(current, cardInst, def);
  current = medusaCardResult.state;
  current = registerNyarlathotepCardPlayed(
    current,
    effectiveDefinition,
    inkCost
  );
  current = registerTezcatlipocaCardPlayed(
    current,
    effectiveDefinition,
    keepHalfPlayed(effects, hadBlock),
    energyCost,
    inkCost
  );
  const anansiCardResult = registerAnansiCardPlayed(
    current,
    cardInst,
    effectiveDefinition,
    inkCost
  );
  current = registerOrdinaryCardPlayed(
    registerEliteCardPlayed(registerWeaverCardPlayed(anansiCardResult.state), {
      instanceId,
      definitionId: cardInst.definitionId,
      type: effectiveDefinition.type,
    }),
    instanceId
  );

  // Chance-based extra ink on card play.
  if (
    current.player.inkPerCardChance > 0 &&
    current.player.inkPerCardValue > 0
  ) {
    const gainedInk =
      rng.next() * 100 < current.player.inkPerCardChance
        ? current.player.inkPerCardValue
        : 0;
    if (gainedInk > 0) {
      current = gainInk(current, gainedInk);
    }
  }

  // Move card to appropriate pile
  const exhaustsAsPower = effectiveDefinition.type === "POWER";
  const exhaustsFromEffect = effects.some((e) => e.type === "EXHAUST");
  const exhaustsFromStatusCurseRule =
    Boolean(state.relicFlags?.statusCursePlayExhaust) &&
    (effectiveDefinition.type === "STATUS" ||
      effectiveDefinition.type === "CURSE");
  const shouldExhaust =
    exhaustsAsPower ||
    exhaustsFromEffect ||
    exhaustsFromStatusCurseRule ||
    isPalimpsest;
  if (shouldExhaust) {
    // Meta exhaust retention applies only to explicit Exhaust cards, not POWERS.
    const keepChance =
      !exhaustsAsPower && exhaustsFromEffect
        ? Math.min(100, Math.max(0, metaBonuses?.exhaustKeepChance ?? 0))
        : 0;
    const keepCard = keepChance > 0 && rng.next() * 100 < keepChance;
    if (wasPetrified && !medusaCardResult.newlyPetrified) {
      current = releasePetrifiedCard(current, instanceId);
    }
    if (wasWebbed && !anansiCardResult.newlyWebbed) {
      current = releaseWebbedCard(current, instanceId);
    }
    current = keepCard
      ? moveCardToDiscard(current, instanceId)
      : moveCardToExhaust(current, instanceId);
  } else {
    if (wasPetrified && !medusaCardResult.newlyPetrified) {
      current = releasePetrifiedCard(current, instanceId);
    }
    if (wasWebbed && !anansiCardResult.newlyWebbed) {
      current = releaseWebbedCard(current, instanceId);
    }
    current = moveCardToDiscard(current, instanceId);
  }

  const playCountKey = `card_play_count:${def.id}`;
  const currentPlayCount = Math.max(
    0,
    Math.floor(current.relicCounters?.[playCountKey] ?? 0)
  );
  current = {
    ...current,
    relicCounters: {
      ...(current.relicCounters ?? {}),
      [playCountKey]: currentPlayCount + 1,
    },
  };
  current = registerCardPlay(
    state,
    current,
    rng,
    effectiveDefinition.type === "ATTACK",
    effectiveDefinition.energyCost
  );
  current = triggerUpgradePowers(state, triggerExhaustPowers(state, current));
  current = rewardReceivedClog(state, current);

  return synchronizeBossStates(
    eraseCardPlayed(endDagdaCard(current), instanceId)
  );
}
