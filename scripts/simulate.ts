/**
 * Headless game simulator for balance testing.
 *
 * Usage:
 *   npx tsx scripts/simulate.ts [options]
 *
 * Positional args (all optional):
 *   [numRuns]    Number of runs (default: 200)
 *   [difficulty] Difficulty level 0-5 (default: 0)
 *   [biome]      Force biome or "null" for random (default: null)
 *   [character]  "scribe" | "bibliothecaire" | "griot" | "fou" (default: scribe)
 *   [meta]       Meta preset: "none" | "minimal" | "average" | "strong" | "max" (default: none)
 *   [seed]       RNG seed string (default: "sim")
 *
 * Flags:
 *   --log               Write CSV log to scripts/sim-results.csv
 *   --verbose           Print per-run and per-combat details
 *   --build TYPE        Draft preference: mixed | poison | armor | bleed | ink | draw | exhaust | discard | strength | rhythm | archive | upgrade | debt
 *   --full-collection   Open all eligible card and relic offers independently of the story preset
 *   --without-story ID  Remove a story and its dependents from the selected preset
 *   --save-climb PATH   Simulate unlocking D1-D5 with all four heroes and save the account at each step
 *   --save-pace PATH    One new account plays numRuns runs in a row, heroes in turn, each at the highest
 *                       difficulty it has opened; saves what every run unlocked
 *   --climb PATH        Replay the account at the selected difficulty (use meta preset "none")
 *   --json PATH         Export per-run results, draft exposures/picks and upgrade branches
 *   --no-armor-payoffs   Decline base armor payoff rewards and never play armor damage/thorns card forms
 *   --save-wins PATH    Keep the final state of each run won, one JSON per line
 *   --fight ENEMY_ID    Play only this fight, from the runs of --from, at full HP
 *   --from PATH         File written by --save-wins, for --fight
 *   --cards id1,id2     Pre-add card IDs to starting deck (build testing)
 *   --validate-checkpoints Round-trip every room through the persisted state schema
 *   --pilot RULE        step (default: weighs one card at a time) | turn (plans the whole turn, such as
 *                       Vulnerable then the big attack; drafts by what a card really does, so it
 *                       ignores --build and --no-armor-payoffs)
 *   --follow-pillars    With --pilot turn: prefers a card to build a deck around, then those that serve it
 *   --routes RULE       random (default) | careful (seeks rest when wounded, elites when healthy)
 *   --biomes RULE       game (default: same offers as the game, Library possible at D1-D5 and
 *                       on floor 2; see simulation-biomes.ts) | legacy (replays series made
 *                       before 2026-12-22, including docs/bilan-2026-12-18)
 *
 * Examples:
 *   npx tsx scripts/simulate.ts 500 2
 *   npx tsx scripts/simulate.ts 200 0 LIBRARY scribe average
 *   npx tsx scripts/simulate.ts 200 1 null scribe strong sim --build poison
 *   npx tsx scripts/simulate.ts 5 0 null scribe average sim --verbose
 *   npx tsx scripts/simulate.ts 100 0 null scribe none sim --cards poison_quill,poison_herb --build poison
 */

import fs from "fs";
import {
  createGameReducer,
  type GameAction,
} from "../src/app/game/_providers/game-reducer";
import {
  chooseCombatCard,
  chooseInkPower,
  chooseRewrite,
  estimateIncomingDamage,
  hasArmorPayoff,
} from "./simulation-combat-policy";
import { BUILD_PATHS } from "../src/game/engine/build-profile";
import {
  getPendingHandAction,
  getUsualCost,
  scoreCardForBuild,
  chooseUpgradeBranch,
  chooseUpgradeCard,
  type BuildType,
} from "./simulation-policy";
import { histoireDefinitions } from "../src/game/data/histoires";
import {
  computeUnlockedRelicIds,
  MAX_RUN_DIFFICULTY_LEVEL,
} from "../src/game/engine/difficulty";
import {
  relicDefinitions,
  getOfferableRelicIds,
} from "../src/game/data/relics";
import {
  advanceHistory,
  historySchema,
  newHistory,
  simulationProgression,
  type SimulationHistory,
} from "./simulation-progression";
import {
  chooseNextBiome,
  chooseOpeningBiome,
  parseBiomeRule,
  type BiomeRule,
} from "./simulation-biomes";
import {
  chooseCarefulRoute,
  parseRouteRule,
  type RouteRule,
} from "./simulation-routes";
import {
  measureCard,
  planNextAction,
  type TurnPlannerData,
} from "./simulation-turn-planner";
import { buildUpgradedCardDefinition } from "../src/game/engine/card-upgrades";
import { computeMetaBonuses } from "../src/game/engine/meta";
import { matchesCardCharacter } from "../src/game/engine/card-filters";
import {
  createGuaranteedRelicEvent,
  isGuaranteedRelicRoom,
  pickEvent,
  applyEventChoice,
  isEventChoiceAvailable,
} from "../src/game/engine/run-events";
import {
  createNewRun,
  advanceFloor,
  applyRunConditionToRun,
  selectRoom,
  completeCombat,
  applyHealRoom,
  applyDifficultyToRun,
  applyStartingCardRemoval,
  getCardRefusalGold,
  upgradeCardInDeck,
  getReachableRoomChoiceIndexes,
  getBossRoomIndexForMap,
} from "../src/game/engine/run";
import {
  computeUnlockedRunConditionIds,
  getRunConditionById,
} from "../src/game/engine/run-conditions";
import { computeUnlockedCardIds } from "../src/game/engine/card-unlocks";
import { getFirstRunScriptedEndResources } from "../src/game/engine/first-run-script";
import {
  beginFirstTurn,
  checkCombatEnd,
  initCombat,
} from "../src/game/engine/combat";
import { getEnergyPerTurn } from "../src/game/engine/energy-per-turn";
import { computeIncomingDamage } from "../src/game/engine/incoming-damage";
import { getPillarWish } from "./simulation-pillars";
import { getCombatUnlocks } from "../src/game/engine/combat-unlocks";
import {
  generateCombatRewards,
  addCardToRunDeck,
} from "../src/game/engine/rewards";
import {
  getFloorFormat,
  guardianHoldsRelic,
  isLastGuardian,
} from "../src/game/engine/floor-format";
import {
  addRelicToRunState,
  adjustOpeningHandForRelics,
  applyRelicsOnCombatStart,
} from "../src/game/engine/relics";
import {
  generateShopInventory,
  buyShopItem,
} from "../src/game/engine/merchant";
import { createRNG } from "../src/game/engine/rng";
import {
  allCardDefinitions,
  buildCardDefsMap,
  buildEnemyDefsMap,
  buildAllyDefsMap,
} from "../src/game/data";
import {
  getAvailableCharacters,
  getCharacterById,
} from "../src/game/data/characters";
import { DEFAULT_RUN_ANALYTICS } from "../src/game/schemas/analytics";
import { GAME_CONSTANTS } from "../src/game/constants";
import { getFinalBossChallenge } from "../src/game/engine/final-boss";
import { prepareCensorRun } from "../src/game/engine/censor-fight";
import type { RunState } from "../src/game/schemas/run-state";
import { RunStateSchema } from "../src/game/schemas/run-state";
import type { CombatState } from "../src/game/schemas/combat-state";
import type { BiomeType } from "../src/game/schemas/enums";
import type {
  CardDefinition,
  CardUpgradeBranch,
} from "../src/game/schemas/cards";
import {
  ComputedMetaBonusesSchema,
  type ComputedMetaBonuses,
} from "../src/game/schemas/meta";
import type { RNG } from "../src/game/engine/rng";

// ─── CLI parsing ──────────────────────────────────────────────────────────────

const positionals: string[] = [];
const flags = new Set<string>();
const flagValues: Record<string, string> = {};
const args = process.argv.slice(2);
for (let index = 0; index < args.length; index++) {
  const arg = args[index]!;
  if (!arg.startsWith("--")) {
    positionals.push(arg);
    continue;
  }
  const separator = arg.indexOf("=");
  if (separator >= 0) {
    flagValues[arg.slice(2, separator)] = arg.slice(separator + 1);
    continue;
  }
  if (
    [
      "--cards",
      "--build",
      "--json",
      "--without-story",
      "--save-climb",
      "--save-pace",
      "--climb",
      "--biomes",
      "--routes",
      "--pilot",
      "--save-wins",
      "--fight",
      "--from",
    ].includes(arg) &&
    args[index + 1] &&
    !args[index + 1]!.startsWith("--")
  ) {
    flagValues[arg.slice(2)] = args[++index]!;
  } else flags.add(arg);
}
function getFlagValue(name: string): string | null {
  return flagValues[name] ?? null;
}

