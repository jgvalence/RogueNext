import type { CombatState } from "../schemas/combat-state";
import type { ComputedMetaBonuses } from "../schemas/meta";
import type { RunState } from "../schemas/run-state";
import type { Effect } from "../schemas/effects";
import type { BuffInstance } from "../schemas/entities";
import type { BuffType } from "../schemas/enums";
import { GAME_CONSTANTS } from "../constants";
import { nanoid } from "nanoid";
import { applyDamage } from "./damage";
import { applyBuff, getBuffStacks } from "./buffs";
import { drawCards } from "./deck";
import { getKeptBlock, rewardReceivedClog } from "./lasting-powers";
import { getOpeningBlockSpent } from "./opening-traits";
import { hasWhatRelicNeeds, type HeroKit } from "./relic-needs";
import type { RNG } from "./rng";
import {
  isClogCardDefinitionId,
  pickRandomStatusCardDefinitionId,
} from "./status-cards";

export const ATLAS_OF_REALMS_RELIC_ID = "atlas_of_realms";
export const MARGIN_TABS_ID = "bibliothecaire_margin_tabs";
export const MARGIN_TABS_MIN_BLOCK = 16;

export function canUseMarginTabs(state: CombatState): boolean {
  return getBuffStacks(state.player.buffs, "STONEBOUND") === 0;
}

export const HUNTERS_SIGNET_RELIC_ID = "hunters_signet";
export const HUNTERS_SIGNET_USED_FLAG = "hunters_signet_used";
export const POTION_CAPACITY_RELIC_ID = "alchemists_bandolier";
export const POTION_REWARD_RELIC_ID = "quartermaster_cork";
export const POTION_DOUBLE_RELIC_ID = "distillers_prism";
const OMENS_COMPASS_RELIC_ID = "omens_compass";
const PERCENT_HEAL_RELIC_ID = "menders_charm";

/** Potions to carry before a relic about potions is worth a choice. */
const POTIONS_NEEDED: Partial<Record<string, number>> = {
  [POTION_CAPACITY_RELIC_ID]: 2,
  [POTION_DOUBLE_RELIC_ID]: 1,
};

/** The heals in %, as the bonuses of a run give them. */
export type PercentHeals = Partial<
  Pick<ComputedMetaBonuses, "healAfterCombat" | "healAfterEliteOrBoss">
>;

/**
 * Whether a relic found now can still do something in this run. Omen's Compass
 * adds to the rewards of the bosses to come, and the last boss gives none.
 * Mender's Charm multiplies the heals in % only: without one, it does nothing.
 * A relic about Thorns, Poison… waits until the hero has some.
 */
export function canRelicStillServe(
  relicId: string,
  {
    floor,
    isBossReward = false,
    isInfiniteMode = false,
    usableItems,
    relicIds = [],
    metaBonuses,
    deck,
    allyIds,
    characterId,
  }: {
    floor: number;
    isBossReward?: boolean;
    isInfiniteMode?: boolean;
    /** Potions carried, when the offer should take them into account. */
    usableItems?: readonly unknown[];
    relicIds?: readonly string[];
    /** Bonuses of the run, when the offer should take them into account. */
    metaBonuses?: PercentHeals;
  } & HeroKit
): boolean {
  if (!hasWhatRelicNeeds(relicId, { deck, relicIds, allyIds, characterId }))
    return false;
  if (relicId === PERCENT_HEAL_RELIC_ID && metaBonuses !== undefined)
    return (
      (metaBonuses.healAfterCombat ?? 0) +
        (metaBonuses.healAfterEliteOrBoss ?? 0) >
      0
    );
  const potionsNeeded = POTIONS_NEEDED[relicId];
  if (
    potionsNeeded !== undefined &&
    usableItems !== undefined &&
    usableItems.length < potionsNeeded
  )
    return relicIds.includes(POTION_REWARD_RELIC_ID);
  // Only Infinite mode goes past the last floor.
  const lastFloor = GAME_CONSTANTS.MAX_FLOORS;
  if (relicId !== OMENS_COMPASS_RELIC_ID) return true;
  if (isInfiniteMode || floor > lastFloor) return true;
  return isBossReward ? floor < lastFloor - 1 : floor < lastFloor;
}
const MENDERS_INKWELL_FLAG = "menders_inkwell_owned";
const ECHOING_INKSTONE_FLAG = "echoing_inkstone_owned";
/** Blank Margin: true while the extra rewriting of this fight is unspent. */
export const SECOND_REWRITE_FLAG = "second_rewrite_ready";
const CORRECTORS_BLOTTER_FLAG = "correctors_blotter_owned";
const CORRECTORS_BLOTTER_BLOCK = 8;
const INK_RELIC_MULTIPLIER = 2;
const IRON_BINDING_INK_CHANCE = 25;
const POTION_CAPACITY_BONUS = 2;

// Strength, draw and Ink gains stay as printed: doubled, one card could feed the
// next one without end.
const FULL_INK_AMPLIFY_EFFECT_TYPES = new Set<Effect["type"]>([
  "DAMAGE",
  "DAMAGE_PER_TARGET_BLOCK",
  "DAMAGE_EQUAL_BLOCK",
  "BLOCK",
  "HEAL",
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
  "APPLY_BUFF",
  "APPLY_DEBUFF",
  "BLOCK_PER_DEBUFF",
  "BLOCK_PER_EXHAUSTED_CARD",
  "APPLY_BUFF_PER_DEBUFF",
  "APPLY_BUFF_PER_EXHAUSTED_CARD",
  "GAIN_FOCUS",
  "DAMAGE_BONUS_IF_UPGRADED_IN_HAND",
]);

const PARTIAL_INK_AMPLIFY_EFFECT_TYPES = new Set<Effect["type"]>([
  "DAMAGE_PER_CURRENT_INK",
  "BLOCK_PER_CURRENT_INK",
]);

function scaleInkRelicValue(value: number): number {
  if (value === 0) return 0;
  return value > 0
    ? Math.ceil(value * INK_RELIC_MULTIPLIER)
    : Math.floor(value * INK_RELIC_MULTIPLIER);
}

export function applyRelicsOnInkSpent(
  state: CombatState,
  amount: number
): CombatState {
  const inkSpent = Math.max(0, Math.floor(amount));
  if (inkSpent <= 0) {
    return state;
  }

  let current = state;
  if (current.relicFlags?.[MENDERS_INKWELL_FLAG]) {
    current = {
      ...current,
      player: {
        ...current.player,
        currentHp: Math.min(
          current.player.maxHp,
          current.player.currentHp + inkSpent
        ),
      },
    };
  }
  if (
    current.relicFlags?.guardians_seal_owned &&
    current.relicFlags?.guardians_seal_ready &&
    current.player.inkCurrent <= 0
  ) {
    current = {
      ...current,
      player: {
        ...current.player,
        energyCurrent: current.player.energyCurrent + 1,
      },
    };
    current = setFlag(current, "guardians_seal_ready", false);
  }
  return current;
}

/** An attack was just rewritten with Ink. */
export function applyRelicsOnRewrite(state: CombatState): CombatState {
  if (!state.relicFlags?.[CORRECTORS_BLOTTER_FLAG]) return state;
  return {
    ...state,
    player: {
      ...state.player,
      block: state.player.block + CORRECTORS_BLOTTER_BLOCK,
    },
  };
}

export function amplifyEffectsForInkRelic(
  state: Pick<CombatState, "relicFlags"> | null | undefined,
  effects: readonly Effect[],
  options?: { amplifyAll?: boolean }
): Effect[] {
  if (!state?.relicFlags?.[ECHOING_INKSTONE_FLAG]) {
    return [...effects];
  }

  const supportedTypes = options?.amplifyAll
    ? FULL_INK_AMPLIFY_EFFECT_TYPES
    : PARTIAL_INK_AMPLIFY_EFFECT_TYPES;

  return effects.map((effect) =>
    supportedTypes.has(effect.type)
      ? { ...effect, value: scaleInkRelicValue(effect.value) }
      : effect
  );
}

export function hasRunRelicFlag(
  runState: Pick<RunState, "relicRunFlags">,
  flag: string
): boolean {
  return runState.relicRunFlags?.[flag] === true;
}

export function setRunRelicFlag(
  runState: RunState,
  flag: string,
  value = true
): RunState {
  return {
    ...runState,
    relicRunFlags: {
      ...(runState.relicRunFlags ?? {}),
      [flag]: value,
    },
  };
}

export function addRelicToRunState(
  runState: RunState,
  relicId: string
): RunState {
  if (runState.relicIds.includes(relicId)) return runState;

  let next: RunState = {
    ...runState,
    relicIds: [...runState.relicIds, relicId],
  };

  switch (relicId) {
    case POTION_CAPACITY_RELIC_ID:
      next = {
        ...next,
        usableItemCapacity:
          (next.usableItemCapacity ?? GAME_CONSTANTS.MAX_USABLE_ITEMS) +
          POTION_CAPACITY_BONUS,
      };
      break;
    case "library_guardian_chain":
      next = {
        ...next,
        playerMaxHp: next.playerMaxHp + 12,
        playerCurrentHp: next.playerCurrentHp + 12,
      };
      break;
    case "aztec_codex_market": {
      const gold = next.gold + 300;
      next = {
        ...next,
        gold,
        maxGoldReached: Math.max(next.maxGoldReached ?? 0, gold),
      };
      break;
    }
  }

  return next;
}

export function getRelicExhaustKeepChance(relicIds: string[]): number {
  return relicIds.includes("love_migo_lantern") ? 50 : 0;
}

/** Cards missing from the first hand of the fight only. */
const OPENING_HAND_PENALTY = "opening_hand_penalty";

function getCounter(state: CombatState, key: string): number {
  return Math.max(0, Math.floor(state.relicCounters?.[key] ?? 0));
}

function setCounter(
  state: CombatState,
  key: string,
  value: number
): CombatState {
  return {
    ...state,
    relicCounters: {
      ...(state.relicCounters ?? {}),
      [key]: Math.max(0, Math.floor(value)),
    },
  };
}

function incrementCounter(
  state: CombatState,
  key: string,
  amount = 1
): CombatState {
  return setCounter(state, key, getCounter(state, key) + amount);
}

function setFlag(state: CombatState, key: string, value = true): CombatState {
  return {
    ...state,
    relicFlags: {
      ...(state.relicFlags ?? {}),
      [key]: value,
    },
  };
}

/**
 * Add relic stacks to the entry already there: only the first entry of a type
 * counts, so a second one would be lost. A relic never shortens a longer debuff.
 */
function stackBuff(
  buffs: BuffInstance[],
  type: BuffType,
  stacks: number,
  duration?: number
): BuffInstance[] {
  if (type === "BLEED") return applyBuff(buffs, type, stacks, duration);
  const existing = buffs.find((buff) => buff.type === type);
  const mergedDuration =
    existing && duration !== undefined && existing.duration !== undefined
      ? Math.max(existing.duration, duration)
      : existing
        ? existing.duration
        : duration;
  return applyBuff(buffs, type, stacks, mergedDuration);
}

/**
 * Give the opening hand the card count promised by the relics. The hand is drawn
 * before relics are applied, so only the difference is drawn or put back.
 */
export function adjustOpeningHandForRelics(
  state: CombatState,
  drawCountBeforeRelics: number,
  rng: RNG
): CombatState {
  const difference =
    state.player.drawCount -
    drawCountBeforeRelics -
    getCounter(state, OPENING_HAND_PENALTY);
  if (difference > 0) {
    const room = Math.max(0, GAME_CONSTANTS.MAX_HAND_SIZE - state.hand.length);
    if (room === 0) return state;
    return drawCards(
      state,
      Math.min(difference, room),
      rng,
      "SYSTEM",
      "COMBAT_START_RELIC_DRAW_TOPUP"
    );
  }

  const returned = Math.min(-difference, state.hand.length);
  if (returned === 0) return state;
  // Status and curse cards have already acted when drawn: putting one back would
  // make it act twice. They stay in hand unless nothing else can go back.
  const byPreference = [
    ...state.hand.filter((card) => isClogCardDefinitionId(card.definitionId)),
    ...state.hand.filter((card) => !isClogCardDefinitionId(card.definitionId)),
  ];
  const putBack = new Set(
    byPreference.slice(-returned).map((card) => card.instanceId)
  );
  return {
    ...state,
    hand: state.hand.filter((card) => !putBack.has(card.instanceId)),
    drawPile: [
      ...state.hand.filter((card) => putBack.has(card.instanceId)),
      ...state.drawPile,
    ],
    relicCounters: {
      ...(state.relicCounters ?? {}),
      turn_drawn_count: Math.max(
        0,
        getCounter(state, "turn_drawn_count") - returned
      ),
    },
  };
}

/**
 * Apply relic effects at combat start.
 * Called after initCombat to modify the initial combat state.
 */