const RAW_BIOME = positionals[2];
const RAW_META = positionals[4] ?? "none";
for (const name of [
  "--without-story",
  "--save-climb",
  "--save-pace",
  "--climb",
  "--biomes",
  "--routes",
  "--pilot",
  "--save-wins",
  "--fight",
  "--from",
]) {
  if (flags.has(name)) throw new Error(`${name} requires a value`);
}
const climbPath = getFlagValue("climb");
const saveClimbPath = getFlagValue("save-climb");
if (
  (climbPath || saveClimbPath) &&
  (RAW_META !== "none" ||
    flags.has("--full-collection") ||
    getFlagValue("without-story") ||
    getFlagValue("cards") ||
    (climbPath && saveClimbPath))
) {
  throw new Error("Climb mode supplies its own stories, cards and relics");
}
const history = climbPath
  ? historySchema.parse(
      JSON.parse(fs.readFileSync(climbPath, "utf8"))[positionals[1] ?? "0"]
    )
  : undefined;
const storyIds = history
  ? history.storyIds
  : simulationProgression(RAW_META, getFlagValue("without-story")).storyIds;
const RAW_BUILD = getFlagValue("build") ?? "mixed";
if (!["mixed", ...BUILD_PATHS].includes(RAW_BUILD))
  throw new Error(`Unknown build: ${RAW_BUILD}`);
const draftStats: Record<string, { offered: number; picked: number }> = {};
const upgradeStats = { A: 0, B: 0 };

function parsePilot(value: string | null): "step" | "turn" {
  if (value === null || value === "step") return "step";
  if (value === "turn") return "turn";
  throw new Error(`Unknown pilot: ${value}`);
}

interface SimConfig {
  numRuns: number;
  difficulty: number;
  biome: BiomeType | null;
  character: string;
  metaPreset: string;
  fullCollection: boolean;
  storyIds: string[];
  seed: string;
  buildType: BuildType;
  noArmorPayoffs: boolean;
  maxTurnsPerCombat: number;
  writeCsv: boolean;
  verbose: boolean;
  extraStartCards: string[];
  biomeRule: BiomeRule;
  routeRule: RouteRule;
  /** "step" weighs one card at a time, "turn" plans the whole turn. */
  pilot: "step" | "turn";
  /** Drafts as a player who builds the deck around a card. */
  followsPillars: boolean;
}