export function applyRelicsOnCombatStart(
  state: CombatState,
  relicIds: string[],
  rng?: RNG
): CombatState {
  let current = state;

  for (const relicId of relicIds) {
    switch (relicId) {
      case "ancient_quill":
        // +2 ink max
        current = {
          ...current,
          player: {
            ...current.player,
            inkMax: current.player.inkMax + 2,
          },
        };
        break;

      case "energy_crystal":
        current = {
          ...current,
          player: {
            ...current.player,
            energyMax: current.player.energyMax + 1,
            energyCurrent: current.player.energyCurrent + 1,
            drawCount: Math.max(1, current.player.drawCount - 1),
          },
        };
        break;

      case "bookmark":
        // +1 draw per turn
        current = {
          ...current,
          player: {
            ...current.player,
            drawCount: current.player.drawCount + 1,
          },
        };
        break;

      case "ink_stamp":
        // Start combat with 4 ink
        current = {
          ...current,
          player: {
            ...current.player,
            inkCurrent: current.player.inkCurrent + 4,
          },
        };
        break;

      case "iron_binding":
        // Works on its own, and stacks with run modifiers of the same kind.
        current = {
          ...current,
          player: {
            ...current.player,
            inkPerCardChance: Math.min(
              100,
              current.player.inkPerCardChance + IRON_BINDING_INK_CHANCE
            ),
            inkPerCardValue: current.player.inkPerCardValue + 1,
          },
        };
        break;

      case "blighted_compass":
        // Powerful consistency paid for with a genuinely weak opening.
        current = {
          ...current,
          player: {
            ...current.player,
            drawCount: current.player.drawCount + 2,
            buffs: stackBuff(current.player.buffs, "WEAK", 2, 2),
          },
        };
        break;

      case "cursed_diacrit":
        // +1 energy, but inject a curse into discard each combat
        current = {
          ...current,
          player: {
            ...current.player,
            energyMax: current.player.energyMax + 1,
            energyCurrent: current.player.energyCurrent + 1,
          },
          discardPile: [
            ...current.discardPile,
            {
              instanceId: nanoid(),
              definitionId: "haunting_regret",
              upgraded: false,
            },
          ],
        };
        break;

      case "briar_codex":
        // Start combat with Thorns
        current = {
          ...current,
          player: {
            ...current.player,
            buffs: stackBuff(current.player.buffs, "THORNS", 2),
          },
        };
        break;

      case "warded_ribbon":
        // Start combat with block and a small thorn ward
        current = {
          ...current,
          player: {
            ...current.player,
            block: current.player.block + 4,
            buffs: stackBuff(current.player.buffs, "THORNS", 1),
          },
        };
        break;

      case "inkwell_reservoir":
        // +1 max ink and start with +1 ink
        current = {
          ...current,
          player: {
            ...current.player,
            inkMax: current.player.inkMax + 1,
            inkCurrent: Math.min(
              current.player.inkMax + 1,
              current.player.inkCurrent + 1
            ),
          },
        };
        break;

      case "menders_inkwell":
        current = setFlag(current, MENDERS_INKWELL_FLAG, true);
        break;

      case "blank_margin":
        current = setFlag(current, SECOND_REWRITE_FLAG, true);
        break;

      case "correctors_blotter":
        current = setFlag(current, CORRECTORS_BLOTTER_FLAG, true);
        break;

      case "echoing_inkstone":
        current = setFlag(current, ECHOING_INKSTONE_FLAG, true);
        break;

      case "battle_lexicon":
        // Start combat with +1 strength
        current = {
          ...current,
          player: {
            ...current.player,
            strength: current.player.strength + 1,
          },
        };
        break;

      // ── Boss-specific relics ───────────────────────────────────────────
      case "slime_ink_vial":
        current = {
          ...current,
          player: {
            ...current.player,
            block: current.player.block + 4,
            inkCurrent: Math.min(
              current.player.inkMax,
              current.player.inkCurrent + 2
            ),
          },
        };
        break;

      case "russian_domovoi_hearth":
        current = {
          ...current,
          player: {
            ...current.player,
            inkCurrent: Math.min(
              current.player.inkMax,
              current.player.inkCurrent + 3
            ),
          },
        };
        break;

      case "golem_pulp_core":
        current = {
          ...current,
          player: {
            ...current.player,
            drawCount: current.player.drawCount + 1,
          },
        };
        break;

      case "sprite_quill_charm":
        current = {
          ...current,
          player: {
            ...current.player,
            energyCurrent: current.player.energyCurrent + 1,
          },
        };
        break;

      case "wraith_torn_folio":
        current = {
          ...current,
          player: {
            ...current.player,
            strength: current.player.strength + 1,
          },
        };
        break;

      case "serpent_scroll_seal":
        current = {
          ...current,
          player: {
            ...current.player,
            focus: current.player.focus + 1,
            block: current.player.block + 4,
          },
        };
        break;

      case "archon_ink_crown":
        current = {
          ...current,
          player: {
            ...current.player,
            buffs: stackBuff(current.player.buffs, "THORNS", 3),
          },
        };
        break;

      case "colossus_tome_plate":
        current = {
          ...current,
          player: {
            ...current.player,
            block: current.player.block + 10,
          },
        };
        break;

      case "wyrm_venom_signet":
        current = {
          ...current,
          enemies: current.enemies.map((enemy) =>
            enemy.currentHp <= 0
              ? enemy
              : {
                  ...enemy,
                  buffs: stackBuff(enemy.buffs, "WEAK", 1, 2),
                }
          ),
        };
        break;

      case "berserker_rune_axehead":
        current = {
          ...current,
          player: {
            ...current.player,
            strength: current.player.strength + 2,
          },
        };
        break;

      case "einherjar_oath_band":
        current = {
          ...current,
          player: {
            ...current.player,
            energyCurrent: current.player.energyCurrent + 1,
            focus: current.player.focus + 1,
          },
        };
        break;

      case "shaman_storm_totem":
        current = {
          ...current,
          player: {
            ...current.player,
            block: current.player.block + 6,
            buffs: stackBuff(current.player.buffs, "THORNS", 1),
          },
        };
        break;

      case "mummy_linen_knot":
        current = {
          ...current,
          enemies: current.enemies.map((enemy) => {
            if (!enemy.isElite || enemy.currentHp <= 0) return enemy;
            return {
              ...enemy,
              currentHp: Math.max(1, Math.ceil(enemy.currentHp * 0.75)),
            };
          }),
        };
        break;

      case "apep_shadow_scale":
        current = {
          ...current,
          enemies: current.enemies.map((enemy) =>
            enemy.currentHp <= 0
              ? enemy
              : {
                  ...enemy,
                  buffs: stackBuff(enemy.buffs, "VULNERABLE", 1, 2),
                }
          ),
        };
        break;

      case "wadjet_emerald_eye":
        current = {
          ...current,
          player: {
            ...current.player,
            strength: current.player.strength + 1,
            block: current.player.block + 6,
          },
        };
        break;

      case "idol_sun_fragment":
        current = {
          ...current,
          player: {
            ...current.player,
            strength: current.player.strength + 1,
            inkCurrent: Math.min(
              current.player.inkMax,
              current.player.inkCurrent + 1
            ),
          },
        };
        break;

      case "cultist_flayed_mask":
        current = {
          ...current,
          enemies: current.enemies.map((enemy) =>
            enemy.currentHp <= 0
              ? enemy
              : {
                  ...enemy,
                  buffs: stackBuff(enemy.buffs, "POISON", 3),
                }
          ),
        };
        break;

      case "priest_obsidian_censer":
        current = {
          ...current,
          player: {
            ...current.player,
            focus: current.player.focus + 1,
            drawCount: current.player.drawCount + 1,
          },
        };
        break;

      case "runic_bulwark":
        current = {
          ...current,
          player: {
            ...current.player,
            focus: current.player.focus + 1,
            buffs: stackBuff(current.player.buffs, "THORNS", 2),
          },
        };
        break;

      case "kikimora_night_lantern":
        current = {
          ...current,
          player: {
            ...current.player,
            drawCount: current.player.drawCount + 1,
            inkCurrent: Math.min(
              current.player.inkMax,
              current.player.inkCurrent + 1
            ),
          },
        };
        break;

      case "harbinger_storm_bell":
        current = {
          ...current,
          player: {
            ...current.player,
            energyCurrent: current.player.energyCurrent + 1,
            block: current.player.block + 4,
          },
        };
        break;

      case "guardians_seal":
        current = {
          ...current,
          player: {
            ...current.player,
            inkMax: current.player.inkMax + 2,
          },
        };
        current = setFlag(current, "guardians_seal_owned", true);
        current = setFlag(current, "guardians_seal_ready", true);
        break;

      case "archivists_lens":
        current = {
          ...current,
          player: {
            ...current.player,
            inkMax: current.player.inkMax + 2,
          },
        };
        current = setFlag(current, "archivists_lens_ready", true);
        break;

      case "hels_crown":
        current = {
          ...current,
          player: {
            ...current.player,
            strength: current.player.strength + 1,
          },
        };
        break;

      case "stone_pendant":
        break;

      case "hydra_scale":
        current = {
          ...current,
          player: {
            ...current.player,
            buffs: stackBuff(current.player.buffs, "THORNS", 2),
          },
        };
        break;

      case "solar_disc":
        current = {
          ...current,
          player: {
            ...current.player,
            energyMax: current.player.energyMax + 1,
            energyCurrent: current.player.energyCurrent + 1,
          },
        };
        current = incrementCounter(current, OPENING_HAND_PENALTY, 2);
        break;

      case "void_shard":
        break;

      case "shub_idol":
        current = {
          ...current,
          player: {
            ...current.player,
            strength: current.player.strength + 2,
            inkCurrent: Math.min(
              current.player.inkMax,
              current.player.inkCurrent + 3
            ),
          },
        };
        if (rng) {
          current = {
            ...current,
            discardPile: [
              ...current.discardPile,
              ...Array.from({ length: 2 }, () => ({
                instanceId: nanoid(),
                definitionId: pickRandomStatusCardDefinitionId(rng),
                upgraded: false,
              })),
            ],
          };
        }
        break;

      case "quetzal_feather":
        break;

      case "dagdas_club":
        current = {
          ...current,
          player: {
            ...current.player,
            buffs: stackBuff(current.player.buffs, "THORNS", 2),
          },
        };
        break;

      case "cernunnos_horn":
        current = {
          ...current,
          player: {
            ...current.player,
            buffs: stackBuff(current.player.buffs, "THORNS", 3),
          },
        };
        break;

      case "yaga_skull":
        current = {
          ...current,
          player: {
            ...current.player,
            drawCount: current.player.drawCount + 1,
          },
        };
        break;

      case "deathless_bone":
        current = {
          ...current,
          player: {
            ...current.player,
            energyMax: current.player.energyMax + 1,
            energyCurrent: current.player.energyCurrent + 1,
          },
          enemies: current.enemies.map((enemy) => ({
            ...enemy,
            buffs: stackBuff(enemy.buffs, "STRENGTH", 1),
          })),
        };
        break;

      case "griot_drum":
        break;

      case "weavers_thread":
        break;

      // Planned relics: status and damage rule overrides
      case "love_deep_one_idol":
        current = setFlag(current, "statusCursePlayable", true);
        current = setFlag(current, "statusCursePlayExhaust", true);
        break;
      case "aztec_quetzal_coil":
        current = {
          ...current,
          relicModifiers: {
            ...(current.relicModifiers ?? {}),
            playerVulnerableDamageMultiplier: 1.25,
          },
        };
        break;
      case "greek_medusa_eye":
        current = {
          ...current,
          relicModifiers: {
            ...(current.relicModifiers ?? {}),
            enemyVulnerableDamageMultiplier: 1.75,
          },
        };
        break;
      case "egypt_scarab_idol":
        current = {
          ...current,
          relicModifiers: {
            ...(current.relicModifiers ?? {}),
            enemyPoisonDamageMultiplier:
              (current.relicModifiers?.enemyPoisonDamageMultiplier ?? 1) + 1.0,
          },
        };
        break;
      case "viking_frost_torc":
        current = {
          ...current,
          relicModifiers: {
            ...(current.relicModifiers ?? {}),
            playerPoisonDamageMultiplier: 0.6,
          },
        };
        break;
      case "celtic_briar_seed":
        current = {
          ...current,
          relicModifiers: {
            ...(current.relicModifiers ?? {}),
            enemyBleedDamageMultiplier:
              (current.relicModifiers?.enemyBleedDamageMultiplier ?? 1) + 1.0,
          },
        };
        break;
      case "russian_wolf_pelt":
        current = {
          ...current,
          relicModifiers: {
            ...(current.relicModifiers ?? {}),
            playerBleedDamageMultiplier: 0.6,
          },
        };
        break;
      case "russian_frost_ledger":
        current = {
          ...current,
          player: {
            ...current.player,
            buffs: current.player.buffs.filter(
              (buff) => buff.type !== "WEAK" && buff.type !== "VULNERABLE"
            ),
          },
        };
        break;
      case "library_prep_satchel":
        current = {
          ...current,
          player: {
            ...current.player,
            drawCount: current.player.drawCount + 2,
          },
        };
        current = setCounter(
          current,
          "library_prep_satchel_cleanup_pending",
          1
        );
        break;
      case "library_archon_stamp":
        current = {
          ...current,
          player: {
            ...current.player,
            focus: current.player.focus + 1,
            block: current.player.block + 5,
          },
        };
        break;
      case "library_archivist_eye":
        current = {
          ...current,
          player: {
            ...current.player,
            drawCount: current.player.drawCount + 1,
            focus: current.player.focus + 2,
          },
        };
        current = setFlag(current, "first_curse_draw_exhaust_pending", true);
        break;
      case "viking_raider_horn":
        current = setFlag(current, "first_attack_combat_bonus_pending", true);
        break;
      case "viking_fenrir_fang":
        current = setFlag(current, "fenrir_fang_active", true);
        break;
      case "viking_hel_signet":
        current = {
          ...current,
          enemies: current.enemies.map((enemy) =>
            enemy.currentHp <= 0
              ? enemy
              : {
                  ...enemy,
                  buffs: stackBuff(enemy.buffs, "VULNERABLE", 1, 2),
                }
          ),
        };
        break;
      case "egypt_anubis_scale":
        current = {
          ...current,
          enemies: current.enemies.map((enemy) => {
            if (!enemy.isElite || enemy.currentHp <= 0) return enemy;
            return {
              ...enemy,
              currentHp: Math.max(1, Math.ceil(enemy.currentHp * 0.8)),
            };
          }),
        };
        break;
      case "egypt_ra_brazier":
      case "russian_yaga_mortar":
        current = {
          ...current,
          player: {
            ...current.player,
            energyCurrent: current.player.energyCurrent + 1,
          },
        };
        break;
      case "egypt_osiris_feather":
        current = {
          ...current,
          player: {
            ...current.player,
            maxHp: current.player.maxHp + 15,
            currentHp: Math.min(
              current.player.maxHp + 15,
              current.player.currentHp + 5
            ),
          },
        };
        break;
      case "love_shub_brood_core":
        current = {
          ...current,
          player: {
            ...current.player,
            energyCurrent: current.player.energyCurrent + 1,
            drawCount: current.player.drawCount + 1,
          },
          discardPile: [
            ...current.discardPile,
            {
              instanceId: nanoid(),
              definitionId: rng
                ? pickRandomStatusCardDefinitionId(rng)
                : "dazed",
              upgraded: false,
            },
          ],
        };
        break;
      case "love_elder_shard":
        current = {
          ...current,
          player: {
            ...current.player,
            focus: current.player.focus + 1,
            buffs: stackBuff(current.player.buffs, "WEAK", 1, 2),
          },
        };
        break;
      case "aztec_quetzal_crown":
        current = {
          ...current,
          player: {
            ...current.player,
            energyCurrent: current.player.energyCurrent + 1,
            drawCount: current.player.drawCount + 1,
            inkCurrent: Math.min(
              current.player.inkMax,
              current.player.inkCurrent + 1
            ),
            currentHp: Math.max(1, current.player.currentHp - 4),
          },
        };
        break;
      case "african_oracle_shell":
        // Approximation du choix: applique les deux options en version moderee.
        current = {
          ...current,
          player: {
            ...current.player,
            inkCurrent: Math.min(
              current.player.inkMax,
              current.player.inkCurrent + 1
            ),
            block: current.player.block + 6,
          },
        };
        break;
      case "celtic_cernunnos_antler":
        current = {
          ...current,
          player: {
            ...current.player,
            buffs: stackBuff(current.player.buffs, "THORNS", 3),
          },
        };
        break;
      case "russian_deathless_locket":
        current = setFlag(current, "deathless_locket_available", true);
        break;
      case "russian_rusalka_teardrop":
        current = setFlag(current, "rusalka_teardrop_active", true);
        break;
      case "russian_koschei_needle":
        if (current.floor >= Math.max(1, GAME_CONSTANTS.MAX_FLOORS - 1)) {
          current = {
            ...current,
            enemies: current.enemies.map((enemy) =>
              enemy.currentHp <= 0
                ? enemy
                : {
                    ...enemy,
                    buffs: stackBuff(enemy.buffs, "VULNERABLE", 1, 2),
                  }
            ),
          };
        }
        break;
      case "celtic_sidhe_cloak":
        current = setFlag(current, "sidhe_cloak_available", true);
        break;
      case "celtic_oak_geas":
        current = setFlag(current, "oak_geas_available", true);
        break;
      case "aztec_tezca_mirror":
        current = setCounter(current, "tezca_reflect_hits_left", 5);
        break;
      case "african_soundiata_standard":
        current = {
          ...current,
          player: {
            ...current.player,
            strength: current.player.strength + 1,
            focus: current.player.focus + 1,
            drawCount: current.player.drawCount + 1,
          },
        };
        break;
      case "library_margin_inkpot":
      case "egypt_tomb_censer":
        // These "first SKILL each turn" relics must already be armed on turn 1.
        current = setFlag(current, "turn_first_skill_relic_active", true);
        break;
      case "scroll_of_marginalia":
        current = {
          ...current,
          player: {
            ...current.player,
            drawCount: current.player.drawCount + 1,
          },
          discardPile: [
            ...current.discardPile,
            { instanceId: nanoid(), definitionId: "dazed", upgraded: false },
          ],
        };
        break;
      case "venom_grimoire":
        current = {
          ...current,
          relicModifiers: {
            ...(current.relicModifiers ?? {}),
            enemyPoisonDamageMultiplier:
              (current.relicModifiers?.enemyPoisonDamageMultiplier ?? 1) + 1.0,
          },
        };
        break;
      case "hemorrhage_codex":
        current = {
          ...current,
          relicModifiers: {
            ...(current.relicModifiers ?? {}),
            enemyBleedDamageMultiplier:
              (current.relicModifiers?.enemyBleedDamageMultiplier ?? 1) + 1.0,
          },
        };
        break;
      case "plague_vial":
        current = {
          ...current,
          enemies: current.enemies.map((enemy) =>
            enemy.currentHp <= 0
              ? enemy
              : {
                  ...enemy,
                  buffs: stackBuff(enemy.buffs, "POISON", 6),
                }
          ),
        };
        if (
          current.enemies.filter((enemy) => enemy.currentHp > 0).length >= 3
        ) {
          current = {
            ...current,
            player: {
              ...current.player,
              inkCurrent: Math.min(
                current.player.inkMax,
                current.player.inkCurrent + 1
              ),
            },
          };
        }
        break;
      case "crimson_covenant":
        current = {
          ...current,
          enemies: current.enemies.map((enemy) =>
            enemy.currentHp <= 0
              ? enemy
              : {
                  ...enemy,
                  buffs: stackBuff(enemy.buffs, "BLEED", 5),
                }
          ),
        };
        break;
      case "philosophers_tome":
        current = {
          ...current,
          player: {
            ...current.player,
            strength: current.player.strength + 2,
            energyMax: current.player.energyMax + 1,
            energyCurrent: current.player.energyCurrent + 1,
          },
          discardPile: [
            ...current.discardPile,
            {
              instanceId: nanoid(),
              definitionId: "haunting_regret",
              upgraded: false,
            },
          ],
        };
        break;
    }
  }

  return current;
}

/**
 * Apply turn-start relic effects.
 */
export function applyRelicsOnTurnStart(
  state: CombatState,
  relicIds: string[],
  rng?: RNG
): CombatState {
  const retainRatios = [relicIds.includes("library_colossus_plate") ? 0.3 : 0];
  const retainedRatio = Math.max(...retainRatios);
  const keepEnergy = relicIds.includes("eternal_hourglass");
  const retainedBlock =
    retainedRatio > 0 ? Math.floor(state.player.block * retainedRatio) : 0;
  const energyCurrent = keepEnergy
    ? state.player.energyCurrent + state.player.energyMax
    : state.player.energyMax;

  let current: CombatState = {
    ...state,
    player: {
      ...state.player,
      block: Math.max(retainedBlock, getKeptBlock(state)),
      energyCurrent,
    },
  };

  // Reset common per-turn counters used by several relic triggers.
  current = {
    ...current,
    relicFlags: {
      ...(current.relicFlags ?? {}),
      turn_first_skill_relic_active: false,
      anansi_skill_dup_pending: false,
      turn_margin_tabs_ready: false,
      turn_archive_recovered: false,
    },
    relicCounters: {
      ...(current.relicCounters ?? {}),
      turn_attack_count: 0,
      turn_skill_count: 0,
      turn_cards_played: 0,
      turn_exhaust_triggers: 0,
      turn_kills: 0,
      turn_empty_hand_draws: 0,
      turn_fenrir_triggers: 0,
      turn_valkyrie_draws: 0,
      turn_snow_charm_draws: 0,
      turn_sunbird_triggers: 0,
      turn_shuriken_attack_sets: 0,
      turn_nunchaku_attacks: 0,
      turn_drawn_count: 0,
      turn_player_drawn_count: 0,
      turn_rusalka_focus_granted: 0,
    },
  };
  if (relicIds.includes("guardians_seal")) {
    current = setFlag(current, "guardians_seal_ready", true);
  }

  const pendingNextTurnEnergy = getCounter(current, "next_turn_energy_bonus");
  if (pendingNextTurnEnergy > 0) {
    current = {
      ...current,
      player: {
        ...current.player,
        energyCurrent: current.player.energyCurrent + pendingNextTurnEnergy,
      },
    };
    current = setCounter(current, "next_turn_energy_bonus", 0);
  }

  for (const relicId of relicIds) {
    switch (relicId) {
      case "yaga_skull":
        if (current.turnNumber % 3 === 0) {
          current = {
            ...current,
            discardPile: [
              ...current.discardPile,
              { instanceId: nanoid(), definitionId: "dazed", upgraded: false },
            ],
          };
        }
        break;

      case "thorn_mantle": {
        const existingThorns = current.player.buffs.find(
          (b) => b.type === "THORNS"
        );
        if (existingThorns) {
          current = {
            ...current,
            player: {
              ...current.player,
              buffs: current.player.buffs.map((b) =>
                b.type === "THORNS" ? { ...b, stacks: b.stacks + 1 } : b
              ),
            },
          };
        } else {
          current = {
            ...current,
            player: {
              ...current.player,
              buffs: stackBuff(current.player.buffs, "THORNS", 1),
            },
          };
        }
        break;
      }

      case "dagdas_club": {
        const existingThorns = current.player.buffs.find(
          (buff) => buff.type === "THORNS"
        );
        current = {
          ...current,
          player: {
            ...current.player,
            buffs: existingThorns
              ? current.player.buffs.map((buff) =>
                  buff.type === "THORNS"
                    ? { ...buff, stacks: buff.stacks + 1 }
                    : buff
                )
              : [
                  ...current.player.buffs,
                  { type: "THORNS" as const, stacks: 1 },
                ],
          },
        };
        break;
      }

      case "spectral_inkwell":
        current = {
          ...current,
          player: {
            ...current.player,
            inkCurrent: Math.min(
              current.player.inkMax,
              current.player.inkCurrent + 1
            ),
          },
        };
        break;

      case "fading_grimoire":
        current = {
          ...current,
          player: {
            ...current.player,
            strength: current.player.strength + 1,
          },
        };
        break;

      case "phoenix_ash":
        if (current.turnNumber % 2 === 0) {
          current = {
            ...current,
            player: {
              ...current.player,
              currentHp: Math.min(
                current.player.maxHp,
                current.player.currentHp + 4
              ),
            },
          };
        }
        break;

      case "guardian_dune_amulet":
        if (current.player.currentHp * 2 < current.player.maxHp) {
          current = {
            ...current,
            player: {
              ...current.player,
              currentHp: Math.min(
                current.player.maxHp,
                current.player.currentHp + 2
              ),
            },
          };
        }
        break;

      case "tendril_star_knot":
        current = {
          ...current,
          player: {
            ...current.player,
            inkCurrent: Math.min(
              current.player.inkMax,
              current.player.inkCurrent + 1
            ),
          },
          discardPile: [
            ...current.discardPile,
            { instanceId: nanoid(), definitionId: "dazed", upgraded: false },
          ],
        };
        break;

      case "beast_bog_heart":
        current = {
          ...current,
          player: {
            ...current.player,
            currentHp: Math.max(1, current.player.currentHp - 1),
            energyCurrent: current.player.energyCurrent + 1,
          },
        };
        break;

      case "apprentice_oak_scroll":
        current = {
          ...current,
          player: {
            ...current.player,
            currentHp: Math.min(
              current.player.maxHp,
              current.player.currentHp + 2
            ),
          },
        };
        break;

      case "hound_amber_fang":
        current = {
          ...current,
          player: {
            ...current.player,
            block: current.player.block + 2,
          },
        };
        break;

      // Planned relics: start-of-turn / periodic mechanics
      case "viking_serpent_scale":
        if (current.player.block <= 0) {
          current = {
            ...current,
            player: {
              ...current.player,
              block: current.player.block + 8,
            },
          };
        }
        break;
      case "library_prep_satchel":
        if (getCounter(current, "library_prep_satchel_cleanup_pending") > 0) {
          current = {
            ...current,
            player: {
              ...current.player,
              drawCount: Math.max(0, current.player.drawCount - 2),
            },
          };
          current = setCounter(
            current,
            "library_prep_satchel_cleanup_pending",
            0
          );
        }
        break;
      case "love_byakhee_wing":
        if (current.hand.length === 0 && rng) {
          current = drawCards(
            current,
            2,
            rng,
            "SYSTEM",
            "RELIC_LOVE_BYAKHEE_WING"
          );
        }
        break;
      case "love_nyar_mask":
        if (current.turnNumber % 3 === 0) {
          current = {
            ...current,
            player: {
              ...current.player,
              inkCurrent: Math.min(
                current.player.inkMax,
                current.player.inkCurrent + 2
              ),
              strength: current.player.strength + 1,
            },
          };
        }
        break;
      case "russian_midwinter_star":
        if (current.turnNumber % 3 === 0) {
          current = {
            ...current,
            player: {
              ...current.player,
              energyCurrent: current.player.energyCurrent + 1,
            },
          };
          if (rng) {
            current = drawCards(
              current,
              1,
              rng,
              "SYSTEM",
              "RELIC_RUSSIAN_MIDWINTER_STAR"
            );
          }
        }
        break;
      case "global_labyrinth_spiral": {
        const cycle = (((current.turnNumber - 1) % 3) + 3) % 3;
        if (cycle === 0) {
          current = {
            ...current,
            player: {
              ...current.player,
              energyCurrent: current.player.energyCurrent + 1,
            },
          };
        } else if (cycle === 1) {
          if (rng) {
            current = drawCards(
              current,
              1,
              rng,
              "SYSTEM",
              "RELIC_GLOBAL_LABYRINTH_SPIRAL"
            );
          }
        } else {
          current = {
            ...current,
            player: {
              ...current.player,
              strength: current.player.strength + 1,
            },
          };
        }
        break;
      }
      case "library_margin_inkpot":
      case "egypt_tomb_censer":
        // Marker flags consumed in applyRelicsOnCardPlayed.
        current = setFlag(current, "turn_first_skill_relic_active", true);
        break;
      case "arcane_reservoir":
        if (current.turnNumber % 2 === 1) {
          current = {
            ...current,
            player: {
              ...current.player,
              inkCurrent: Math.min(
                current.player.inkMax,
                current.player.inkCurrent + 2
              ),
            },
          };
        }
        break;
      case "crimson_covenant":
        current = {
          ...current,
          enemies: current.enemies.map((enemy) =>
            enemy.currentHp <= 0
              ? enemy
              : { ...enemy, buffs: applyBuff(enemy.buffs, "BLEED", 1) }
          ),
        };
        break;
      case "venom_pouch":
        current = {
          ...current,
          enemies: current.enemies.map((enemy) => {
            if (enemy.currentHp <= 0) return enemy;
            const existing = enemy.buffs.find((b) => b.type === "POISON");
            return {
              ...enemy,
              buffs: existing
                ? enemy.buffs.map((b) =>
                    b.type === "POISON" ? { ...b, stacks: b.stacks + 1 } : b
                  )
                : [...enemy.buffs, { type: "POISON" as const, stacks: 1 }],
            };
          }),
        };
        break;
      case "eternal_flow":
        if ((current.turnNumber - 1) % 3 === 0) {
          current = {
            ...current,
            player: {
              ...current.player,
              inkCurrent: Math.min(
                current.player.inkMax,
                current.player.inkCurrent + 3
              ),
            },
          };
        } else if ((current.turnNumber - 1) % 3 === 1) {
          current = {
            ...current,
            player: {
              ...current.player,
              block: current.player.block + 6,
            },
          };
        } else {
          current = {
            ...current,
            player: {
              ...current.player,
              strength: current.player.strength + 2,
            },
          };
        }
        break;
    }
  }

  return current;
}