const config: SimConfig = {
  numRuns: parseInt(positionals[0] ?? "200", 10),
  difficulty: parseInt(positionals[1] ?? "0", 10),
  biome: RAW_BIOME && RAW_BIOME !== "null" ? (RAW_BIOME as BiomeType) : null,
  character: positionals[3] ?? "scribe",
  metaPreset: history ? "climb" : RAW_META,
  fullCollection: flags.has("--full-collection"),
  storyIds,
  seed: positionals[5] ?? "sim",
  buildType: RAW_BUILD as BuildType,
  noArmorPayoffs: flags.has("--no-armor-payoffs"),
  maxTurnsPerCombat: 60,
  writeCsv: flags.has("--log"),
  verbose: flags.has("--verbose"),
  extraStartCards: (getFlagValue("cards") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  biomeRule: parseBiomeRule(getFlagValue("biomes")),
  routeRule: parseRouteRule(getFlagValue("routes")),
  pilot: parsePilot(getFlagValue("pilot")),
  followsPillars: flags.has("--follow-pillars"),
};

// ─── Static data (loaded once) ────────────────────────────────────────────────

const cardDefs = buildCardDefsMap();
const enemyDefs = buildEnemyDefsMap();
const allyDefs = buildAllyDefsMap();

// ─── Build-type card scoring ──────────────────────────────────────────────────

// ─── Relic scoring by build ──────────────────────────────────────────────────

const RELIC_SCORES: Record<
  string,
  Partial<Record<BuildType, number>> & { base: number }
> = {
  // Universal strong relics
  vital_flask: {
    base: 90,
    mixed: 100,
    armor: 80,
    poison: 90,
    bleed: 90,
    ink: 90,
    draw: 90,
  },
  guardian_dune_amulet: { base: 85 },
  apprentice_oak_scroll: { base: 95 }, // +3 HP/tour — très puissant
  beast_bog_heart: { base: 90 }, // +1 énergie/tour

  // Block / Armor
  hound_amber_fang: { base: 50, armor: 130, bleed: 70 },
  guard_czar_medal: { base: 45, armor: 120, bleed: 65 },
  colossus_tome_plate: { base: 55, armor: 115 },
  shaman_storm_totem: { base: 50, armor: 110, bleed: 80 },
  giant_baobab_seed: { base: 40, armor: 90 },
  automaton_bronze_gear: { base: 45, armor: 85, mixed: 60 },
  slime_ink_vial: { base: 40, armor: 80 },
  warded_ribbon: { base: 35, armor: 70, bleed: 60 },
  serpent_scroll_seal: { base: 50, armor: 75, ink: 70 },
  reactive_binding: { base: 35, armor: 70 },
  nesting_doll: { base: 50, armor: 90 },
  borrowed_face: { base: 45, armor: 80 },
  stitched_cover: { base: 45, armor: 85, ink: 90 },
  embalmers_wraps: { base: 30, poison: 100 },
  zenith_disc: { base: 70, armor: 90, mixed: 80 },

  // Attack / Strength
  battle_lexicon: { base: 70, mixed: 80, poison: 85, bleed: 75 },
  idol_sun_fragment: { base: 65, ink: 80, mixed: 75 },
  wadjet_emerald_eye: { base: 70, armor: 90, mixed: 80 },
  wraith_torn_folio: { base: 55, poison: 80, mixed: 65 },

  // Poison / Debuff
  apep_shadow_scale: { base: 40, poison: 120, bleed: 70, mixed: 60 },
  wyrm_venom_signet: { base: 40, poison: 110, mixed: 55 },

  // Thorns / Bleed
  thorn_mantle: { base: 30, bleed: 110, armor: 60 },
  archon_ink_crown: { base: 30, bleed: 100, ink: 50 },
  briar_codex: { base: 25, bleed: 90 },
  lamia_veil: { base: 30, bleed: 80, mixed: 45 },

  // Ink
  ink_stamp: { base: 35, ink: 110 },
  spectral_inkwell: { base: 35, ink: 105 },
  ancient_quill: { base: 30, ink: 90 },
  inkwell_reservoir: { base: 35, ink: 95 },
  cossack_iron_spur: { base: 30, ink: 85 },
  resonant_quill: { base: 30, ink: 80 },
  ink_spindle: { base: 25, ink: 70 },
  scholars_stone: { base: 30, ink: 65, mixed: 40 },

  // Draw
  bookmark: { base: 55, draw: 120, mixed: 70 },
  blighted_compass: { base: 40, draw: 110 },
  kikimora_night_lantern: { base: 45, draw: 100, ink: 70 },
  golem_pulp_core: { base: 65, draw: 115, mixed: 80 },
  priest_obsidian_censer: { base: 60, draw: 90, ink: 75, mixed: 70 },
  viking_valkyrie_feather: { base: 50, draw: 95, mixed: 70 },

  // Poison (biome-gated but impactful when available)
  cultist_flayed_mask: { base: 45, poison: 115, mixed: 60 },
  egypt_scarab_idol: { base: 40, poison: 125, mixed: 60 },

  // Bleed (biome-gated but impactful when available)
  celtic_briar_seed: { base: 35, bleed: 120, mixed: 50 },
  celtic_morrigan_feather: { base: 40, bleed: 85, armor: 60, mixed: 55 },
  broodling_hydra_spine: { base: 55, bleed: 90, draw: 70, mixed: 65 },

  // Difficulty-unlock relics (diff 2-5)
  scroll_of_marginalia: { base: 70, draw: 140, mixed: 90 },
  bleeding_thistle: { base: 60, bleed: 145, mixed: 70 },
  venom_pouch: { base: 60, poison: 145, mixed: 70 },
  arcane_reservoir: { base: 75, ink: 155, mixed: 85 },
  plague_vial: { base: 65, poison: 155, mixed: 75 },
  endless_codex: { base: 70, draw: 155, mixed: 80 },
  crimson_covenant: { base: 65, bleed: 155, mixed: 75 },
  philosophers_tome: {
    base: 95,
    mixed: 110,
    ink: 110,
    draw: 100,
    bleed: 100,
    poison: 100,
    armor: 95,
  },
  eternal_flow: {
    base: 95,
    ink: 115,
    mixed: 115,
    bleed: 100,
    poison: 100,
    draw: 100,
    armor: 100,
  },
  venom_grimoire: { base: 55, poison: 155, mixed: 65 },
  hemorrhage_codex: { base: 55, bleed: 155, mixed: 65 },
};

function scoreAllyForBuild(allyId: string, buildType: BuildType): number {
  // scribe_apprentice: AoE 4 dmg + heal+ink — polyvalent, top pour ink
  // ward_knight:       6 dmg + focus      — meilleur DPS/HP, top pour armor/bleed
  // ink_familiar:      4 dmg + draw       — top pour draw
  const scores: Record<
    string,
    Partial<Record<BuildType, number>> & { base: number }
  > = {
    ward_knight: {
      base: 80,
      mixed: 90,
      armor: 100,
      bleed: 95,
      poison: 80,
      ink: 70,
      draw: 75,
    },
    scribe_apprentice: {
      base: 75,
      mixed: 80,
      armor: 70,
      bleed: 75,
      poison: 85,
      ink: 100,
      draw: 80,
    },
    ink_familiar: {
      base: 70,
      mixed: 75,
      armor: 65,
      bleed: 70,
      poison: 70,
      ink: 85,
      draw: 100,
    },
  };
  const entry = scores[allyId];
  if (!entry) return 50;
  return entry[buildType] ?? entry.base;
}

function scoreRelicForBuild(relicId: string, buildType: BuildType): number {
  const entry = RELIC_SCORES[relicId];
  if (!entry) return 40; // unknown relic: average score
  return entry[buildType] ?? entry.base;
}

// ─── Combat AI ────────────────────────────────────────────────────────────────

interface CounterTrace {
  guard: number;
  bonusAtPass?: number;
}

function simulateCombat(
  runState: RunState,
  enemyIds: string[],
  rng: RNG,
  isBossFight = false,
  buildType = config.buildType
): {
  combat: CombatState;
  turns: number;
  runState: RunState;
  counter?: CounterTrace;
  /** First turn: damage announced to the hero before any card, and HP lost. */
  opening: { announced: number; lost: number };
} {
  let combat = initCombat(
    runState,
    enemyIds,
    enemyDefs,
    allyDefs,
    cardDefs,
    rng
  );
  // initCombat already draws the opening hand; apply relic on-start effects
  const drawCountBeforeRelics = combat.player.drawCount;
  combat = applyRelicsOnCombatStart(combat, runState.relicIds, rng);
  combat = adjustOpeningHandForRelics(combat, drawCountBeforeRelics, rng);
  combat = beginFirstTurn(combat, rng);

  // Track potion usage separately (consumed during combat)
  let usableItems = [...(runState.usableItems ?? [])];

  const reducer = createGameReducer({ cardDefs, enemyDefs, allyDefs, rng });
  let liveRun = runState;
  if (runState.rewriting) {
    combat = { ...combat, rewritingEnabled: true };
    liveRun = {
      ...runState,
      rewriting: {
        ...runState.rewriting,
        fights: runState.rewriting.fights + 1,
      },
    };
  }
  const act = (action: GameAction) => {
    liveRun = reducer({ ...liveRun, combat, usableItems }, action);
    combat = liveRun.combat!;
    usableItems = liveRun.usableItems ?? [];
  };
  let turns = 0;
  let counter: CounterTrace | undefined;
  const opening = {
    announced: computeIncomingDamage(combat, enemyDefs).player.total,
    lost: 0,
  };
  const openingHp = combat.player.currentHp;

  while (
    combat.phase !== "COMBAT_WON" &&
    combat.phase !== "COMBAT_LOST" &&
    turns < config.maxTurnsPerCombat
  ) {
    turns++;
    if (turns === 2) opening.lost = openingHp - combat.player.currentHp;
    if (combat.turnNumber === 2 && combat.finalBossChallenge?.counterGuard) {
      counter = { guard: combat.finalBossChallenge.counterGuard };
    }
    // Use every unlocked character power once when legal. Earlier simulator
    // versions ignored powers entirely, which badly understated Griot and
    // Bibliothecaire while making cross-character comparisons misleading.
    const character = getCharacterById(runState.characterId ?? "scribe");
    const resolveOverflow = () => {
      for (;;) {
        const choice = getPendingHandAction(combat, cardDefs, buildType);
        if (!choice) break;
        act(choice);
      }
    };
    resolveOverflow();
    const unlockedSlots = new Set(
      runState.metaBonuses?.unlockedPowerSlots ?? [1]
    );
    const availablePowers = character.powers.filter((_, index) =>
      unlockedSlots.has(index + 1)
    );

    // Potion usage
    if (usableItems.length > 0) {
      const hpRatio = combat.player.currentHp / combat.player.maxHp;
      const aliveEnemies = combat.enemies.filter((e) => e.currentHp > 0);
      const netDamage = estimateIncomingDamage(combat, enemyDefs);
      const lowestHpEnemy =
        aliveEnemies.length > 0
          ? [...aliveEnemies].sort((a, b) => a.currentHp - b.currentHp)[0]!
          : null;

      const applyPotion = (defId: string, targetId: string | null) => {
        const item = usableItems.find((i) => i.definitionId === defId);
        if (!item) return;
        act({
          type: "USE_USABLE_ITEM",
          payload: { itemInstanceId: item.instanceId, targetId },
        });
      };

      // Block / guardian potions: use when about to take fatal/heavy damage
      if (hpRatio < 0.4 || netDamage >= combat.player.currentHp) {
        applyPotion("potion_block", null);
        applyPotion("potion_guardian", null);
      }

      // Offensive potions in boss fights
      if (isBossFight && lowestHpEnemy) {
        applyPotion("potion_damage", lowestHpEnemy.instanceId);
        applyPotion("potion_poison", lowestHpEnemy.instanceId);
        applyPotion("potion_bleed", lowestHpEnemy.instanceId);
        applyPotion("potion_weakness", lowestHpEnemy.instanceId);
        applyPotion("potion_vulnerable", lowestHpEnemy.instanceId);
      }

      // Buff potions in boss fights
      if (isBossFight) {
        applyPotion("potion_strength", null);
        applyPotion("potion_focus", null);
        applyPotion("potion_ink", null);
        applyPotion("potion_energy", null);
      }

      // Draw potion: use when hand is near empty
      if (combat.hand.length <= 1) {
        applyPotion("potion_draw", null);
      }

      combat = checkCombatEnd(combat);
    }

    // Play all cards we can
    combat = checkCombatEnd(combat);
    let cardsThisTurn = 0;
    while (
      combat.phase !== "COMBAT_WON" &&
      combat.phase !== "COMBAT_LOST" &&
      cardsThisTurn < 30
    ) {
      resolveOverflow();
      if (config.pilot === "turn") {
        const planned = planNextAction(combat, {
          cards: cardDefs,
          enemies: enemyDefs,
          allies: allyDefs,
          powers: availablePowers,
          relicIds: runState.relicIds,
        });
        if (!planned) break;
        const { kind, ...payload } = planned;
        act({
          type:
            kind === "card"
              ? "PLAY_CARD"
              : kind === "power"
                ? "USE_INK_POWER"
                : "REWRITE_INTENT",
          payload,
        } as GameAction);
        combat = checkCombatEnd(combat);
        cardsThisTurn++;
        continue;
      }
      const pick = chooseCombatCard(
        combat,
        cardDefs,
        enemyDefs,
        config.noArmorPayoffs
      );
      const powerPick = chooseInkPower(
        combat,
        cardDefs,
        enemyDefs,
        availablePowers
      );
      if (powerPick && (!pick || powerPick.score > pick.score)) {
        act({
          type: "USE_INK_POWER",
          payload: { power: powerPick.power, targetId: powerPick.targetId },
        });
        cardsThisTurn++;
        continue;
      }
      // The verb goes before the cards it helps. The other words wait until
      // the cards have said what they can block.
      const rewritePick =
        cardsThisTurn === 0 || !pick
          ? chooseRewrite(combat, enemyDefs, Boolean(pick))
          : null;
      if (rewritePick) {
        const { score: _score, ...payload } = rewritePick;
        act({ type: "REWRITE_INTENT", payload });
        cardsThisTurn++;
        continue;
      }
      if (!pick) break;
      act({
        type: "PLAY_CARD",
        payload: {
          instanceId: pick.instanceId,
          targetId: pick.targetId,
          useInked: pick.useInked,
        },
      });

      combat = checkCombatEnd(combat);
      cardsThisTurn++;
    }

    if (combat.phase === "COMBAT_WON" || combat.phase === "COMBAT_LOST") break;

    resolveOverflow();
    if (combat.turnNumber === 2 && counter) {
      counter.bonusAtPass = getFinalBossChallenge(combat)?.counterDamage;
    }
    act({ type: "END_TURN" });
  }

  // Treat timeout as defeat (stalemate = can't kill enemy)
  if (combat.phase !== "COMBAT_WON" && combat.phase !== "COMBAT_LOST") {
    combat = { ...combat, phase: "COMBAT_LOST" };
  }

  return {
    combat,
    turns,
    opening,
    counter,
    runState: { ...liveRun, combat, usableItems },
  };
}

// ─── Draft of the pilot that plans its turns ─────────────────────────────────

let draftSample: { combat: CombatState; data: TurnPlannerData } | undefined;

/** Two ordinary enemies in front of the hero: enough to read a card. */
function getDraftSample(run: RunState) {
  draftSample ??= {
    combat: initCombat(
      { ...run, floor: 1, currentRoom: 0, relicIds: [] },
      ["ink_slime", "ink_slime"],
      enemyDefs,
      allyDefs,
      cardDefs,
      createRNG("draft")
    ),
    data: {
      cards: cardDefs,
      enemies: enemyDefs,
      allies: allyDefs,
      powers: [],
      relicIds: [],
    },
  };
  return draftSample;
}

function scoreCardForPilot(
  run: RunState,
  card: CardDefinition | undefined,
  branch?: CardUpgradeBranch
): number {
  // A card that no turn can pay for is worth nothing in this deck.
  if (card && getUsualCost(card) > getEnergyPerTurn(run)) return 0;
  if (config.pilot === "step" || !card)
    return scoreCardForBuild(card, config.buildType);
  const { combat, data } = getDraftSample(run);
  return measureCard(
    branch ? buildUpgradedCardDefinition(card, branch) : card,
    combat,
    data,
    branch
  );
}

/** The upgrade that adds the most, all cards and both branches compared. */
function chooseMeasuredUpgrade(run: RunState) {
  return run.deck
    .filter((card) => !card.upgraded && cardDefs.has(card.definitionId))
    .flatMap((card) => {
      const def = cardDefs.get(card.definitionId)!;
      const before = scoreCardForPilot(run, def);
      return (["A", "B"] as const).map((branch) => ({
        card,
        branch,
        gain: scoreCardForPilot(run, def, branch) - before,
      }));
    })
    .sort((a, b) => b.gain - a.gain)[0];
}

// ─── Run simulation ───────────────────────────────────────────────────────────

/**
 * Isolates one family of unlocks, all else being equal: POWERS=1,2,3 opens
 * those ink powers, WITHOUT=bonuses|powers|allies takes a family away, and
 * WITHOUT=extraDraw (or any other field) a single bonus.
 */
function applyUnlockTrial(bonuses: ComputedMetaBonuses): ComputedMetaBonuses {
  const { POWERS, WITHOUT } = process.env;
  const { unlockedPowerSlots, allySlots, allyHp, allyHpPercent } = bonuses;
  const powers = POWERS
    ? POWERS.split(",").map(Number)
    : WITHOUT === "powers"
      ? [1]
      : unlockedPowerSlots;
  const allies =
    WITHOUT === "allies"
      ? { allySlots: 0, allyHp: 0, allyHpPercent: 0 }
      : { allySlots, allyHp, allyHpPercent };
  return ComputedMetaBonusesSchema.parse({
    ...(WITHOUT === "bonuses" ? {} : bonuses),
    ...allies,
    unlockedPowerSlots: powers,
    // Left undefined, a field takes its default: no bonus.
    ...(WITHOUT && WITHOUT in bonuses ? { [WITHOUT]: undefined } : {}),
  });
}

interface SimRunResult {
  eventMaxHpGained: number;
  startingCards?: number;
  startingRelics?: number;
  validatedCheckpoints?: number;
  won: boolean;
  floorsCompleted: number;
  finalHp: number;
  finalGold: number;
  totalTurns: number;
  damageTaken: number;
  combats: number;
  bossesDefeated: number;
  /** Meta resources paid by each fight won, before the end-of-run multiplier. */
  rewrites?: RunState["rewriting"];
  resourceFights: {
    floor: number;
    kind: "normal" | "elite" | "boss";
    biome: BiomeType;
    amount: number;
  }[];
  /** Each fight: floor, room, kind, enemies, turns and HP lost. */
  fights: {
    f: number;
    r: number;
    k: "boss" | "elite" | "ordinary";
    pre: boolean;
    ids: string[];
    t: number;
    /** First turn: damage announced to the hero, HP lost. */
    a1: number;
    l1: number;
    lost: number;
    dead: boolean;
    max: number;
  }[];
  /** Rare cards of each reward: the fight that paid it, those shown and the one taken. */
  rares: {
    f: number;
    k: "boss" | "guardian" | "elite" | "ordinary";
    shown: string[];
    taken?: string;
  }[];
  raresAtEnd: number;
  cardsAdded: number;
  relicsGained: number;
  deckSizeAtEnd: number;
  defeatedAtFloor: number | null;
  defeatedAtRoom: number | null;
  error: string | null;
  lastCombat?: {
    kind: "boss" | "elite" | "ordinary";
    turns: number;
    counter?: CounterTrace;
    enemies: number;
    startHp: number;
    maxHp: number;
    endHp: number;
  };
  finalDeck?: Array<{ id: string; upgraded: boolean; branch: string | null }>;
  finalRelics?: string[];
  /** Biome of each floor actually played, and the choices offered before it. */
  biomes?: BiomeType[];
  biomeOffers?: BiomeType[][];
  defeatedBy?: string[];
}

function simulateRun(
  runIndex: number,
  config: SimConfig,
  account?: SimulationHistory,
  onComplete?: (run: RunState) => void
): SimRunResult {
  const result: SimRunResult = {
    eventMaxHpGained: 0,
    won: false,
    floorsCompleted: 0,
    finalHp: 0,
    finalGold: 0,
    totalTurns: 0,
    damageTaken: 0,
    combats: 0,
    bossesDefeated: 0,
    resourceFights: [],
    fights: [],
    rares: [],
    raresAtEnd: 0,
    cardsAdded: 0,
    relicsGained: 0,
    deckSizeAtEnd: 0,
    defeatedAtFloor: null,
    defeatedAtRoom: null,
    error: null,
  };

  try {
    const seed = `${config.seed}-${runIndex}`;
    const rng = createRNG(seed);

    // Build starter deck from character definition (proper duplicates)
    const character = getCharacterById(config.character);
    const starterCards = character.starterDeckIds
      .map((id) => cardDefs.get(id))
      .filter((c): c is NonNullable<typeof c> => c != null);

    const metaBonuses = applyUnlockTrial(
      ComputedMetaBonusesSchema.parse(computeMetaBonuses(config.storyIds))
    );
    // WITHOUT=collection keeps the cards and relics of a new account.
    const collection =
      process.env.WITHOUT === "collection" ? newHistory() : account;
    const allRelicIds = relicDefinitions.map((relic) => relic.id);
    const progress = collection ?? {
      totalRuns:
        config.metaPreset === "none"
          ? (character.unlockCondition?.totalRuns ?? 0)
          : 30,
      wonRuns: 0,
    };
    const unlockedRelics = config.fullCollection
      ? allRelicIds
      : computeUnlockedRelicIds(allRelicIds, {
          ...progress,
          unlockedDifficultyMax: config.difficulty,
        });

    // Create and configure run
    let run = createNewRun(
      seed,
      seed,
      starterCards,
      rng,
      metaBonuses,
      config.storyIds,
      collection?.cardUnlockProgress,
      allCardDefinitions,
      [], // no run conditions
      [config.difficulty], // unlocked difficulties
      config.difficulty, // max difficulty
      null, // biome choices handled by advanceFloor
      {},
      {},
      unlockedRelics,
      collection?.enemyKillCounts,
      [character.id],
      {},
      null,
      account?.winsByDifficulty
    );

    // REWRITE=0 replays the rules from before 2026-12-24.
    if (process.env.REWRITE === "0")
      run = {
        ...run,
        rewriting: undefined,
        unlockedRelicIds: getOfferableRelicIds(run.unlockedRelicIds, false),
      };
    // RELIC=id,id measures relics owned from the first fight.
    if (process.env.RELIC)
      run = {
        ...run,
        relicIds: [...run.relicIds, ...process.env.RELIC.split(",")],
      };

    // Inject extra cards for build testing
    for (const cardId of config.extraStartCards) {
      run = addCardToRunDeck(run, cardId);
    }

    run = applyDifficultyToRun(run, config.difficulty);
    // CONDITION=boss_rush plays one starting condition, offered or not.
    const conditionId = process.env.CONDITION;
    if (conditionId) {
      run = applyRunConditionToRun(
        { ...run, pendingRunConditionChoices: [conditionId] },
        conditionId,
        rng,
        allCardDefinitions
      );
      if (run.selectedRunConditionId !== conditionId)
        throw new Error(`Unknown or refused condition: ${conditionId}`);
    }
    run = { ...run, pendingRunConditionChoices: [] };
    if (run.metaBonuses?.startingCardRemoval) {
      const plainest = run.deck.find((card) => card.definitionId === "strike");
      run = applyStartingCardRemoval(run, plainest?.instanceId ?? null);
    }

    // Start floor 1
    const opening = chooseOpeningBiome(config.biomeRule, {
      seed,
      difficulty: config.difficulty,
      forcedBiome: config.biome,
      rng,
    });
    if (opening.biome)
      run = advanceFloor(run, opening.biome, rng, allCardDefinitions);
    result.biomes = [run.currentBiome];
    result.biomeOffers = [opening.offered];
    if (
      run.characterId !== config.character ||
      run.selectedDifficultyLevel !== config.difficulty
    ) {
      throw new Error("Unexpected character or difficulty");
    }
    result.startingCards = allCardDefinitions.filter(
      (card) =>
        !card.isStarterCard &&
        card.isCollectible !== false &&
        matchesCardCharacter(card, character.id) &&
        (config.fullCollection || run.unlockedCardIds.includes(card.id))
    ).length;
    result.startingRelics = run.unlockedRelicIds.length;

    let safetyLimit = 600;
    // The two last card rewards, which the next one never repeats.
    let recentRewardCards: string[][] = [];
    const offeredCardIds = new Set<string>();

    while (run.status === "IN_PROGRESS" && safetyLimit-- > 0) {
      if (process.argv.includes("--validate-checkpoints")) {
        run = RunStateSchema.parse(JSON.parse(JSON.stringify(run)));
        if (
          run.gold < 0 ||
          run.playerCurrentHp > run.playerMaxHp ||
          new Set(run.deck.map((card) => card.instanceId)).size !==
            run.deck.length
        ) {
          throw new Error(
            `Invalid checkpoint at ${run.floor}/${run.currentRoom}`
          );
        }
        result.validatedCheckpoints = (result.validatedCheckpoints ?? 0) + 1;
      }
      const reachable = getReachableRoomChoiceIndexes(run.map, run.currentRoom);

      if (reachable.length === 0) {
        result.floorsCompleted = run.floor;
        if (run.floor < GAME_CONSTANTS.MAX_FLOORS) {
          const next = chooseNextBiome(config.biomeRule, {
            run,
            forcedBiome: config.biome,
            rng,
          });
          run = advanceFloor(run, next.biome!, rng, allCardDefinitions);
          result.biomes!.push(run.currentBiome);
          result.biomeOffers!.push(next.offered);
        } else {
          break;
        }
        continue;
      }

      // Always draw, so both rules start from the same random stream.
      const randomIndex = rng.pick(reachable);
      const choiceIndex =
        config.routeRule === "careful"
          ? chooseCarefulRoute(
              run.map,
              run.currentRoom,
              reachable,
              run.playerCurrentHp / run.playerMaxHp
            )
          : randomIndex;
      const room = run.map[run.currentRoom]?.[choiceIndex];
      if (!room) break;

      const bossRoomIdx = getBossRoomIndexForMap(run.map);
      const isBoss = run.currentRoom === bossRoomIdx;

      run = selectRoom(run, choiceIndex);

      if (
        room.type === "PRE_BOSS" &&
        run.playerCurrentHp < run.playerMaxHp * 0.75
      ) {
        run = applyHealRoom(run);
        continue;
      }
      if (room.type === "COMBAT" || room.type === "PRE_BOSS") {
        const enemyIds = room.enemyIds ?? [];
        const startHp = run.playerCurrentHp;
        const {
          combat,
          turns,
          counter,
          opening,
          runState: runAfterCombat,
        } = simulateCombat(run, enemyIds, rng, isBoss, config.buildType);
        result.rewrites = runAfterCombat.rewriting;
        // Propagate potion consumption back to run state
        run = runAfterCombat;

        result.lastCombat = {
          kind: isBoss ? "boss" : room.isElite ? "elite" : "ordinary",
          turns,
          counter,
          enemies: enemyIds.length,
          startHp,
          maxHp: run.playerMaxHp,
          endHp: Math.max(0, combat.player.currentHp),
        };
        result.fights.push({
          f: run.floor,
          r: run.currentRoom,
          k: result.lastCombat.kind,
          pre: room.type === "PRE_BOSS",
          ids: enemyIds,
          t: turns,
          a1: opening.announced,
          l1: turns === 1 ? startHp - result.lastCombat.endHp : opening.lost,
          lost: startHp - result.lastCombat.endHp,
          dead: result.lastCombat.endHp <= 0,
          max: run.playerMaxHp,
        });
        result.totalTurns += turns;
        result.combats++;
        result.damageTaken += Math.max(0, startHp - result.lastCombat.endHp);

        // Defeat: stop the run immediately
        if (combat.phase === "COMBAT_LOST") {
          result.defeatedBy = enemyIds;
          result.defeatedAtFloor = run.floor;
          result.defeatedAtRoom = run.currentRoom;
          if (config.verbose) {
            const label = isBoss
              ? "BOSS"
              : room.isElite
                ? "ELITE"
                : room.type === "PRE_BOSS"
                  ? "PRE"
                  : "NORM";
            console.log(
              `  * fl${run.floor} d${run.currentRoom} ${label} [${(room.enemyIds ?? []).join("+")}]` +
                ` HP:${startHp}→MORT turns:${turns} [DÉFAITE]`
            );
          }
          run = {
            ...run,
            status: "DEFEAT",
            playerCurrentHp: Math.max(0, combat.player.currentHp),
          };
          break;
        }

        // Generate rewards
        const unlocks = getCombatUnlocks(run, combat, allCardDefinitions);
        const rewards = generateCombatRewards(
          run.floor,
          run.currentRoom,
          isBoss,
          room.isElite ?? false,
          enemyIds.length,
          allCardDefinitions,
          rng,
          run.currentBiome,
          run.relicIds,
          config.fullCollection ? undefined : unlocks.unlockedCardIds,
          run.allyIds,
          run.metaBonuses?.allySlots ?? 0,
          run.unlockedDifficultyLevelSnapshot ?? 0,
          isBoss ? enemyIds.find((id) => enemyDefs.get(id)?.isBoss) : undefined,
          run.metaBonuses?.extraCardRewardChoices ?? 0,
          run.metaBonuses?.lootLuck ?? 0,
          run.selectedDifficultyLevel ?? 0,
          unlocks.unlockedRelicIds,
          getRunConditionById(run.selectedRunConditionId)?.effects
            .combatRewardMultiplier ?? 1,
          false,
          run.characterId,
          run.deck,
          run.playerCurrentHp,
          run.playerMaxHp,
          0,
          recentRewardCards.flat(),
          {
            holdsRelic: guardianHoldsRelic(run),
            isLastGuardian: isLastGuardian(run),
            floorFormat: getFloorFormat(run.map),
            usableItems: run.usableItems ?? [],
            metaBonuses: run.metaBonuses ?? {},
            offeredCardIds: [...offeredCardIds],
          }
        );
        for (const card of rewards.cardChoices) offeredCardIds.add(card.id);
        if (rewards.cardChoices.length > 0)
          recentRewardCards = [
            ...recentRewardCards.slice(-1),
            rewards.cardChoices.map((card) => card.id),
          ];

        const goldReward = rewards.gold;
        const biomeResources = (rewards.biomeResources ?? {}) as Parameters<
          typeof completeCombat
        >[4];
        result.resourceFights.push({
          floor: run.floor,
          kind: isBoss ? "boss" : room.isElite ? "elite" : "normal",
          biome: run.currentBiome,
          amount: Object.values(biomeResources ?? {}).reduce(
            (sum, value) => sum + (value ?? 0),
            0
          ),
        });

        for (const choice of rewards.cardChoices) {
          (draftStats[choice.id] ??= { offered: 0, picked: 0 }).offered++;
        }
        const shownRares = rewards.cardChoices.filter(
          (card) => card.rarity === "RARE"
        );
        if (shownRares.length > 0)
          result.rares.push({
            f: run.floor,
            k: isBoss
              ? "boss"
              : !room.isElite
                ? "ordinary"
                : guardianHoldsRelic(run) === undefined
                  ? "elite"
                  : "guardian",
            shown: shownRares.map((card) => card.id),
          });
        // Pick card reward — score by build type, take best
        const choosesEliteRelic =
          !isBoss && room.isElite && rewards.relicChoices.length > 0;
        const eligibleChoices = config.noArmorPayoffs
          ? rewards.cardChoices.filter((card) => !hasArmorPayoff(card))
          : rewards.cardChoices;
        let tookCard = false;
        if (eligibleChoices.length > 0 && !choosesEliteRelic) {
          const scoreChoice = (card: CardDefinition) =>
            scoreCardForPilot(run, card) +
            (config.followsPillars
              ? getPillarWish(card, run.deck, cardDefs)
              : 0);
          const best = eligibleChoices.reduce((a, b) =>
            scoreChoice(a) >= scoreChoice(b) ? a : b
          );
          // A card no better than a Strike only makes the deck heavier.
          const isWorthIt =
            config.pilot === "step" ||
            scoreChoice(best) > scoreCardForPilot(run, cardDefs.get("strike"));
          if (isWorthIt) {
            draftStats[best.id]!.picked++;
            if (best.rarity === "RARE")
              result.rares[result.rares.length - 1]!.taken = best.id;
            run = addCardToRunDeck(run, best.id);
            result.cardsAdded++;
            tookCard = true;
          }
        }

        // The cards left behind may be worth some gold.
        if (rewards.cardChoices.length > 0 && !tookCard && !choosesEliteRelic)
          run = { ...run, gold: run.gold + getCardRefusalGold(run) };

        // Boss: count + pick best relic for build type
        if (isBoss) {
          result.bossesDefeated++;
          if (rewards.relicChoices.length > 0) {
            const bestRelic = rewards.relicChoices.reduce((a, b) =>
              scoreRelicForBuild(a.id, config.buildType) >=
              scoreRelicForBuild(b.id, config.buildType)
                ? a
                : b
            );
            run = addRelicToRunState(run, bestRelic.id);
            result.relicsGained++;
          }
        }

        // Elite: pick the offered relic (always offered at diff < 5)
        if (
          (room.isElite ?? false) &&
          !isBoss &&
          rewards.relicChoices.length > 0
        ) {
          const bestRelic = rewards.relicChoices.reduce((a, b) =>
            scoreRelicForBuild(a.id, config.buildType) >=
            scoreRelicForBuild(b.id, config.buildType)
              ? a
              : b
          );
          run = addRelicToRunState(run, bestRelic.id);
          result.relicsGained++;
        }

        if (config.verbose) {
          const label = isBoss
            ? "BOSS"
            : room.isElite
              ? "ELITE"
              : room.type === "PRE_BOSS"
                ? "PRE"
                : "NORM";
          console.log(
            `    fl${run.floor} d${run.currentRoom} ${label} [${(room.enemyIds ?? []).join("+")}]` +
              ` HP:${startHp}→${combat.player.currentHp} turns:${turns}`
          );
        }

        // Advance run state post-combat
        run = completeCombat(
          run,
          combat,
          goldReward,
          rng,
          biomeResources,
          allCardDefinitions,
          run.relicIds,
          rewards.usableItemDropDefinitionId
        );
      } else if (room.type === "SPECIAL" && room.specialType === "HEAL") {
        run = applyHealRoom(run);
      } else if (room.type === "SPECIAL" && room.specialType === "UPGRADE") {
        const measured =
          config.pilot === "turn" ? chooseMeasuredUpgrade(run) : undefined;
        const candidate =
          measured?.card ??
          chooseUpgradeCard(run.deck, cardDefs, config.buildType);
        if (candidate) {
          const branch =
            measured?.branch ??
            chooseUpgradeBranch(
              cardDefs.get(candidate.definitionId)!,
              config.buildType
            );
          upgradeStats[branch]++;
          run = upgradeCardInDeck(run, candidate.instanceId, branch); // also advances currentRoom
        } else {
          run = { ...run, currentRoom: run.currentRoom + 1 };
        }
      } else if (room.type === "SPECIAL" && room.specialType === "EVENT") {
        const event = isGuaranteedRelicRoom(run)
          ? createGuaranteedRelicEvent()
          : pickEvent(rng, config.difficulty, run);
        const options = event.choices
          .map((choice, index) => ({ choice, index }))
          .filter(({ choice }) => isEventChoiceAvailable(run, choice));
        const choice =
          options.find(
            ({ choice }) =>
              !choice.requiresRelicChoice &&
              !choice.requiresPurge &&
              !choice.rewardAllCards &&
              !choice.rewardArchetypeTag
          ) ?? options.at(-1);
        if (choice) {
          const beforeMaxHp = run.playerMaxHp;
          run = applyEventChoice(run, event, choice.index);
          result.eventMaxHpGained += Math.max(0, run.playerMaxHp - beforeMaxHp);
        } else run = { ...run, currentRoom: run.currentRoom + 1 };
      } else if (room.type === "MERCHANT") {
        // Generate the actual shop inventory so we buy real items at real prices
        const shopItems = generateShopInventory(
          run.floor,
          allCardDefinitions,
          run.relicIds,
          rng,
          config.fullCollection ? undefined : run.unlockedCardIds,
          run.unlockedDifficultyLevelSnapshot ?? 0,
          run.selectedDifficultyLevel ?? 0,
          run.metaBonuses?.relicDiscount ?? 0,
          run.usableItems ?? [],
          run.usableItemCapacity ?? 3,
          run.unlockedRelicIds,
          run.allyIds ?? [],
          run.metaBonuses?.allySlots ?? 0,
          run.characterId,
          run.merchantPurgesBought ?? 0,
          run.metaBonuses ?? {},
          run.deck
        );

        const hpPct = run.playerCurrentHp / run.playerMaxHp;

        // Priority 1: buy max_hp or heal if HP is low (below 60%)
        if (hpPct < 0.6) {
          for (const item of shopItems) {
            if (
              (item.type === "max_hp" || item.type === "heal") &&
              run.gold >= item.price
            ) {
              const updated = buyShopItem(run, item);
              if (updated) {
                run = updated;
                break;
              }
            }
          }
        }

        // Priority 2: buy relics while affordable, best first
        const relicOffers = shopItems
          .filter((i) => i.type === "relic")
          .sort(
            (a, b) =>
              scoreRelicForBuild(b.relicId ?? "", config.buildType) -
              scoreRelicForBuild(a.relicId ?? "", config.buildType)
          );
        for (const offer of relicOffers) {
          const updated = buyShopItem(run, offer);
          if (updated) {
            run = updated;
            result.relicsGained++;
          }
        }

        // Priority 3: buy usable_item (potion) if we have a slot and can afford it
        for (const item of shopItems) {
          if (item.type === "usable_item" && run.gold >= item.price) {
            const updated = buyShopItem(run, item);
            if (updated) {
              run = updated;
              break;
            }
          }
        }

        // Priority 4: buy ally if we have a free slot
        const allySlots = run.metaBonuses?.allySlots ?? 0;
        if ((run.allyIds ?? []).length < allySlots) {
          const allyOffers = shopItems.filter(
            (i) => i.type === "ally" && run.gold >= i.price
          );
          if (allyOffers.length > 0) {
            const best = allyOffers.reduce((a, b) =>
              scoreAllyForBuild(a.allyId ?? "", config.buildType) >=
              scoreAllyForBuild(b.allyId ?? "", config.buildType)
                ? a
                : b
            );
            const updated = buyShopItem(run, best);
            if (updated) run = updated;
          }
        }

        // Priority 5: purge STATUS/CURSE cards from deck (max 1 purge per merchant)
        const cursedCards = run.deck.filter((c) => {
          const def = cardDefs.get(c.definitionId);
          return def && (def.type === "STATUS" || def.type === "CURSE");
        });
        // As players do, the planning pilot also thins out its Strikes.
        const badCards =
          cursedCards.length > 0 || config.pilot === "step"
            ? cursedCards
            : run.deck.filter(
                (c) => c.definitionId === "strike" && !c.upgraded
              );
        if (badCards.length > 0) {
          const purgeOffer = shopItems.find(
            (i) => i.type === "purge" && run.gold >= i.price
          );
          if (purgeOffer) {
            // Deduct gold via buyShopItem (it only deducts gold for purge, doesn't remove card)
            const afterPay = buyShopItem(run, purgeOffer);
            if (afterPay) {
              // Remove worst card: prefer STATUS > CURSE, then oldest (first found)
              const worst =
                badCards.find(
                  (c) => cardDefs.get(c.definitionId)?.type === "STATUS"
                ) ?? badCards[0]!;
              run = {
                ...afterPay,
                deck: afterPay.deck.filter(
                  (c) => c.instanceId !== worst.instanceId
                ),
              };
            }
          }
        }

        run = { ...run, currentRoom: run.currentRoom + 1 };
      } else {
        // EVENT, other SPECIAL — skip and advance room
        run = { ...run, currentRoom: run.currentRoom + 1 };
      }
    }

    if (safetyLimit <= 0) throw new Error("Run exceeded room safety limit");
    result.won = run.status === "VICTORY";
    if (result.won) result.floorsCompleted = GAME_CONSTANTS.MAX_FLOORS;
    result.finalHp = run.playerCurrentHp;
    result.finalGold = run.gold;
    onComplete?.(run);
    result.deckSizeAtEnd = run.deck.length;
    result.raresAtEnd = run.deck.filter(
      (card) => cardDefs.get(card.definitionId)?.rarity === "RARE"
    ).length;
    result.finalRelics = run.relicIds;
    result.finalDeck = run.deck.map((c) => ({
      id: c.definitionId,
      upgraded: c.upgraded,
      branch: c.upgradeBranch ?? null,
    }));
  } catch (err) {
    result.error = err instanceof Error ? err.message : String(err);
  }

  return result;
}

// ─── CSV logging ──────────────────────────────────────────────────────────────

function writeCsv(results: SimRunResult[]): void {
  const header = [
    "won",
    "floorsCompleted",
    "finalHp",
    "finalGold",
    "totalTurns",
    "damageTaken",
    "combats",
    "bossesDefeated",
    "cardsAdded",
    "relicsGained",
    "deckSizeAtEnd",
    "defeatedAtFloor",
    "defeatedAtRoom",
    "error",
  ].join(",");

  const rows = results.map((r) =>
    [
      r.won ? 1 : 0,
      r.floorsCompleted,
      r.finalHp,
      r.finalGold,
      r.totalTurns,
      r.damageTaken,
      r.combats,
      r.bossesDefeated,
      r.cardsAdded,
      r.relicsGained,
      r.deckSizeAtEnd,
      r.defeatedAtFloor ?? "",
      r.defeatedAtRoom ?? "",
      r.error ? `"${r.error.replace(/"/g, "''")}"` : "",
    ].join(",")
  );

  const path = "scripts/sim-results.csv";
  fs.writeFileSync(path, [header, ...rows].join("\n"), "utf8");
  console.log(`  📄 Log CSV écrit dans ${path} (${results.length} lignes)`);
}

// ─── Statistics helpers ───────────────────────────────────────────────────────

function avg(nums: number[]): number {
  return nums.length === 0 ? 0 : nums.reduce((a, b) => a + b, 0) / nums.length;
}

function pct(n: number, total: number): string {
  return total === 0 ? "—" : `${((n / total) * 100).toFixed(1)}%`;
}

function fmt(n: number, decimals = 1): string {
  return n.toFixed(decimals);
}

// ─── Main ─────────────────────────────────────────────────────────────────────

function main() {
  const startMs = Date.now();

  console.log("\n╔══════════════════════════════════════════════════╗");
  console.log("║          RogueNext — Headless Simulator          ║");
  console.log("╚══════════════════════════════════════════════════╝");
  console.log(
    `  Runs: ${config.numRuns}  |  Diff: ${config.difficulty}  |  Character: ${config.character}  |  Méta: ${config.metaPreset}  |  Build: ${config.buildType}`
  );
  console.log(
    `  Biome: ${config.biome ?? "aléatoire"} (règle ${config.biomeRule})  |  Seed: "${config.seed}"${config.extraStartCards.length ? `  |  Cards+: ${config.extraStartCards.join(",")}` : ""}\n`
  );

  console.log(
    `  Histoires: ${config.storyIds.length}/${histoireDefinitions.length} | Collection: ${config.fullCollection ? "complète" : history ? "progressive" : "partielle"}`
  );
  if (history) {
    // Old series stay reproducible: only warn when the game would refuse this start.
    const level = config.difficulty;
    const unlocked = getAvailableCharacters(history.totalRuns).some(
      (c) => c.id === config.character
    );
    const wonPrevious =
      level === 0 ||
      (history.characterWinsByDifficulty[config.character]?.[
        String(level - 1)
      ] ?? 0) > 0;
    if (!unlocked || !wonPrevious) {
      console.log(
        `  ⚠ Profil hors jeu : ${config.character} ${unlocked ? `n’a pas gagné D${level - 1}` : `verrouillé après ${history.totalRuns} parties`}`
      );
    }
    if (history.totalRuns === 0)
      console.log(
        "  ⚠ Compte neuf : le jeu imposerait la partie guidée (non simulée)"
      );
  }
  const results: SimRunResult[] = [];
  const errors: string[] = [];

  if (!config.verbose) process.stdout.write("  Simulation ");
  for (let i = 0; i < config.numRuns; i++) {
    if (config.verbose)
      console.log(`\n── Run ${i + 1} ─────────────────────────────────────`);
    const r = simulateRun(i, config, history, saveWin);
    results.push(r);
    if (r.error) errors.push(`run ${i}: ${r.error}`);
    if (config.verbose) {
      console.log(
        `  ${r.won ? "VICTOIRE" : "DÉFAITE"} fl${r.floorsCompleted} | HP:${r.finalHp} | deck:${r.deckSizeAtEnd} | boss:${r.bossesDefeated} | tours:${r.totalTurns}${r.error ? ` ERR:${r.error}` : ""}`
      );
    } else if ((i + 1) % Math.max(1, Math.floor(config.numRuns / 40)) === 0) {
      process.stdout.write("▪");
    }
  }
  const elapsedMs = Date.now() - startMs;
  if (!config.verbose) console.log(` done (${(elapsedMs / 1000).toFixed(1)}s)`);
  else
    console.log(
      `\n── Total: ${(elapsedMs / 1000).toFixed(1)}s ───────────────────────────────`
    );
  console.log();

  const total = results.length;
  const wins = results.filter((r) => r.won);
  const losses = results.filter((r) => !r.won);
  const valid = results.filter((r) => !r.error);

  console.log("══════════════════════════════════════════════════");
  console.log(
    `  RÉSULTATS  (${total} runs, diff: ${config.difficulty}, méta: ${config.metaPreset}, build: ${config.buildType})`
  );
  console.log("══════════════════════════════════════════════════");

  console.log("\n  ── Victoires ────────────────────────────────────");
  console.log(
    `  Taux de victoire       : ${pct(wins.length, total)}  (${wins.length}/${total})`
  );
  console.log(
    `  Moy. étages complétés  : ${fmt(avg(valid.map((r) => r.floorsCompleted)))} / ${GAME_CONSTANTS.MAX_FLOORS}`
  );
  console.log(
    `  Moy. boss tués         : ${fmt(avg(valid.map((r) => r.bossesDefeated)))}`
  );

  console.log("\n  ── Combat ───────────────────────────────────────");
  console.log(
    `  Moy. combats/run       : ${fmt(avg(valid.map((r) => r.combats)))}`
  );
  console.log(
    `  Moy. tours/run         : ${fmt(avg(valid.map((r) => r.totalTurns)))}`
  );
  console.log(
    `  Moy. dégâts subis/run  : ${fmt(avg(valid.map((r) => r.damageTaken)), 0)}`
  );
  if (wins.length > 0) {
    console.log(
      `  Moy. HP restants (win) : ${fmt(avg(wins.map((r) => r.finalHp)), 0)}`
    );
  }
  if (losses.length > 0) {
    console.log(
      `  Moy. HP restants (def) : ${fmt(avg(losses.map((r) => r.finalHp)), 0)}`
    );
  }

  console.log("\n  ── Deck / Progression ───────────────────────────");
  console.log(
    `  Moy. cartes ajoutées   : ${fmt(avg(valid.map((r) => r.cardsAdded)))}`
  );
  console.log(
    `  Moy. reliques gagnées  : ${fmt(avg(valid.map((r) => r.relicsGained)))}`
  );
  console.log(
    `  Moy. taille deck final : ${fmt(avg(valid.map((r) => r.deckSizeAtEnd)))}`
  );
  console.log(
    `  Moy. or final          : ${fmt(avg(valid.map((r) => r.finalGold)), 0)}`
  );

  if (losses.length > 0) {
    const byFloor: Record<number, number> = {};
    for (const r of losses) {
      const f = r.defeatedAtFloor ?? 0;
      byFloor[f] = (byFloor[f] ?? 0) + 1;
    }
    console.log("\n  ── Défaites par étage ───────────────────────────");
    for (const [floor, count] of Object.entries(byFloor).sort(
      ([a], [b]) => Number(a) - Number(b)
    )) {
      const bar = "█".repeat(Math.round((count / losses.length) * 20));
      console.log(
        `  Étage ${floor}  : ${String(count).padStart(4)}  ${pct(count, losses.length).padStart(6)}  ${bar}`
      );
    }
  }

  {
    const byFloor: Record<number, number> = {};
    for (const r of valid) {
      byFloor[r.floorsCompleted] = (byFloor[r.floorsCompleted] ?? 0) + 1;
    }
    console.log("\n  ── Répartition étages atteints ──────────────────");
    for (const [floor, count] of Object.entries(byFloor).sort(
      ([a], [b]) => Number(b) - Number(a)
    )) {
      const bar = "█".repeat(Math.round((count / total) * 20));
      console.log(
        `  ${floor} étage(s)  : ${String(count).padStart(4)}  ${pct(count, total).padStart(6)}  ${bar}`
      );
    }
  }

  if (errors.length > 0) {
    console.log(`\n  ⚠ ${errors.length} run(s) en erreur :`);
    errors.slice(0, 5).forEach((e) => console.log(`    - ${e}`));
    if (errors.length > 5) console.log(`    ... (+${errors.length - 5})`);
  }

  console.log("\n══════════════════════════════════════════════════\n");

  const jsonPath = getFlagValue("json");
  if (jsonPath)
    fs.writeFileSync(
      jsonPath,
      JSON.stringify(
        {
          config,
          metaBonuses: computeMetaBonuses(config.storyIds),
          history,
          runs: results,
          wins: wins.length,
          errors,
          draftStats,
          upgradeStats,
        },
        null,
        2
      )
    );
  if (errors.length > 0) process.exitCode = 1;

  if (config.writeCsv) {
    writeCsv(results);
  }
}

const saveWinsPath = getFlagValue("save-wins");

function saveWin(run: RunState) {
  if (saveWinsPath && run.status === "VICTORY")
    fs.appendFileSync(
      saveWinsPath,
      `${JSON.stringify({ ...run, combat: null })}\n`
    );
}

/** One fight, from saved runs: tuning a boss does not need whole runs. */
function replayFight(enemyId: string, path: string) {
  const outcomes: Array<Record<string, unknown>> = [];
  const lines = fs.readFileSync(path, "utf8").split("\n").filter(Boolean);
  lines.forEach((line, index) => {
    const run = prepareCensorRun(JSON.parse(line) as RunState);
    const rng = createRNG(`${config.seed}-${enemyId}-${index}`);
    const { combat, turns } = simulateCombat(run, [enemyId], rng, true);
    // The Censor may have become something else on the way.
    const boss = combat.enemies.find((e) => e.isBoss)!;
    outcomes.push({
      index,
      hero: run.characterId,
      difficulty: run.selectedDifficultyLevel ?? 0,
      won: combat.phase === "COMBAT_WON",
      turns,
      hpLeft: combat.player.currentHp,
      maxHp: combat.player.maxHp,
      bossHpLeft: Math.max(0, boss.currentHp),
      bossMaxHp: boss.maxHp,
      form: boss.definitionId,
      flags: boss.mechanicFlags,
      counters: combat.relicCounters,
    });
  });
  const out = getFlagValue("json");
  if (out) fs.writeFileSync(out, JSON.stringify(outcomes));
  const wins = outcomes.filter((o) => o.won).length;
  console.log(`${enemyId}: ${wins}/${outcomes.length} won`);
}

function saveClimb(path: string) {
  let account = newHistory();
  const stages = [account];
  const builds = {
    scribe: "ink",
    bibliothecaire: "armor",
    griot: "rhythm",
    fou: "debt",
  } as const;
  type Hero = keyof typeof builds;
  function play(character: Hero, difficulty: number) {
    const minimum = getCharacterById(character).unlockCondition?.totalRuns ?? 0;
    if (account.totalRuns < minimum)
      throw new Error(`Locked character: ${character}`);
    const result = simulateRun(
      account.totalRuns,
      {
        ...config,
        character,
        difficulty,
        storyIds: account.storyIds,
        buildType: builds[character],
      },
      account,
      (run) => {
        account = advanceHistory(account, run);
      }
    );
    if (result.error) throw new Error(result.error);
    console.log(
      `Run ${account.totalRuns} D${difficulty} ${character} ${result.won ? "WIN" : "LOSS"} → ${account.storyIds.length} stories`
    );
  }
  // Reach the Griot (3 runs) and the Fou (6) before playing them.
  for (const hero of [
    "scribe",
    "bibliothecaire",
    "scribe",
    "griot",
    "bibliothecaire",
    "griot",
  ] as const) {
    play(hero, 0);
  }
  for (let level = 0; level < MAX_RUN_DIFFICULTY_LEVEL; level++) {
    for (const hero of Object.keys(builds) as Hero[]) {
      let attempts = 0;
      while (!account.characterWinsByDifficulty[hero]?.[level]) {
        if (++attempts > 30)
          throw new Error(
            `Failed to clear D${level} with ${hero} in 30 attempts`
          );
        play(hero, level);
      }
    }
    stages.push(account);
    // Extra keys are ignored by historySchema when the profile is replayed.
    const provenance = {
      rulesVersion: DEFAULT_RUN_ANALYTICS.rulesVersion,
      seed: config.seed,
      biomeRule: config.biomeRule,
    };
    fs.writeFileSync(
      path,
      JSON.stringify(
        stages.map((stage) => ({ ...stage, provenance })),
        null,
        2
      )
    );
  }
}

const NO_CARD_PROGRESS = {
  enteredBiomes: {},
  biomeRunsCompleted: {},
  eliteKillsByBiome: {},
  bossKillsByBiome: {},
  byCharacter: {},
};

/** What an account owns, family by family. */
function listUnlocks(account: SimulationHistory): Record<string, string[]> {
  const level = Math.min(
    MAX_RUN_DIFFICULTY_LEVEL,
    Math.max(-1, ...Object.keys(account.winsByDifficulty).map(Number)) + 1
  );
  return {
    stories: account.storyIds,
    cards: computeUnlockedCardIds(
      allCardDefinitions,
      account.cardUnlockProgress ?? NO_CARD_PROGRESS,
      account.storyIds,
      account.enemyKillCounts
    ),
    relics: computeUnlockedRelicIds(
      relicDefinitions.map((relic) => relic.id),
      { ...account, unlockedDifficultyMax: level }
    ),
    heroes: getAvailableCharacters(account.totalRuns).map((hero) => hero.id),
    options: computeUnlockedRunConditionIds({
      totalRuns: account.totalRuns,
      wonRuns: account.wonRuns,
      enemyKillCounts: account.enemyKillCounts,
      resources: account.resources,
    }),
  };
}

/** The guided first run pays for the first story once its first fight is won. */
function withGuidedRunPages(state: RunState): RunState {
  if (state.floor === 1 && state.currentRoom === 0) return state;
  const { PAGES: guided = 0 } = getFirstRunScriptedEndResources();
  const { PAGES: earned = 0 } = state.earnedResources;
  return {
    ...state,
    earnedResources: {
      ...state.earnedResources,
      PAGES: Math.max(earned, guided),
    },
  };
}

function savePace(path: string) {
  let account = newHistory();
  let owned = listUnlocks(account);
  const steps: unknown[] = [{ run: 0, owned, added: {}, resources: {} }];
  const heroOrder = ["scribe", "bibliothecaire", "griot", "fou"];
  const played: Record<string, number> = {};
  for (let run = 1; run <= config.numRuns; run++) {
    // The hero played least so far, in the order they open.
    const character = [...owned.heroes!].sort(
      (a, b) =>
        (played[a] ?? 0) - (played[b] ?? 0) ||
        heroOrder.indexOf(a) - heroOrder.indexOf(b)
    )[0]!;
    played[character] = (played[character] ?? 0) + 1;
    const wins = Object.keys(
      account.characterWinsByDifficulty[character] ?? {}
    );
    const difficulty = Math.min(
      MAX_RUN_DIFFICULTY_LEVEL,
      Math.max(-1, ...wins.map(Number)) + 1
    );
    const result = simulateRun(
      account.totalRuns,
      { ...config, character, difficulty, storyIds: account.storyIds },
      account,
      (state) => {
        account = advanceHistory(
          account,
          run === 1 ? withGuidedRunPages(state) : state
        );
      }
    );
    if (result.error) throw new Error(result.error);
    const now = listUnlocks(account);
    const added = Object.fromEntries(
      Object.entries(now).map(([family, ids]) => [
        family,
        ids.filter((id) => !owned[family]!.includes(id)),
      ])
    );
    owned = now;
    steps.push({
      run,
      character,
      difficulty,
      won: result.won,
      turns: result.totalTurns,
      added,
      resources: Object.fromEntries(
        Object.entries(account.resources).filter(([key]) => key[0] !== "_")
      ),
    });
  }
  fs.writeFileSync(path, JSON.stringify(steps));
}

const fightId = getFlagValue("fight");
const savePacePath = getFlagValue("save-pace");
if (saveClimbPath) saveClimb(saveClimbPath);
else if (savePacePath) savePace(savePacePath);
else if (fightId) replayFight(fightId, getFlagValue("from")!);
else main();