/**
 * Apply relic effects at the end of the player's turn (before discarding hand).
 */
export function applyRelicsOnTurnEnd(
  state: CombatState,
  relicIds: string[]
): CombatState {
  let current = state;

  for (const relicId of relicIds) {
    switch (relicId) {
      case "solar_disc": {
        const converted = Math.min(2, current.player.energyCurrent);
        current = {
          ...current,
          player: {
            ...current.player,
            energyCurrent: current.player.energyCurrent - converted,
            inkCurrent: Math.min(
              current.player.inkMax,
              current.player.inkCurrent + converted
            ),
          },
        };
        break;
      }

      case "cernunnos_horn":
        if (current.player.block <= 0) {
          const existing = current.player.buffs.find(
            (buff) => buff.type === "THORNS"
          );
          current = {
            ...current,
            player: {
              ...current.player,
              buffs: existing
                ? current.player.buffs.map((buff) =>
                    buff.type === "THORNS"
                      ? { ...buff, stacks: buff.stacks + 2 }
                      : buff
                  )
                : [
                    ...current.player.buffs,
                    { type: "THORNS" as const, stacks: 2 },
                  ],
            },
          };
        }
        break;

      case "iron_codex":
        current = {
          ...current,
          player: {
            ...current.player,
            block: current.player.block + current.hand.length,
          },
        };
        break;

      case "resonant_quill":
        current = {
          ...current,
          player: {
            ...current.player,
            inkCurrent: Math.min(
              current.player.inkMax,
              current.player.inkCurrent + Math.min(current.hand.length, 3)
            ),
          },
        };
        break;

      case "ember_seal":
        current = {
          ...current,
          player: {
            ...current.player,
            block: current.player.block + current.player.energyCurrent * 3,
          },
        };
        break;

      case "ink_spindle":
        if (current.hand.length === 0) {
          current = {
            ...current,
            player: {
              ...current.player,
              focus: current.player.focus + 1,
            },
          };
        }
        break;

      case "guard_czar_medal":
        current = {
          ...current,
          player: {
            ...current.player,
            block: current.player.block + 4,
          },
        };
        break;

      case "cossack_iron_spur":
        current = {
          ...current,
          player: {
            ...current.player,
            inkCurrent: Math.min(
              current.player.inkMax,
              current.player.inkCurrent + 1
            ),
          },
        };
        break;

      case "giant_baobab_seed":
        if (current.player.block <= 0) {
          current = {
            ...current,
            player: {
              ...current.player,
              block: current.player.block + 6,
            },
          };
        }
        break;

      // Planned relics: end-of-turn combo/tempo checks
      case "greek_stoa_treatise":
        if (current.hand.length >= 6) {
          current = incrementCounter(current, "next_turn_energy_bonus", 1);
        }
        break;
      case "celtic_dagda_cauldron":
        if (getCounter(current, "turn_skill_count") >= 3) {
          current = incrementCounter(current, "next_turn_energy_bonus", 1);
        }
        break;
      case "aztec_tzitzimitl_star":
        if (getCounter(current, "turn_nunchaku_attacks") >= 4) {
          current = incrementCounter(current, "next_turn_energy_bonus", 1);
          current = setCounter(current, "turn_nunchaku_attacks", 0);
        }
        break;
      case "russian_yaga_mortar":
        if (current.turnNumber === 3) {
          current = {
            ...current,
            discardPile: [
              ...current.discardPile,
              {
                instanceId: nanoid(),
                definitionId: "smudged_lens",
                upgraded: false,
              },
            ],
            player: {
              ...current.player,
              focus: current.player.focus + 2,
            },
          };
        }
        break;
      case "scribe_warfolio":
        if (getCounter(current, "turn_cards_played") >= 4) {
          current = {
            ...current,
            player: {
              ...current.player,
              inkCurrent: Math.min(
                current.player.inkMax,
                current.player.inkCurrent + 1
              ),
              block: current.player.block + 5,
            },
          };
        }
        break;
      case MARGIN_TABS_ID:
        if (current.hand.length >= 3 && canUseMarginTabs(current)) {
          // A defeated member of a group still occupies its slot. Taking out
          // an attacker should never cost the player their protection.
          const protectedGroup =
            current.enemies.length >= 3 &&
            current.relicFlags?.turn_margin_tabs_ready;
          current = {
            ...current,
            player: {
              ...current.player,
              block: Math.max(
                current.player.block + 5,
                protectedGroup ? MARGIN_TABS_MIN_BLOCK : 0
              ),
            },
          };
        }
        break;
      case "bibliothecaire_grand_catalogue":
        if (
          getCounter(current, "turn_skill_count") >= 2 &&
          current.hand.length >= 2
        ) {
          current = incrementCounter(current, "next_turn_energy_bonus", 1);
          current = {
            ...current,
            player: {
              ...current.player,
              focus: current.player.focus + 1,
              block: current.player.block + 4,
            },
          };
        }
        break;
      case "endless_codex": {
        const drawn = getCounter(current, "turn_drawn_count");
        if (drawn > 0) {
          const damage = drawn * 2;
          current = {
            ...current,
            enemies: current.enemies.map((enemy) => {
              if (enemy.currentHp <= 0) return enemy;
              const result = applyDamage(enemy, damage);
              return {
                ...enemy,
                currentHp: result.currentHp,
                block: result.block,
              };
            }),
          };
        }
        break;
      }
    }
  }

  return current;
}

/**
 * Apply relic effects when a card is played.
 * cardType is the type field of the card definition (e.g. "ATTACK", "SKILL", "POWER").
 */
export function applyRelicsOnCardPlayed(
  state: CombatState,
  relicIds: string[],
  cardType: string,
  context?: {
    beforeState?: CombatState;
    targetId?: string | null;
    rng?: RNG;
  }
): CombatState {
  const beforeState = context?.beforeState ?? state;
  const rng = context?.rng;
  const targetId = context?.targetId ?? null;
  let current = state;

  const getBuffStacks = (
    buffs: Array<{ type: string; stacks: number }>,
    type: string
  ): number => buffs.find((buff) => buff.type === type)?.stacks ?? 0;

  const hasAnyDebuff = (buffs: Array<{ type: string; stacks: number }>) =>
    ["WEAK", "VULNERABLE", "POISON", "BLEED", "STUN"].some(
      (type) => getBuffStacks(buffs, type) > 0
    );

  const applyDamageToAllEnemies = (
    value: number,
    exceptInstanceId?: string
  ) => {
    current = {
      ...current,
      enemies: current.enemies.map((enemy) => {
        if (enemy.currentHp <= 0) return enemy;
        if (exceptInstanceId && enemy.instanceId === exceptInstanceId)
          return enemy;
        const result = applyDamage(enemy, value);
        return {
          ...enemy,
          currentHp: result.currentHp,
          block: result.block,
        };
      }),
    };
  };

  const applyDebuffToAllEnemies = (type: "WEAK" | "VULNERABLE") => {
    current = {
      ...current,
      enemies: current.enemies.map((enemy) =>
        enemy.currentHp <= 0
          ? enemy
          : {
              ...enemy,
              buffs: stackBuff(enemy.buffs, type, 1, 2),
            }
      ),
    };
  };

  const applyDotToAllEnemies = (type: "POISON" | "BLEED", stacks: number) => {
    current = {
      ...current,
      enemies: current.enemies.map((enemy) => {
        if (enemy.currentHp <= 0) return enemy;
        return { ...enemy, buffs: applyBuff(enemy.buffs, type, stacks) };
      }),
    };
  };

  // Compare the resolved play before other relics add their own draws or Block.
  // Block from the hero's passive power lands during the play, but it does not
  // come from the card, so it must not disqualify the play.
  const openingBlock = getOpeningBlockSpent(beforeState, state);
  if (
    relicIds.includes(MARGIN_TABS_ID) &&
    !state.relicFlags?.turn_margin_tabs_ready &&
    state.player.block <= beforeState.player.block + openingBlock &&
    (getCounter(state, "turn_drawn_count") >
      getCounter(beforeState, "turn_drawn_count") ||
      (state.archivedCards?.length ?? 0) >
        (beforeState.archivedCards?.length ?? 0))
  ) {
    current = setFlag(current, "turn_margin_tabs_ready");
  }

  current = incrementCounter(current, "turn_cards_played", 1);
  current = incrementCounter(current, "combat_cards_played", 1);
  if (cardType === "ATTACK") {
    current = incrementCounter(current, "turn_attack_count", 1);
    current = incrementCounter(current, "combat_attack_count", 1);
    current = incrementCounter(current, "turn_nunchaku_attacks", 1);
  }
  if (cardType === "SKILL") {
    current = incrementCounter(current, "turn_skill_count", 1);
    current = incrementCounter(current, "combat_skill_count", 1);
  }

  const firstAttackThisTurn =
    cardType === "ATTACK" && getCounter(current, "turn_attack_count") === 1;
  const firstAttackThisCombat =
    cardType === "ATTACK" && getCounter(current, "combat_attack_count") === 1;
  const firstSkillThisTurn =
    cardType === "SKILL" && getCounter(current, "turn_skill_count") === 1;
  const exhaustedThisPlay = Math.max(
    0,
    current.exhaustPile.length - beforeState.exhaustPile.length
  );

  if (
    exhaustedThisPlay > 0 &&
    getCounter(current, "turn_exhaust_triggers") === 0 &&
    (relicIds.includes("spawn_void_ichor") ||
      relicIds.includes("surgeon_mi_go_tools"))
  ) {
    current = incrementCounter(current, "turn_exhaust_triggers", 1);
    if (relicIds.includes("spawn_void_ichor")) {
      current = {
        ...current,
        player: {
          ...current.player,
          inkCurrent: Math.min(
            current.player.inkMax,
            current.player.inkCurrent + 1
          ),
        },
      };
    }
    if (relicIds.includes("surgeon_mi_go_tools")) {
      current = {
        ...current,
        player: {
          ...current.player,
          currentHp: Math.min(
            current.player.maxHp,
            current.player.currentHp + 1
          ),
        },
      };
    }
  }

  const exhaustEnergyStacks = getBuffStacks(
    current.player.buffs,
    "EXHAUST_ENERGY"
  );
  if (exhaustedThisPlay > 0 && exhaustEnergyStacks > 0) {
    current = {
      ...current,
      player: {
        ...current.player,
        energyCurrent:
          current.player.energyCurrent +
          exhaustedThisPlay * exhaustEnergyStacks,
      },
    };
  }

  if (
    cardType === "SKILL" &&
    current.relicFlags?.turn_first_skill_relic_active
  ) {
    if (relicIds.includes("library_margin_inkpot")) {
      current = {
        ...current,
        player: {
          ...current.player,
          inkCurrent: Math.min(
            current.player.inkMax,
            current.player.inkCurrent + 1
          ),
        },
      };
    }
    if (relicIds.includes("egypt_tomb_censer")) {
      // Approximation: refund 1 energy on first SKILL each turn.
      current = {
        ...current,
        player: {
          ...current.player,
          energyCurrent: current.player.energyCurrent + 1,
        },
      };
    }
    current = setFlag(current, "turn_first_skill_relic_active", false);
  }

  for (const relicId of relicIds) {
    switch (relicId) {
      case "archivists_lens":
        if (cardType === "POWER" && current.relicFlags?.archivists_lens_ready) {
          current = {
            ...current,
            player: {
              ...current.player,
              focus: current.player.focus + 2,
            },
          };
          if (rng) {
            current = drawCards(
              current,
              2,
              rng,
              "SYSTEM",
              "RELIC_ARCHIVISTS_LENS"
            );
          }
          current = setFlag(current, "archivists_lens_ready", false);
        }
        break;

      case "eye_of_maat":
        if (getCounter(current, "turn_cards_played") === 1) {
          // The scales give back what was not played.
          if (cardType === "SKILL") applyDamageToAllEnemies(5);
          if (cardType === "ATTACK") {
            current = {
              ...current,
              player: { ...current.player, block: current.player.block + 5 },
            };
          }
          if (cardType === "POWER") {
            current = {
              ...current,
              player: { ...current.player, focus: current.player.focus + 1 },
            };
          }
        }
        break;

      case "quetzal_feather":
        if (getCounter(current, "turn_cards_played") === 1) {
          if (cardType === "ATTACK") {
            current = {
              ...current,
              player: { ...current.player, block: current.player.block + 5 },
            };
          }
          if (cardType === "SKILL") {
            current = {
              ...current,
              player: {
                ...current.player,
                inkCurrent: Math.min(
                  current.player.inkMax,
                  current.player.inkCurrent + 2
                ),
              },
            };
          }
          if (cardType === "POWER") {
            current = {
              ...current,
              player: {
                ...current.player,
                energyCurrent: current.player.energyCurrent + 1,
              },
            };
          }
        }
        break;

      case "griot_drum":
        if (getCounter(current, "turn_cards_played") % 3 === 0) {
          if (cardType === "ATTACK") {
            current = {
              ...current,
              player: {
                ...current.player,
                strength: current.player.strength + 1,
              },
            };
          } else if (cardType === "SKILL") {
            current = {
              ...current,
              player: { ...current.player, block: current.player.block + 6 },
            };
          } else {
            current = {
              ...current,
              player: {
                ...current.player,
                inkCurrent: Math.min(
                  current.player.inkMax,
                  current.player.inkCurrent + 2
                ),
              },
            };
          }
        }
        break;

      case "void_shard":
        if (getCounter(current, "combat_cards_played") % 5 === 0) {
          current = {
            ...current,
            player: { ...current.player, focus: current.player.focus + 2 },
            discardPile: [
              ...current.discardPile,
              { instanceId: nanoid(), definitionId: "dazed", upgraded: false },
            ],
          };
        }
        break;

      case "weavers_thread":
        if (
          cardType === "SKILL" &&
          getCounter(current, "turn_skill_count") % 3 === 0
        ) {
          current = {
            ...current,
            player: { ...current.player, block: current.player.block + 2 },
          };
          if (rng) {
            current = drawCards(
              current,
              1,
              rng,
              "SYSTEM",
              "RELIC_WEAVERS_THREAD"
            );
          }
        }
        break;

      case "stone_pendant":
        if (firstAttackThisTurn && targetId) {
          const target = beforeState.enemies.find(
            (enemy) => enemy.instanceId === targetId
          );
          if (target && target.currentHp >= target.maxHp) {
            current = {
              ...current,
              player: { ...current.player, block: current.player.block + 8 },
            };
          }
        }
        break;

      case "viking_hel_signet":
        if (firstAttackThisTurn && targetId) {
          const target = beforeState.enemies.find(
            (enemy) => enemy.instanceId === targetId
          );
          if (target && getBuffStacks(target.buffs, "VULNERABLE") > 0) {
            const existing = current.player.buffs.find(
              (buff) => buff.type === "THORNS"
            );
            current = {
              ...current,
              player: {
                ...current.player,
                buffs: existing
                  ? current.player.buffs.map((buff) =>
                      buff.type === "THORNS"
                        ? { ...buff, stacks: buff.stacks + 2 }
                        : buff
                    )
                  : [
                      ...current.player.buffs,
                      { type: "THORNS" as const, stacks: 2 },
                    ],
              },
            };
          }
        }
        break;

      case "celtic_cernunnos_antler":
        if (
          firstSkillThisTurn &&
          getBuffStacks(current.player.buffs, "THORNS") > 0
        ) {
          current = {
            ...current,
            player: {
              ...current.player,
              currentHp: Math.min(
                current.player.maxHp,
                current.player.currentHp + 1
              ),
            },
          };
        }
        break;

      case "scholars_stone":
        if (cardType === "ATTACK") {
          current = {
            ...current,
            player: {
              ...current.player,
              inkCurrent: Math.min(
                current.player.inkMax,
                current.player.inkCurrent + 1
              ),
            },
          };
        }
        break;

      case "reactive_binding":
        if (cardType === "SKILL") {
          current = {
            ...current,
            player: {
              ...current.player,
              block: current.player.block + 1,
            },
          };
        }
        break;

      case "lamia_veil":
        if (cardType === "SKILL") {
          applyDamageToAllEnemies(1);
        }
        break;

      case "automaton_bronze_gear":
        if (cardType === "ATTACK") {
          current = {
            ...current,
            player: {
              ...current.player,
              block: current.player.block + 2,
            },
          };
        }
        break;

      case "library_midnight_press":
        if (getCounter(current, "combat_cards_played") % 10 === 0) {
          current = {
            ...current,
            player: {
              ...current.player,
              inkCurrent: Math.min(
                current.player.inkMax,
                current.player.inkCurrent + 1
              ),
            },
          };
          if (rng) {
            current = drawCards(
              current,
              2,
              rng,
              "SYSTEM",
              "RELIC_LIBRARY_MIDNIGHT_PRESS"
            );
          }
        }
        break;

      case "greek_harpy_pinion": {
        const progress = getCounter(current, "harpy_sequence_progress");
        if (cardType === "SKILL") {
          current = setCounter(
            current,
            "harpy_sequence_progress",
            Math.min(2, progress + 1)
          );
        } else if (cardType === "ATTACK" && progress >= 2) {
          if (rng) {
            current = drawCards(
              current,
              1,
              rng,
              "SYSTEM",
              "RELIC_GREEK_HARPY_PINION"
            );
          }
          current = setCounter(current, "harpy_sequence_progress", 0);
        } else {
          current = setCounter(current, "harpy_sequence_progress", 0);
        }
        break;
      }

      case "celtic_grove_compass":
        if (
          firstSkillThisTurn &&
          current.player.buffs.some(
            (buff) => buff.type === "THORNS" && buff.stacks > 0
          )
        ) {
          current = {
            ...current,
            player: {
              ...current.player,
              block: current.player.block + 3,
            },
          };
        }
        break;

      case "hels_crown":
        if (firstSkillThisTurn) {
          const thorns = current.player.buffs.find(
            (buff) => buff.type === "THORNS"
          );
          current = {
            ...current,
            player: {
              ...current.player,
              block: current.player.block + 3,
              buffs: thorns
                ? current.player.buffs.map((buff) =>
                    buff.type === "THORNS"
                      ? { ...buff, stacks: buff.stacks + 1 }
                      : buff
                  )
                : [
                    ...current.player.buffs,
                    { type: "THORNS" as const, stacks: 1 },
                  ],
            },
          };
        }
        break;

      case "hydra_scale":
        if (
          cardType === "ATTACK" &&
          getCounter(current, "turn_attack_count") % 3 === 0
        ) {
          const thorns = current.player.buffs.find(
            (buff) => buff.type === "THORNS"
          );
          current = {
            ...current,
            player: {
              ...current.player,
              buffs: thorns
                ? current.player.buffs.map((buff) =>
                    buff.type === "THORNS"
                      ? { ...buff, stacks: buff.stacks + 2 }
                      : buff
                  )
                : [
                    ...current.player.buffs,
                    { type: "THORNS" as const, stacks: 2 },
                  ],
            },
          };
        }
        break;

      case "obsidian_mirror":
        if (firstAttackThisTurn && targetId) {
          current = {
            ...current,
            enemies: current.enemies.map((enemy) =>
              enemy.instanceId === targetId && enemy.currentHp > 0
                ? {
                    ...enemy,
                    buffs: stackBuff(enemy.buffs, "VULNERABLE", 1, 2),
                  }
                : enemy
            ),
          };
        }
        break;

      case "wolf_fang":
        if (firstAttackThisTurn && targetId) {
          const beforeTarget = beforeState.enemies.find(
            (enemy) => enemy.instanceId === targetId
          );
          if (
            beforeTarget &&
            beforeTarget.currentHp > 0 &&
            beforeTarget.currentHp * 2 < beforeTarget.maxHp
          ) {
            current = {
              ...current,
              enemies: current.enemies.map((enemy) => {
                if (enemy.instanceId !== targetId || enemy.currentHp <= 0) {
                  return enemy;
                }
                const result = applyDamage(enemy, 8);
                return {
                  ...enemy,
                  currentHp: result.currentHp,
                  block: result.block,
                };
              }),
            };
          }
        }
        break;

      case "bleeding_thistle":
        if (firstAttackThisTurn) {
          // Count before damage so landing a killing blow never costs protection.
          const livingEnemies = beforeState.enemies.filter(
            (enemy) => enemy.currentHp > 0
          ).length;
          const guard = 3 + Math.max(0, livingEnemies - 1);
          current = {
            ...current,
            player: { ...current.player, block: current.player.block + guard },
          };
        }
        if (
          cardType === "ATTACK" &&
          getCounter(current, "turn_attack_count") % 3 === 0
        ) {
          applyDotToAllEnemies("BLEED", 2);
        }
        break;

      case "venom_pouch":
        if (
          cardType === "SKILL" &&
          getCounter(current, "turn_skill_count") % 3 === 0
        ) {
          applyDotToAllEnemies("POISON", 2);
        }
        break;

      case "scribe_opening_glyph":
        if (getCounter(current, "turn_cards_played") === 1) {
          if (cardType === "ATTACK") {
            current = {
              ...current,
              player: {
                ...current.player,
                block: current.player.block + 4,
              },
            };
          }
          if (cardType === "SKILL") {
            current = {
              ...current,
              player: {
                ...current.player,
                inkCurrent: Math.min(
                  current.player.inkMax,
                  current.player.inkCurrent + 1
                ),
              },
            };
          }
        }
        break;

      case "scribe_sealed_edition":
        if (getCounter(current, "combat_cards_played") % 6 === 0) {
          current = {
            ...current,
            player: {
              ...current.player,
              energyCurrent: current.player.energyCurrent + 1,
            },
          };
          if (rng) {
            current = drawCards(
              current,
              1,
              rng,
              "SYSTEM",
              "RELIC_SCRIBE_SEALED_EDITION"
            );
          }
        }
        break;

      case "scribe_black_index":
        if (firstSkillThisTurn) {
          current = {
            ...current,
            player: {
              ...current.player,
              energyCurrent: current.player.energyCurrent + 1,
            },
          };
        }
        break;

      case "bibliothecaire_quiet_lens":
        if (firstSkillThisTurn) {
          current = {
            ...current,
            player: {
              ...current.player,
              focus: current.player.focus + 1,
            },
          };
        }
        break;

      case "bibliothecaire_cross_reference":
        if (
          cardType === "SKILL" &&
          getCounter(current, "turn_skill_count") > 0 &&
          getCounter(current, "turn_skill_count") % 2 === 0 &&
          rng
        ) {
          current = drawCards(
            current,
            1,
            rng,
            "SYSTEM",
            "RELIC_BIBLIOTHECAIRE_CROSS_REFERENCE"
          );
        }
        break;

      case "bibliothecaire_restricted_index":
        if (
          cardType === "SKILL" &&
          getCounter(current, "turn_skill_count") === 3
        ) {
          current = {
            ...current,
            player: {
              ...current.player,
              energyCurrent: current.player.energyCurrent + 1,
              block: current.player.block + 6,
            },
          };
        }
        break;

      case "broodling_hydra_spine":
        if (cardType === "ATTACK") {
          current = {
            ...current,
            player: {
              ...current.player,
              strength: current.player.strength + 1,
            },
          };
        }
        break;

      case "impundulu_thunder_plume":
        if (cardType === "ATTACK") {
          applyDamageToAllEnemies(1);
        }
        break;

      case "plague_carillon":
        applyDamageToAllEnemies(1);
        break;

      // Planned relics: card-play combo triggers
      case "library_redaction_quill":
        if (
          cardType === "SKILL" &&
          getCounter(current, "turn_skill_count") > 0 &&
          getCounter(current, "turn_skill_count") % 3 === 0
        ) {
          applyDebuffToAllEnemies("WEAK");
        }
        break;
      case "viking_maiden_rune":
        if (
          cardType === "SKILL" &&
          getCounter(current, "combat_skill_count") > 0 &&
          getCounter(current, "combat_skill_count") % 3 === 0
        ) {
          current = {
            ...current,
            player: {
              ...current.player,
              buffs: stackBuff(current.player.buffs, "THORNS", 1),
            },
          };
        }
        break;
      case "african_mask_drum":
        if (
          cardType === "SKILL" &&
          getCounter(current, "turn_skill_count") > 0 &&
          getCounter(current, "turn_skill_count") % 3 === 0
        ) {
          current = {
            ...current,
            player: {
              ...current.player,
              strength: current.player.strength + 1,
            },
          };
        }
        break;
      case "greek_satyr_flute":
        if (
          cardType === "ATTACK" &&
          getCounter(current, "turn_attack_count") > 0 &&
          getCounter(current, "turn_attack_count") % 5 === 0
        ) {
          const strengthAfterGain = current.player.strength + 1;
          current = {
            ...current,
            player: {
              ...current.player,
              strength: strengthAfterGain,
            },
          };
          applyDamageToAllEnemies(strengthAfterGain);
        }
        break;
      case "celtic_wild_hunt_horn":
        if (
          cardType === "ATTACK" &&
          getCounter(current, "turn_attack_count") > 0 &&
          getCounter(current, "turn_attack_count") % 3 === 0
        ) {
          applyDebuffToAllEnemies("WEAK");
        }
        break;
      case "love_star_chart":
        if (
          getCounter(current, "combat_cards_played") > 0 &&
          getCounter(current, "combat_cards_played") % 5 === 0
        ) {
          applyDebuffToAllEnemies("VULNERABLE");
        }
        break;
      case "aztec_blood_calendar":
        if (
          getCounter(current, "combat_cards_played") > 0 &&
          getCounter(current, "combat_cards_played") % 12 === 0
        ) {
          current = {
            ...current,
            player: {
              ...current.player,
              currentHp: Math.min(
                current.player.maxHp,
                current.player.currentHp + 4
              ),
            },
          };
          if (rng) {
            current = drawCards(
              current,
              1,
              rng,
              "SYSTEM",
              "RELIC_AZTEC_BLOOD_CALENDAR"
            );
          }
        }
        break;
      case "african_anansi_weave":
        if (getCounter(current, "turn_cards_played") % 4 === 0) {
          current = setFlag(current, "anansi_skill_dup_pending", true);
        }
        if (
          cardType === "SKILL" &&
          current.relicFlags?.anansi_skill_dup_pending
        ) {
          current = {
            ...current,
            player: {
              ...current.player,
              block: current.player.block + 4,
            },
          };
          if (rng) {
            current = drawCards(
              current,
              1,
              rng,
              "SYSTEM",
              "RELIC_AFRICAN_ANANSI_WEAVE"
            );
          }
          current = setFlag(current, "anansi_skill_dup_pending", false);
        }
        break;
      case "african_oya_anklet":
        if (current.player.energyCurrent <= 0) {
          current = {
            ...current,
            player: {
              ...current.player,
              block: current.player.block + 6,
              buffs: stackBuff(current.player.buffs, "THORNS", 1),
            },
          };
        }
        break;
    }
  }

  const targetBefore = targetId
    ? beforeState.enemies.find((enemy) => enemy.instanceId === targetId)
    : null;
  const targetAfter = targetId
    ? current.enemies.find((enemy) => enemy.instanceId === targetId)
    : null;

  const targetWasDebuffed = targetBefore
    ? hasAnyDebuff(targetBefore.buffs)
    : false;
  const targetWasFullHp = targetBefore
    ? targetBefore.currentHp >= targetBefore.maxHp
    : false;
  const targetBlockBroken = Boolean(
    targetBefore &&
    targetAfter &&
    targetBefore.block > 0 &&
    targetAfter.block <= 0
  );

  if (
    cardType === "ATTACK" &&
    targetBefore &&
    targetAfter &&
    targetAfter.currentHp > 0
  ) {
    if (relicIds.includes("viking_raider_horn") && firstAttackThisCombat) {
      const bonus = applyDamage(targetAfter, 6);
      current = {
        ...current,
        enemies: current.enemies.map((enemy) =>
          enemy.instanceId !== targetAfter.instanceId
            ? enemy
            : {
                ...enemy,
                currentHp: bonus.currentHp,
                block: bonus.block,
                buffs: stackBuff(enemy.buffs, "VULNERABLE", 1, 2),
              }
        ),
      };
    }
    if (
      relicIds.includes("african_hyena_talisman") &&
      firstAttackThisTurn &&
      targetWasFullHp
    ) {
      const latestTarget =
        current.enemies.find(
          (enemy) => enemy.instanceId === targetAfter.instanceId
        ) ?? targetAfter;
      const bonus = applyDamage(latestTarget, 4);
      current = {
        ...current,
        enemies: current.enemies.map((enemy) =>
          enemy.instanceId !== targetAfter.instanceId
            ? enemy
            : { ...enemy, currentHp: bonus.currentHp, block: bonus.block }
        ),
      };
    }
    if (
      relicIds.includes("aztec_jaguar_fang") &&
      firstAttackThisTurn &&
      targetWasDebuffed
    ) {
      current = {
        ...current,
        player: {
          ...current.player,
          currentHp: Math.min(
            current.player.maxHp,
            current.player.currentHp + 1
          ),
        },
      };
    }
    if (relicIds.includes("greek_cyclops_iris") && firstAttackThisTurn) {
      applyDamageToAllEnemies(3, targetAfter.instanceId);
    }
    if (relicIds.includes("scribe_black_index") && firstAttackThisTurn) {
      applyDamageToAllEnemies(3, targetAfter.instanceId);
    }
  }

  if (targetBlockBroken && relicIds.includes("greek_minotaur_labrys")) {
    current = {
      ...current,
      player: {
        ...current.player,
        block: current.player.block + 3,
      },
    };
  }

  const debuffTypes = [
    "WEAK",
    "VULNERABLE",
    "POISON",
    "BLEED",
    "STUN",
  ] as const;
  let totalDebuffsApplied = 0;
  let targetDebuffsApplied = 0;
  let vulnerableApplied = 0;
  for (const beforeEnemy of beforeState.enemies) {
    const afterEnemy = current.enemies.find(
      (enemy) => enemy.instanceId === beforeEnemy.instanceId
    );
    if (!afterEnemy) continue;
    for (const debuffType of debuffTypes) {
      const beforeStacks = getBuffStacks(beforeEnemy.buffs, debuffType);
      const afterStacks = getBuffStacks(afterEnemy.buffs, debuffType);
      if (afterStacks > beforeStacks) {
        const delta = afterStacks - beforeStacks;
        totalDebuffsApplied += delta;
        if (debuffType === "VULNERABLE") vulnerableApplied += delta;
        if (targetId && afterEnemy.instanceId === targetId) {
          targetDebuffsApplied += delta;
        }
      }
    }
  }

  if (relicIds.includes("aztec_eagle_standard") && vulnerableApplied > 0) {
    current = {
      ...current,
      player: {
        ...current.player,
        block: current.player.block + 3,
      },
    };
  }

  if (
    relicIds.includes("greek_hydra_ichor") &&
    targetDebuffsApplied > 0 &&
    targetId
  ) {
    const enemy = current.enemies.find((e) => e.instanceId === targetId);
    if (enemy && enemy.currentHp > 0) {
      const result = applyDamage(enemy, targetDebuffsApplied * 2);
      current = {
        ...current,
        enemies: current.enemies.map((e) =>
          e.instanceId === targetId
            ? { ...e, currentHp: result.currentHp, block: result.block }
            : e
        ),
      };
    }
  }

  if (relicIds.includes("celtic_morrigan_feather") && totalDebuffsApplied > 0) {
    const gainedSoFar = getCounter(current, "morrigan_thorns_gained");
    const toGain = Math.max(0, Math.min(5 - gainedSoFar, totalDebuffsApplied));
    if (toGain > 0) {
      current = {
        ...current,
        player: {
          ...current.player,
          buffs: stackBuff(current.player.buffs, "THORNS", toGain),
        },
      };
      current = incrementCounter(current, "morrigan_thorns_gained", toGain);
    }
  }

  const focusGain = Math.max(
    0,
    current.player.focus - beforeState.player.focus
  );
  if (focusGain > 0 && relicIds.includes("egypt_ushabti_ward")) {
    current = {
      ...current,
      player: {
        ...current.player,
        currentHp: Math.min(
          current.player.maxHp,
          current.player.currentHp + 2 * focusGain
        ),
      },
    };
  }

  if (cardType === "ATTACK" && getCounter(current, "turn_attack_count") === 3) {
    if (relicIds.includes("african_sunbird_refrain")) {
      current = {
        ...current,
        player: {
          ...current.player,
          currentHp: Math.min(
            current.player.maxHp,
            current.player.currentHp + 2
          ),
        },
      };
      if (rng) {
        current = drawCards(
          current,
          1,
          rng,
          "SYSTEM",
          "RELIC_AFRICAN_SUNBIRD_REFRAIN"
        );
      }
      current = incrementCounter(current, "turn_sunbird_triggers", 1);
    }
  }

  const handBecameEmpty =
    beforeState.hand.length > 0 &&
    current.hand.length === 0 &&
    current.phase === "PLAYER_TURN";
  if (handBecameEmpty) {
    if (
      relicIds.includes("scribe_last_word") &&
      getCounter(current, "turn_empty_hand_draws") === 0
    ) {
      current = {
        ...current,
        player: {
          ...current.player,
          focus: current.player.focus + 1,
        },
      };
      current = incrementCounter(current, "turn_empty_hand_draws", 1);
    }
    if (relicIds.includes("russian_snow_charm")) {
      const drawsThisTurn = getCounter(current, "turn_snow_charm_draws");
      if (drawsThisTurn < 2 && rng) {
        current = drawCards(
          current,
          1,
          rng,
          "SYSTEM",
          "RELIC_RUSSIAN_SNOW_CHARM"
        );
        current = incrementCounter(current, "turn_snow_charm_draws", 1);
      }
    }
    if (
      relicIds.includes("viking_longship_standard") &&
      getCounter(current, "longship_standard_used") === 0
    ) {
      current = {
        ...current,
        player: {
          ...current.player,
          energyCurrent: current.player.energyCurrent + 1,
        },
      };
      if (rng) {
        current = drawCards(
          current,
          2,
          rng,
          "SYSTEM",
          "RELIC_VIKING_LONGSHIP_STANDARD"
        );
      }
      current = setCounter(current, "longship_standard_used", 1);
    }
  }

  const beforeLiving = new Set(
    beforeState.enemies
      .filter((enemy) => enemy.currentHp > 0)
      .map((enemy) => enemy.instanceId)
  );
  const killedNow = current.enemies.filter(
    (enemy) => beforeLiving.has(enemy.instanceId) && enemy.currentHp <= 0
  );
  const killCount = killedNow.length;
  if (killCount > 0) {
    const turnKillsBefore = getCounter(current, "turn_kills");
    const combatKillsBefore = getCounter(current, "combat_kills");
    current = setCounter(current, "turn_kills", turnKillsBefore + killCount);
    current = setCounter(
      current,
      "combat_kills",
      combatKillsBefore + killCount
    );

    if (relicIds.includes("greek_hydra_heart")) {
      current = {
        ...current,
        player: {
          ...current.player,
          currentHp: Math.min(
            current.player.maxHp,
            current.player.currentHp + 3 * killCount
          ),
          strength: current.player.strength + killCount,
        },
      };
    }

    if (
      relicIds.includes("aztec_huitzil_fire") &&
      getCounter(current, "huitzil_first_kill_done") === 0
    ) {
      current = {
        ...current,
        player: {
          ...current.player,
          strength: current.player.strength + 1,
        },
      };
      current = setCounter(current, "huitzil_first_kill_done", 1);
    }

    if (relicIds.includes("egypt_sekhmet_blade") && turnKillsBefore === 0) {
      current = {
        ...current,
        player: {
          ...current.player,
          energyCurrent: current.player.energyCurrent + 1,
        },
      };
    }

    if (relicIds.includes("viking_valkyrie_feather") && rng) {
      const drawsUsed = getCounter(current, "turn_valkyrie_draws");
      const draws = Math.max(0, Math.min(2 - drawsUsed, killCount));
      if (draws > 0) {
        current = drawCards(
          current,
          draws,
          rng,
          "SYSTEM",
          "RELIC_VIKING_VALKYRIE_FEATHER"
        );
        current = incrementCounter(current, "turn_valkyrie_draws", draws);
      }
    }
  }

  return rewardReceivedClog(state, current);
}

/**
 * Apply relic effects on run state (passive, non-combat).
 */
export function applyRelicsOnRun(runState: RunState): RunState {
  // MVP: no run-level relic effects yet
  return runState;
}
