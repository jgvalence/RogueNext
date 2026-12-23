/**
 * BAL-04 — Trace de la finale (boss du dernier étage) du simulateur.
 *
 * Ce script ne remplace pas scripts/simulate.ts. Il en recopie fidèlement la
 * boucle de partie (instantané du 21/12/2026, md5 b6a79ad6e4dbdb33b0b7cd332bbd170c)
 * pour trois usages :
 *   1. Rejouer les mêmes départs et décrire chaque finale tour par tour
 *      (main, Énergie, Encre, menace visible, défi du boss, actions jouées).
 *   2. Conserver l'état exact à l'entrée de la finale (RunState + position du
 *      générateur aléatoire) pour la rejouer avec un autre ordre d'actions.
 *   3. Comparer, au même état de début de tour, « attaque immédiate » et
 *      « préparation » (Vision → Histoire Orale, récupération → Archives
 *      d'Apollon, retour d'archive → Page du Nécronomicon).
 *
 * Le générateur est enveloppé pour compter ses tirages ; la séquence produite
 * est identique à createRNG(seed). Les variantes de pilote n'utilisent que
 * l'état observé (getObservedCombat) : aucune information cachée.
 *
 * Usage :
 *   npx tsx --no-cache scripts/trace-finale.ts <runs> <diff> null <hero> <meta> <seed>
 *       [--build draw|archive|...] [--full-collection] [--climb PATH]
 *       [--no-armor-payoffs] [--first N] --json OUT.json [--snapshots]
 *   npx tsx --no-cache scripts/trace-finale.ts --replay OUT.json --run <index>
 *       [--json REPLAY.json]
 *
 * En mode série, chaque finale atteinte est aussi rejouée depuis son entrée avec
 * les pilotes « attack » et « prep » (contre-factuel, n'affecte pas la série).
 */

import fs from "fs";
import {
  createGameReducer,
  type GameAction,
} from "../src/app/game/_providers/game-reducer";
import {
  chooseCombatCard,
  chooseInkPower,
  estimateIncomingDamage,
  getObservedCombat,
  hasArmorPayoff,
} from "./simulation-combat-policy";
import { BUILD_PATHS } from "../src/game/engine/build-profile";
import {
  scoreCardForBuild,
  chooseUpgradeBranch,
  chooseUpgradeCard,
  type BuildType,
} from "./simulation-policy";
import { computeUnlockedRelicIds } from "../src/game/engine/difficulty";
import { relicDefinitions } from "../src/game/data/relics";
import {
  historySchema,
  simulationProgression,
  type SimulationHistory,
} from "./simulation-progression";
import { computeMetaBonuses } from "../src/game/engine/meta";
import {
  pickEvent,
  applyEventChoice,
  isEventChoiceAvailable,
} from "../src/game/engine/run-events";
import {
  createNewRun,
  advanceFloor,
  selectRoom,
  completeCombat,
  applyHealRoom,
  applyDifficultyToRun,
  upgradeCardInDeck,
  getReachableRoomChoiceIndexes,
  getBossRoomIndexForMap,
} from "../src/game/engine/run";
import { initCombat, checkCombatEnd } from "../src/game/engine/combat";
import {
  generateCombatRewards,
  addCardToRunDeck,
} from "../src/game/engine/rewards";
import {
  addRelicToRunState,
  adjustOpeningHandForRelics,
  applyRelicsOnCombatStart,
} from "../src/game/engine/relics";
import {
  generateShopInventory,
  buyShopItem,
} from "../src/game/engine/merchant";
import { createRNG, type RNG } from "../src/game/engine/rng";
import {
  allCardDefinitions,
  buildCardDefsMap,
  buildEnemyDefsMap,
  buildAllyDefsMap,
} from "../src/game/data";
import { getCharacterById } from "../src/game/data/characters";
import { GAME_CONSTANTS } from "../src/game/constants";
import { getFinalBossChallenge } from "../src/game/engine/final-boss";
import type { RunState } from "../src/game/schemas/run-state";
import type { CombatState } from "../src/game/schemas/combat-state";
import type { BiomeType, InkPowerType } from "../src/game/schemas/enums";
import {
  ComputedMetaBonusesSchema,
  type ComputedMetaBonuses,
} from "../src/game/schemas/meta";
import type { CardDefinition } from "../src/game/schemas/cards";
import type { CardInstance } from "../src/game/schemas/cards";
import {
  canPlayCard,
  canPlayCardInked,
  playCard,
} from "../src/game/engine/cards";
import { applyInkPower, canUseInkPower } from "../src/game/engine/ink";
import { buildUpgradedCardDefinition } from "../src/game/engine/card-upgrades";
import { getConditionalDamageBonus } from "../src/game/engine/damage";
import { computeIncomingDamage } from "../src/game/engine/incoming-damage";

// ─── Générateur compté (même séquence que createRNG) ─────────────────────────

export interface CountingRNG extends RNG {
  calls(): number;
}

export function createCountingRNG(seed: string, skip = 0): CountingRNG {
  const base = createRNG(seed);
  let calls = 0;
  const rng: CountingRNG = {
    seed,
    next() {
      calls++;
      return base.next();
    },
    nextInt(min: number, max: number) {
      return Math.floor(rng.next() * (max - min + 1)) + min;
    },
    shuffle<T>(arr: readonly T[]): T[] {
      const result = [...arr];
      for (let i = result.length - 1; i > 0; i--) {
        const j = rng.nextInt(0, i);
        [result[i], result[j]] = [result[j]!, result[i]!];
      }
      return result;
    },
    pick<T>(arr: readonly T[]): T {
      return arr[rng.nextInt(0, arr.length - 1)]!;
    },
    calls: () => calls,
  };
  for (let i = 0; i < skip; i++) rng.next();
  return rng;
}

// ─── CLI ──────────────────────────────────────────────────────────────────────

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
  if (
    ["--build", "--json", "--climb", "--replay", "--run", "--first"].includes(
      arg
    ) &&
    args[index + 1] &&
    !args[index + 1]!.startsWith("--")
  ) {
    flagValues[arg.slice(2)] = args[++index]!;
  } else flags.add(arg);
}
const getFlagValue = (name: string): string | null => flagValues[name] ?? null;

interface SimConfig {
  numRuns: number;
  first: number;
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
  climbPath: string | null;
}

function buildConfig(): { config: SimConfig; history?: SimulationHistory } {
  const climbPath = getFlagValue("climb");
  const RAW_META = positionals[4] ?? "none";
  const history = climbPath
    ? historySchema.parse(
        JSON.parse(fs.readFileSync(climbPath, "utf8"))[positionals[1] ?? "0"]
      )
    : undefined;
  const RAW_BUILD = getFlagValue("build") ?? "mixed";
  if (!["mixed", ...BUILD_PATHS].includes(RAW_BUILD))
    throw new Error(`Unknown build: ${RAW_BUILD}`);
  const RAW_BIOME = positionals[2];
  return {
    history,
    config: {
      numRuns: parseInt(positionals[0] ?? "20", 10),
      first: parseInt(getFlagValue("first") ?? "0", 10),
      difficulty: parseInt(positionals[1] ?? "0", 10),
      biome:
        RAW_BIOME && RAW_BIOME !== "null" ? (RAW_BIOME as BiomeType) : null,
      character: positionals[3] ?? "scribe",
      metaPreset: history ? "climb" : RAW_META,
      fullCollection: flags.has("--full-collection"),
      storyIds: history
        ? history.storyIds
        : simulationProgression(RAW_META, null).storyIds,
      seed: positionals[5] ?? "sim",
      buildType: RAW_BUILD as BuildType,
      noArmorPayoffs: flags.has("--no-armor-payoffs"),
      maxTurnsPerCombat: 60,
      climbPath,
    },
  };
}

const cardDefs = buildCardDefsMap();
const enemyDefs = buildEnemyDefsMap();
const allyDefs = buildAllyDefsMap();
const AVAILABLE_BIOMES = GAME_CONSTANTS.AVAILABLE_BIOMES as BiomeType[];

// ─── Scores de reliques (copie verbatim de simulate.ts) ──────────────────────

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

// ─── Lecture des cartes « payoff » et des enchaînements ──────────────────────

type Policy = "base" | "attack" | "prep" | "defi";
const POLICIES: Policy[] = ["base", "attack", "prep", "defi"];

function effectiveDef(card: CardInstance): CardDefinition | undefined {
  const def = cardDefs.get(card.definitionId);
  if (!def) return undefined;
  return card.upgraded
    ? buildUpgradedCardDefinition(def, card.upgradeBranch ?? "A")
    : def;
}

/** Bonus conditionnel actuel d'une carte (null si elle n'en a pas). */
export function payoffBonus(
  state: CombatState,
  card: CardInstance
): { now: number; max: number; trigger: string } | null {
  const def = effectiveDef(card);
  const effect = def?.effects.find((entry) => entry.damageBonus);
  if (!effect?.damageBonus) return null;
  const bonus = effect.damageBonus;
  const max =
    bonus.trigger === "PLAYER_DRAW" ? bonus.value * bonus.limit : bonus.value;
  return {
    now: getConditionalDamageBonus(state, bonus),
    max,
    trigger: bonus.trigger,
  };
}

interface Setup {
  kind: "card" | "power";
  id: string;
  instanceId: string | null;
  targetId: string | null;
}

interface Chain {
  payoff: string;
  payoffInstanceId: string;
  setup: Setup;
  gain: number;
  energyCost: number;
  inkCost: number;
  affordable: boolean;
}

function aliveTargets(state: CombatState) {
  return state.enemies
    .filter((enemy) => enemy.currentHp > 0)
    .map((enemy) => enemy.instanceId);
}

/** Enchaînements visibles (préparation puis attaque) depuis l'état observé. */
export function findChains(
  state: CombatState,
  powers: InkPowerType[]
): Chain[] {
  const observed = getObservedCombat(state, enemyDefs);
  const chains: Chain[] = [];
  const payoffs = observed.hand.filter((card) => {
    const bonus = payoffBonus(observed, card);
    return bonus && bonus.now < bonus.max;
  });
  if (payoffs.length === 0) return chains;
  const setups: Array<
    Setup & { energy: number; ink: number; after: CombatState }
  > = [];
  for (const card of observed.hand) {
    const def = cardDefs.get(card.definitionId);
    if (!def || !canPlayCard(observed, card.instanceId, cardDefs)) continue;
    const targetId =
      def.targeting === "SINGLE_ENEMY"
        ? (aliveTargets(observed)[0] ?? null)
        : null;
    const after = playCard(
      structuredClone(observed),
      card.instanceId,
      targetId,
      false,
      cardDefs,
      createRNG(`chain-${observed.turnNumber}-${card.definitionId}`)
    );
    setups.push({
      kind: "card",
      id: card.definitionId,
      instanceId: card.instanceId,
      targetId,
      energy: observed.player.energyCurrent - after.player.energyCurrent,
      ink: observed.player.inkCurrent - after.player.inkCurrent,
      after,
    });
  }
  for (const power of powers) {
    if (power !== "VISION" && power !== "INDEX") continue;
    if (!canUseInkPower(observed, power)) continue;
    const targetId =
      power === "INDEX" ? (observed.discardPile[0]?.instanceId ?? null) : null;
    if (power === "INDEX" && !targetId) continue;
    const after = applyInkPower(
      structuredClone(observed),
      power,
      targetId,
      cardDefs,
      createRNG(`chain-${observed.turnNumber}-${power}`)
    );
    setups.push({
      kind: "power",
      id: power,
      instanceId: null,
      targetId,
      energy: observed.player.energyCurrent - after.player.energyCurrent,
      ink: observed.player.inkCurrent - after.player.inkCurrent,
      after,
    });
  }
  for (const payoff of payoffs) {
    const before = payoffBonus(observed, payoff)!;
    const payDef = effectiveDef(payoff)!;
    for (const setup of setups) {
      if (setup.instanceId === payoff.instanceId) continue;
      const stillInHand = setup.after.hand.find(
        (card) => card.instanceId === payoff.instanceId
      );
      if (!stillInHand) continue;
      const afterBonus = payoffBonus(setup.after, stillInHand)!;
      if (afterBonus.now <= before.now) continue;
      chains.push({
        payoff: payoff.definitionId,
        payoffInstanceId: payoff.instanceId,
        setup: {
          kind: setup.kind,
          id: setup.id,
          instanceId: setup.instanceId,
          targetId: setup.targetId,
        },
        gain: afterBonus.now - before.now,
        energyCost: setup.energy + payDef.energyCost,
        inkCost: setup.ink,
        affordable: canPlayCard(setup.after, payoff.instanceId, cardDefs),
      });
    }
  }
  return chains;
}

// ─── Contexte de combat (même boucle que simulate.ts) ────────────────────────

interface CounterTrace {
  guard: number;
  bonusAtPass?: number;
}

interface TraceAction {
  kind: "card" | "power" | "item";
  id: string;
  inked?: boolean;
  target?: string | null;
  payoffBonus?: number;
  payoffMax?: number;
  missedChain?: string | null;
  energy: [number, number];
  ink: [number, number];
  bossHp: [number, number];
  bossBlock: [number, number];
  playerBlock: [number, number];
}

interface TurnTrace {
  turn: number;
  start: ReturnType<typeof describeState>;
  chains: Array<Omit<Chain, "payoffInstanceId" | "setup"> & { setup: string }>;
  actions: TraceAction[];
  end?: ReturnType<typeof describeState>;
  challengeAtPass?: ReturnType<typeof describeChallenge>;
  hpAfterEnemy?: number;
  bossDamageThisTurn?: number;
}

interface CombatCtx {
  runState: RunState;
  combat: CombatState;
  usableItems: RunState["usableItems"];
  liveRun: RunState;
  rng: CountingRNG;
  reducer: ReturnType<typeof createGameReducer>;
  isBossFight: boolean;
  buildType: BuildType;
  noArmorPayoffs: boolean;
  turns: number;
  counter?: CounterTrace;
  policy: Policy;
  pendingPayoff: string | null;
  trace: TurnTrace[] | null;
}

function boss(state: CombatState) {
  return state.enemies.find((enemy) => enemy.isBoss) ?? state.enemies[0];
}

function describeChallenge(state: CombatState) {
  const view = getFinalBossChallenge(state);
  if (!view) return null;
  return {
    signature: view.move,
    response: view.response,
    counterGuard: view.counterGuard,
    counterDamage: view.counterDamage,
    prevented: view.prevented,
    strengthIfFailed: view.strength,
  };
}

function describeState(state: CombatState, powers: InkPowerType[]) {
  const observed = getObservedCombat(state, enemyDefs);
  const incoming = computeIncomingDamage(observed, enemyDefs).player;
  return {
    hp: state.player.currentHp,
    maxHp: state.player.maxHp,
    block: state.player.block,
    energy: state.player.energyCurrent,
    ink: state.player.inkCurrent,
    drawPile: state.drawPile.length,
    discard: state.discardPile.length,
    archived: (state.archivedCards ?? []).length,
    drawnThisTurn: state.relicCounters?.turn_player_drawn_count ?? 0,
    hand: state.hand.map((card) => {
      const def = effectiveDef(card);
      const bonus = payoffBonus(state, card);
      return {
        id: card.definitionId + (card.upgraded ? "+" : ""),
        type: def?.type,
        cost: def?.energyCost,
        playable: canPlayCard(state, card.instanceId, cardDefs),
        ...(bonus ? { bonus: `${bonus.now}/${bonus.max}` } : {}),
      };
    }),
    powers: powers.filter((power) => canUseInkPower(state, power)),
    enemies: state.enemies
      .filter((enemy) => enemy.currentHp > 0)
      .map((enemy) => {
        const def = enemyDefs.get(enemy.definitionId);
        const seen = observed.enemies.find(
          (entry) => entry.instanceId === enemy.instanceId
        )!;
        return {
          id: enemy.definitionId,
          hp: enemy.currentHp,
          maxHp: enemy.maxHp,
          block: enemy.block,
          strength:
            enemy.buffs.find((buff) => buff.type === "STRENGTH")?.stacks ?? 0,
          vulnerable:
            enemy.buffs.find((buff) => buff.type === "VULNERABLE")?.stacks ?? 0,
          intent: def?.abilities[seen.intentIndex]?.name ?? "?",
          intentHidden:
            seen.intentIndex !== enemy.intentIndex ? true : undefined,
        };
      }),
    incoming: { total: incoming.total, hpLoss: incoming.hpLoss },
    challenge: describeChallenge(state),
  };
}

function createCtx(
  runState: RunState,
  combat: CombatState,
  rng: CountingRNG,
  isBossFight: boolean,
  buildType: BuildType,
  noArmorPayoffs: boolean,
  policy: Policy,
  trace: boolean
): CombatCtx {
  return {
    runState,
    combat,
    usableItems: [...(runState.usableItems ?? [])],
    liveRun: runState,
    rng,
    reducer: createGameReducer({ cardDefs, enemyDefs, allyDefs, rng }),
    isBossFight,
    buildType,
    noArmorPayoffs,
    turns: 0,
    policy,
    pendingPayoff: null,
    trace: trace ? [] : null,
  };
}

/** Copie indépendante pour un contre-factuel : même état, même position RNG. */
function forkCtx(ctx: CombatCtx, policy: Policy, trace = true): CombatCtx {
  const rng = createCountingRNG(ctx.rng.seed, ctx.rng.calls());
  return {
    ...ctx,
    combat: structuredClone(ctx.combat),
    usableItems: structuredClone(ctx.usableItems),
    liveRun: structuredClone(ctx.liveRun),
    rng,
    reducer: createGameReducer({ cardDefs, enemyDefs, allyDefs, rng }),
    counter: ctx.counter ? { ...ctx.counter } : undefined,
    policy,
    pendingPayoff: null,
    trace: trace ? [] : null,
  };
}

function act(ctx: CombatCtx, action: GameAction) {
  ctx.liveRun = ctx.reducer(
    { ...ctx.liveRun, combat: ctx.combat, usableItems: ctx.usableItems },
    action
  );
  ctx.combat = ctx.liveRun.combat!;
  ctx.usableItems = ctx.liveRun.usableItems ?? [];
}

function availablePowersFor(ctx: CombatCtx): InkPowerType[] {
  const character = getCharacterById(ctx.runState.characterId ?? "scribe");
  const unlockedSlots = new Set(
    ctx.runState.metaBonuses?.unlockedPowerSlots ?? [1]
  );
  return character.powers.filter((_, index) => unlockedSlots.has(index + 1));
}

function isOver(ctx: CombatCtx) {
  return (
    ctx.combat.phase === "COMBAT_WON" || ctx.combat.phase === "COMBAT_LOST"
  );
}

function resolveOverflow(ctx: CombatCtx) {
  while (
    (ctx.combat.pendingHandOverflowExhaust ?? 0) > 0 &&
    ctx.combat.hand.length > 0
  ) {
    const worst = [...ctx.combat.hand].sort(
      (a, b) =>
        scoreCardForBuild(cardDefs.get(a.definitionId)!, ctx.buildType) -
        scoreCardForBuild(cardDefs.get(b.definitionId)!, ctx.buildType)
    )[0]!;
    act(ctx, {
      type: "RESOLVE_HAND_OVERFLOW_EXHAUST",
      payload: { cardInstanceId: worst.instanceId },
    });
  }
}

function drinkPotions(ctx: CombatCtx) {
  if (ctx.usableItems.length === 0) return;
  const combat = ctx.combat;
  const hpRatio = combat.player.currentHp / combat.player.maxHp;
  const aliveEnemies = combat.enemies.filter((e) => e.currentHp > 0);
  const netDamage = estimateIncomingDamage(combat, enemyDefs);
  const lowestHpEnemy =
    aliveEnemies.length > 0
      ? [...aliveEnemies].sort((a, b) => a.currentHp - b.currentHp)[0]!
      : null;
  const applyPotion = (defId: string, targetId: string | null) => {
    const item = ctx.usableItems.find((i) => i.definitionId === defId);
    if (!item) return;
    act(ctx, {
      type: "USE_USABLE_ITEM",
      payload: { itemInstanceId: item.instanceId, targetId },
    });
    ctx.trace?.at(-1)?.actions.push({
      kind: "item",
      id: defId,
      energy: [0, 0],
      ink: [0, 0],
      bossHp: [0, 0],
      bossBlock: [0, 0],
      playerBlock: [0, 0],
    });
  };
  if (hpRatio < 0.4 || netDamage >= combat.player.currentHp) {
    applyPotion("potion_block", null);
    applyPotion("potion_guardian", null);
  }
  if (ctx.isBossFight && lowestHpEnemy) {
    applyPotion("potion_damage", lowestHpEnemy.instanceId);
    applyPotion("potion_poison", lowestHpEnemy.instanceId);
    applyPotion("potion_bleed", lowestHpEnemy.instanceId);
    applyPotion("potion_weakness", lowestHpEnemy.instanceId);
    applyPotion("potion_vulnerable", lowestHpEnemy.instanceId);
  }
  if (ctx.isBossFight) {
    applyPotion("potion_strength", null);
    applyPotion("potion_focus", null);
    applyPotion("potion_ink", null);
    applyPotion("potion_energy", null);
  }
  if (ctx.combat.hand.length <= 1) applyPotion("potion_draw", null);
  ctx.combat = checkCombatEnd(ctx.combat);
}

type Decision =
  | { type: "power"; power: InkPowerType; targetId: string | null }
  | {
      type: "card";
      instanceId: string;
      targetId: string | null;
      useInked: boolean;
    };

/** Meilleure cible d'une carte précise, d'après l'état observé uniquement. */
function bestPayoffPlay(ctx: CombatCtx, instanceId: string): Decision | null {
  const observed = getObservedCombat(ctx.combat, enemyDefs);
  const card = observed.hand.find((entry) => entry.instanceId === instanceId);
  if (!card || !canPlayCard(observed, instanceId, cardDefs)) return null;
  const def = cardDefs.get(card.definitionId)!;
  const targets =
    def.targeting === "SINGLE_ENEMY" ? aliveTargets(observed) : [null];
  let best: {
    targetId: string | null;
    useInked: boolean;
    score: number;
  } | null = null;
  for (const useInked of [false, true]) {
    if (useInked && !canPlayCardInked(observed, instanceId, cardDefs)) continue;
    for (const targetId of targets) {
      const after = playCard(
        structuredClone(observed),
        instanceId,
        targetId,
        useInked,
        cardDefs,
        createRNG(`payoff-${observed.turnNumber}`)
      );
      const removed = observed.enemies.reduce((sum, enemy) => {
        const next = after.enemies.find(
          (entry) => entry.instanceId === enemy.instanceId
        );
        return (
          sum +
          Math.max(0, enemy.currentHp - Math.max(0, next?.currentHp ?? 0)) +
          (enemy.block - (next?.block ?? 0)) * 0.5
        );
      }, 0);
      if (!best || removed > best.score)
        best = { targetId, useInked, score: removed };
    }
  }
  return best
    ? {
        type: "card",
        instanceId,
        targetId: best.targetId,
        useInked: best.useInked,
      }
    : null;
}

function baseDecision(ctx: CombatCtx, powers: InkPowerType[]): Decision | null {
  const pick = chooseCombatCard(
    ctx.combat,
    cardDefs,
    enemyDefs,
    ctx.noArmorPayoffs
  );
  const powerPick = chooseInkPower(ctx.combat, cardDefs, enemyDefs, powers);
  if (powerPick && (!pick || powerPick.score > pick.score)) {
    return {
      type: "power",
      power: powerPick.power,
      targetId: powerPick.targetId,
    };
  }
  if (!pick) return null;
  return {
    type: "card",
    instanceId: pick.instanceId,
    targetId: pick.targetId,
    useInked: pick.useInked,
  };
}

function previewDecision(state: CombatState, decision: Decision): CombatState {
  return checkCombatEnd(
    decision.type === "power"
      ? applyInkPower(
          structuredClone(state),
          decision.power,
          decision.targetId,
          cardDefs,
          createRNG(`defi-${state.turnNumber}`)
        )
      : playCard(
          structuredClone(state),
          decision.instanceId,
          decision.targetId,
          decision.useInked,
          cardDefs,
          createRNG(`defi-${state.turnNumber}`)
        )
  );
}

/**
 * Pilote « defi » : identique à base, sauf au tour 1 d'une finale avec défi.
 * Si l'action choisie ferait échouer le défi visible (dernière carte du mauvais
 * type et plus d'Énergie), il joue d'abord une carte qui le respecte, sinon il
 * passe en gardant son Énergie. Seul l'état observé est utilisé.
 */
function guardChallenge(
  ctx: CombatCtx,
  decision: Decision | null
): Decision | null {
  const state = getObservedCombat(ctx.combat, enemyDefs);
  if (state.turnNumber !== 1 || state.finalBossChallenge?.prevented != null)
    return decision;
  const view = getFinalBossChallenge(state);
  if (!view || !decision) return decision;
  const after = previewDecision(state, decision);
  if (
    after.phase === "COMBAT_WON" ||
    getFinalBossChallenge(after)?.prevented !== false
  )
    return decision;
  if (!view.prevented) return decision;
  let best: { decision: Decision; score: number } | null = null;
  for (const card of state.hand) {
    if (!canPlayCard(state, card.instanceId, cardDefs)) continue;
    const def = cardDefs.get(card.definitionId)!;
    const targets =
      def.targeting === "SINGLE_ENEMY"
        ? aliveTargets(state)
        : def.targeting === "SINGLE_ALLY"
          ? state.allies.filter((a) => a.currentHp > 0).map((a) => a.instanceId)
          : [null];
    for (const useInked of [false, true]) {
      if (useInked && !canPlayCardInked(state, card.instanceId, cardDefs))
        continue;
      for (const targetId of targets) {
        const option: Decision = {
          type: "card",
          instanceId: card.instanceId,
          targetId,
          useInked,
        };
        const next = previewDecision(state, option);
        if (
          next.phase === "COMBAT_LOST" ||
          getFinalBossChallenge(next)?.prevented === false
        )
          continue;
        const score =
          state.enemies.reduce((sum, enemy) => {
            const e = next.enemies.find(
              (entry) => entry.instanceId === enemy.instanceId
            );
            return (
              sum +
              Math.max(0, enemy.currentHp - Math.max(0, e?.currentHp ?? 0))
            );
          }, 0) +
          (next.player.block - state.player.block);
        if (score > 0 && (!best || score > best.score))
          best = { decision: option, score };
      }
    }
  }
  return best?.decision ?? null;
}

function decide(ctx: CombatCtx, powers: InkPowerType[]): Decision | null {
  if (ctx.policy === "defi")
    return guardChallenge(ctx, baseDecision(ctx, powers));
  if (ctx.policy === "prep") {
    if (ctx.pendingPayoff) {
      const play = bestPayoffPlay(ctx, ctx.pendingPayoff);
      ctx.pendingPayoff = null;
      if (play) return play;
    }
    const chain = findChains(ctx.combat, powers)
      .filter((entry) => entry.affordable)
      .sort((a, b) => b.gain - a.gain || a.energyCost - b.energyCost)[0];
    if (chain) {
      ctx.pendingPayoff = chain.payoffInstanceId;
      return chain.setup.kind === "power"
        ? {
            type: "power",
            power: chain.setup.id as InkPowerType,
            targetId: chain.setup.targetId,
          }
        : {
            type: "card",
            instanceId: chain.setup.instanceId!,
            targetId: chain.setup.targetId,
            useInked: false,
          };
    }
  }
  if (ctx.policy === "attack") {
    const payoff = ctx.combat.hand.find(
      (card) =>
        payoffBonus(ctx.combat, card) &&
        canPlayCard(ctx.combat, card.instanceId, cardDefs)
    );
    if (payoff) {
      const play = bestPayoffPlay(ctx, payoff.instanceId);
      if (play) return play;
    }
  }
  return baseDecision(ctx, powers);
}

function snapshotNumbers(ctx: CombatCtx) {
  const b = boss(ctx.combat);
  return {
    energy: ctx.combat.player.energyCurrent,
    ink: ctx.combat.player.inkCurrent,
    bossHp: Math.max(0, b?.currentHp ?? 0),
    bossBlock: b?.block ?? 0,
    playerBlock: ctx.combat.player.block,
  };
}

/** Joue la phase de cartes d'un tour (identique à simulate.ts pour « base »). */
function playPlayerTurn(ctx: CombatCtx) {
  const powers = availablePowersFor(ctx);
  ctx.turns++;
  if (
    ctx.combat.turnNumber === 2 &&
    ctx.combat.finalBossChallenge?.counterGuard
  ) {
    ctx.counter = { guard: ctx.combat.finalBossChallenge.counterGuard };
  }
  let turnTrace: TurnTrace | undefined;
  if (ctx.trace) {
    turnTrace = {
      turn: ctx.combat.turnNumber,
      start: describeState(ctx.combat, powers),
      chains: findChains(ctx.combat, powers).map(
        ({ payoffInstanceId: _unused, setup, ...rest }) => ({
          ...rest,
          setup: `${setup.kind}:${setup.id}`,
        })
      ),
      actions: [],
    };
    ctx.trace.push(turnTrace);
  }
  const bossHpAtStart = snapshotNumbers(ctx).bossHp;
  resolveOverflow(ctx);
  drinkPotions(ctx);
  ctx.combat = checkCombatEnd(ctx.combat);
  let cardsThisTurn = 0;
  while (!isOver(ctx) && cardsThisTurn < 30) {
    resolveOverflow(ctx);
    const decision = decide(ctx, powers);
    if (!decision) break;
    const before = snapshotNumbers(ctx);
    let entry: TraceAction | undefined;
    if (turnTrace) {
      if (decision.type === "card") {
        const card = ctx.combat.hand.find(
          (c) => c.instanceId === decision.instanceId
        )!;
        const bonus = payoffBonus(ctx.combat, card);
        let missedChain: string | null | undefined;
        if (bonus && bonus.now < bonus.max) {
          const chain = findChains(ctx.combat, powers).find(
            (c) => c.payoffInstanceId === card.instanceId && c.affordable
          );
          missedChain = chain
            ? `${chain.setup.kind}:${chain.setup.id} (+${chain.gain})`
            : null;
        }
        entry = {
          kind: "card",
          id: card.definitionId + (card.upgraded ? "+" : ""),
          inked: decision.useInked || undefined,
          target: decision.targetId
            ? ctx.combat.enemies.find((e) => e.instanceId === decision.targetId)
                ?.definitionId
            : null,
          ...(bonus
            ? { payoffBonus: bonus.now, payoffMax: bonus.max, missedChain }
            : {}),
          energy: [before.energy, 0],
          ink: [before.ink, 0],
          bossHp: [before.bossHp, 0],
          bossBlock: [before.bossBlock, 0],
          playerBlock: [before.playerBlock, 0],
        };
      } else {
        entry = {
          kind: "power",
          id: decision.power,
          energy: [before.energy, 0],
          ink: [before.ink, 0],
          bossHp: [before.bossHp, 0],
          bossBlock: [before.bossBlock, 0],
          playerBlock: [before.playerBlock, 0],
        };
      }
    }
    if (decision.type === "power") {
      act(ctx, {
        type: "USE_INK_POWER",
        payload: { power: decision.power, targetId: decision.targetId },
      });
    } else {
      act(ctx, {
        type: "PLAY_CARD",
        payload: {
          instanceId: decision.instanceId,
          targetId: decision.targetId,
          useInked: decision.useInked,
        },
      });
      ctx.combat = checkCombatEnd(ctx.combat);
    }
    if (entry && turnTrace) {
      const after = snapshotNumbers(ctx);
      entry.energy[1] = after.energy;
      entry.ink[1] = after.ink;
      entry.bossHp[1] = after.bossHp;
      entry.bossBlock[1] = after.bossBlock;
      entry.playerBlock[1] = after.playerBlock;
      turnTrace.actions.push(entry);
    }
    cardsThisTurn++;
  }
  if (turnTrace) {
    turnTrace.bossDamageThisTurn = bossHpAtStart - snapshotNumbers(ctx).bossHp;
    turnTrace.end = describeState(ctx.combat, powers);
  }
}

function endPlayerTurn(ctx: CombatCtx) {
  resolveOverflow(ctx);
  if (ctx.combat.turnNumber === 2 && ctx.counter) {
    ctx.counter.bonusAtPass = getFinalBossChallenge(ctx.combat)?.counterDamage;
  }
  const turnTrace = ctx.trace?.at(-1);
  if (turnTrace) turnTrace.challengeAtPass = describeChallenge(ctx.combat);
  act(ctx, { type: "END_TURN" });
  if (turnTrace)
    turnTrace.hpAfterEnemy = Math.max(0, ctx.combat.player.currentHp);
}

function finishCombat(ctx: CombatCtx, maxTurns: number) {
  while (!isOver(ctx) && ctx.turns < maxTurns) {
    playPlayerTurn(ctx);
    if (isOver(ctx)) break;
    endPlayerTurn(ctx);
  }
  if (!isOver(ctx)) ctx.combat = { ...ctx.combat, phase: "COMBAT_LOST" };
  return ctx;
}

function startCombat(
  runState: RunState,
  enemyIds: string[],
  rng: CountingRNG,
  isBossFight: boolean,
  config: SimConfig,
  policy: Policy,
  trace: boolean
): CombatCtx {
  let combat = initCombat(
    runState,
    enemyIds,
    enemyDefs,
    allyDefs,
    cardDefs,
    rng
  );
  const drawCountBeforeRelics = combat.player.drawCount;
  combat = applyRelicsOnCombatStart(combat, runState.relicIds, rng);
  combat = adjustOpeningHandForRelics(combat, drawCountBeforeRelics, rng);
  return createCtx(
    runState,
    combat,
    rng,
    isBossFight,
    config.buildType,
    config.noArmorPayoffs,
    policy,
    trace
  );
}

function summarizeOutcome(ctx: CombatCtx) {
  const b = boss(ctx.combat);
  return {
    won: ctx.combat.phase === "COMBAT_WON",
    turns: ctx.turns,
    endHp: Math.max(0, ctx.combat.player.currentHp),
    bossHpLeft: Math.max(0, b?.currentHp ?? 0),
    bossMaxHp: b?.maxHp ?? 0,
    counter: ctx.counter,
  };
}

// ─── Comparaison d'un tour au même état ──────────────────────────────────────

function compareTurn(ctx: CombatCtx) {
  const results: Record<string, unknown> = {};
  for (const policy of POLICIES) {
    const fork = forkCtx(ctx, policy);
    playPlayerTurn(fork);
    const turn = fork.trace![0]!;
    const won = fork.combat.phase === "COMBAT_WON";
    const atPass = describeState(fork.combat, availablePowersFor(fork));
    if (!isOver(fork)) endPlayerTurn(fork);
    results[policy] = {
      sequence: turn.actions.map(
        (a) =>
          `${a.kind === "power" ? "⚡" : ""}${a.id}${a.payoffBonus != null ? `[${a.payoffBonus}/${a.payoffMax}]` : ""}`
      ),
      bossHpLost: turn.bossDamageThisTurn,
      bossBlockAtPass:
        atPass.enemies.find((e) => enemyDefs.get(e.id)?.isBoss)?.block ?? null,
      playerBlockAtPass: atPass.block,
      cardsLeft: atPass.hand.length,
      energyLeft: atPass.energy,
      inkLeft: atPass.ink,
      challengeAtPass: turn.challengeAtPass ?? atPass.challenge,
      hpAfterEnemy: won ? atPass.hp : Math.max(0, fork.combat.player.currentHp),
      survives: won || fork.combat.player.currentHp > 0,
      wonThisTurn: won,
      nextTurnIncoming: won
        ? null
        : describeState(fork.combat, availablePowersFor(fork)).incoming,
    };
  }
  return results;
}

// ─── Partie complète (copie de simulateRun de simulate.ts) ──────────────────

const PAYOFF_IDS = new Set(
  allCardDefinitions
    .filter((card) => card.effects.some((effect) => effect.damageBonus))
    .map((card) => card.id)
);

interface FinalRecord {
  bossId: string;
  enemyIds: string[];
  entryHp: number;
  maxHp: number;
  deck: string[];
  relics: string[];
  usableItems: string[];
  allies: string[];
  rngCalls: number;
  outcome: ReturnType<typeof summarizeOutcome>;
  trace: TurnTrace[];
  turnCompare?: Array<{ turn: number; variants: Record<string, unknown> }>;
  replays?: Record<string, ReturnType<typeof summarizeOutcome>>;
  runSnapshot?: RunState;
}

interface TraceRunResult {
  index: number;
  seed: string;
  won: boolean;
  floorsCompleted: number;
  defeatedAtFloor: number | null;
  defeatedBy?: string[];
  defeatKind?: string;
  reachedFinal: boolean;
  payoffOffers: { offered: number; picked: number; ids: string[] };
  final?: FinalRecord;
  error: string | null;
}

function simulateRun(
  runIndex: number,
  config: SimConfig,
  account: SimulationHistory | undefined,
  keepSnapshot: boolean
): TraceRunResult {
  const result: TraceRunResult = {
    index: runIndex,
    seed: `${config.seed}-${runIndex}`,
    won: false,
    floorsCompleted: 0,
    defeatedAtFloor: null,
    reachedFinal: false,
    payoffOffers: { offered: 0, picked: 0, ids: [] },
    error: null,
  };
  try {
    const seed = `${config.seed}-${runIndex}`;
    const rng = createCountingRNG(seed);
    const character = getCharacterById(config.character);
    const starterCards = character.starterDeckIds
      .map((id) => cardDefs.get(id))
      .filter((c): c is NonNullable<typeof c> => c != null);
    const metaBonuses: ComputedMetaBonuses = ComputedMetaBonusesSchema.parse(
      computeMetaBonuses(config.storyIds)
    );
    const allRelicIds = relicDefinitions.map((relic) => relic.id);
    const progress = account ?? {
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
    let run = createNewRun(
      seed,
      seed,
      starterCards,
      rng,
      metaBonuses,
      config.storyIds,
      account?.cardUnlockProgress,
      allCardDefinitions,
      [],
      [config.difficulty],
      config.difficulty,
      null,
      {},
      {},
      unlockedRelics,
      account?.enemyKillCounts,
      [character.id],
      {},
      null,
      account?.winsByDifficulty
    );
    run = applyDifficultyToRun(run, config.difficulty);
    run = { ...run, pendingRunConditionChoices: [] };
    const startBiome: BiomeType =
      config.biome ??
      (config.difficulty === 0 ? "LIBRARY" : rng.pick(AVAILABLE_BIOMES));
    run = advanceFloor(run, startBiome, rng, allCardDefinitions);

    let safetyLimit = 600;
    while (run.status === "IN_PROGRESS" && safetyLimit-- > 0) {
      const reachable = getReachableRoomChoiceIndexes(run.map, run.currentRoom);
      if (reachable.length === 0) {
        result.floorsCompleted = run.floor;
        if (run.floor < GAME_CONSTANTS.MAX_FLOORS) {
          const nextBiome: BiomeType =
            config.biome ?? rng.pick(AVAILABLE_BIOMES);
          run = advanceFloor(run, nextBiome, rng, allCardDefinitions);
        } else break;
        continue;
      }
      const choiceIndex = rng.pick(reachable);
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
        const isFinal = isBoss && run.floor === GAME_CONSTANTS.MAX_FLOORS;
        const preRun = isFinal ? structuredClone(run) : null;
        const rngCalls = rng.calls();
        const ctx = startCombat(
          run,
          enemyIds,
          rng,
          isBoss,
          config,
          "base",
          isFinal
        );
        if (isFinal) {
          result.reachedFinal = true;
          // Comparaison tour par tour (tours 1 à 3) sur des copies indépendantes.
          const turnCompare: FinalRecord["turnCompare"] = [];
          while (!isOver(ctx) && ctx.turns < config.maxTurnsPerCombat) {
            if (ctx.combat.turnNumber <= 3) {
              turnCompare.push({
                turn: ctx.combat.turnNumber,
                variants: compareTurn(ctx),
              });
            }
            playPlayerTurn(ctx);
            if (isOver(ctx)) break;
            endPlayerTurn(ctx);
          }
          finishCombat(ctx, config.maxTurnsPerCombat);
          const bossEnemy =
            enemyIds.find((id) => enemyDefs.get(id)?.isBoss) ?? enemyIds[0]!;
          result.final = {
            bossId: bossEnemy,
            enemyIds,
            entryHp: startHp,
            maxHp: run.playerMaxHp,
            deck: run.deck.map(
              (c) =>
                c.definitionId + (c.upgraded ? `+${c.upgradeBranch ?? ""}` : "")
            ),
            relics: run.relicIds,
            usableItems: (run.usableItems ?? []).map(
              (item) => item.definitionId
            ),
            allies: run.allyIds ?? [],
            rngCalls,
            outcome: summarizeOutcome(ctx),
            trace: ctx.trace ?? [],
            turnCompare,
            ...(keepSnapshot ? { runSnapshot: preRun! } : {}),
          };
          // Rejeu complet de la finale depuis l'entrée avec chaque pilote.
          result.final.replays = {};
          for (const policy of POLICIES) {
            const replay = startCombat(
              structuredClone(preRun!),
              enemyIds,
              createCountingRNG(seed, rngCalls),
              true,
              config,
              policy,
              false
            );
            result.final.replays[policy] = summarizeOutcome(
              finishCombat(replay, config.maxTurnsPerCombat)
            );
          }
        } else {
          finishCombat(ctx, config.maxTurnsPerCombat);
        }
        const combat = ctx.combat;
        run = { ...ctx.liveRun, combat, usableItems: ctx.usableItems };
        if (combat.phase === "COMBAT_LOST") {
          result.defeatedBy = enemyIds;
          result.defeatedAtFloor = run.floor;
          result.defeatKind = isBoss
            ? "boss"
            : room.isElite
              ? "elite"
              : room.type === "PRE_BOSS"
                ? "pre"
                : `ordinary-${enemyIds.length}`;
          run = {
            ...run,
            status: "DEFEAT",
            playerCurrentHp: Math.max(0, combat.player.currentHp),
          };
          break;
        }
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
          config.fullCollection ? undefined : run.unlockedCardIds,
          run.allyIds,
          run.metaBonuses?.allySlots ?? 0,
          run.unlockedDifficultyLevelSnapshot ?? 0,
          isBoss ? enemyIds.find((id) => enemyDefs.get(id)?.isBoss) : undefined,
          run.metaBonuses?.extraCardRewardChoices ?? 0,
          run.metaBonuses?.lootLuck ?? 0,
          run.selectedDifficultyLevel ?? 0,
          run.unlockedRelicIds,
          1,
          false,
          run.characterId,
          run.deck,
          run.playerCurrentHp,
          run.playerMaxHp
        );
        const goldReward = rewards.gold;
        const biomeResources = (rewards.biomeResources ?? {}) as Parameters<
          typeof completeCombat
        >[4];
        for (const choice of rewards.cardChoices) {
          if (PAYOFF_IDS.has(choice.id)) {
            result.payoffOffers.offered++;
          }
        }
        const choosesEliteRelic =
          !isBoss && room.isElite && rewards.relicChoices.length > 0;
        const eligibleChoices = config.noArmorPayoffs
          ? rewards.cardChoices.filter((card) => !hasArmorPayoff(card))
          : rewards.cardChoices;
        if (eligibleChoices.length > 0 && !choosesEliteRelic) {
          const best = eligibleChoices.reduce((a, b) =>
            scoreCardForBuild(a, config.buildType) >=
            scoreCardForBuild(b, config.buildType)
              ? a
              : b
          );
          if (PAYOFF_IDS.has(best.id)) {
            result.payoffOffers.picked++;
            result.payoffOffers.ids.push(best.id);
          }
          run = addCardToRunDeck(run, best.id);
        }
        if (isBoss && rewards.relicChoices.length > 0) {
          const bestRelic = rewards.relicChoices.reduce((a, b) =>
            scoreRelicForBuild(a.id, config.buildType) >=
            scoreRelicForBuild(b.id, config.buildType)
              ? a
              : b
          );
          run = addRelicToRunState(run, bestRelic.id);
        }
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
        }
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
        const candidate = chooseUpgradeCard(
          run.deck,
          cardDefs,
          config.buildType
        );
        if (candidate) {
          const branch = chooseUpgradeBranch(
            cardDefs.get(candidate.definitionId)!,
            config.buildType
          );
          run = upgradeCardInDeck(run, candidate.instanceId, branch);
        } else run = { ...run, currentRoom: run.currentRoom + 1 };
      } else if (room.type === "SPECIAL" && room.specialType === "EVENT") {
        const event = pickEvent(rng, config.difficulty, run);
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
        if (choice) run = applyEventChoice(run, event, choice.index);
        else run = { ...run, currentRoom: run.currentRoom + 1 };
      } else if (room.type === "MERCHANT") {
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
          run.characterId
        );
        const hpPct = run.playerCurrentHp / run.playerMaxHp;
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
        const relicOffers = shopItems.filter(
          (i) => i.type === "relic" && run.gold >= i.price
        );
        if (relicOffers.length > 0) {
          const best = relicOffers.reduce((a, b) =>
            scoreRelicForBuild(a.relicId ?? "", config.buildType) >=
            scoreRelicForBuild(b.relicId ?? "", config.buildType)
              ? a
              : b
          );
          const updated = buyShopItem(run, best);
          if (updated) run = updated;
        }
        for (const item of shopItems) {
          if (item.type === "usable_item" && run.gold >= item.price) {
            const updated = buyShopItem(run, item);
            if (updated) {
              run = updated;
              break;
            }
          }
        }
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
        const badCards = run.deck.filter((c) => {
          const def = cardDefs.get(c.definitionId);
          return def && (def.type === "STATUS" || def.type === "CURSE");
        });
        if (badCards.length > 0) {
          const purgeOffer = shopItems.find(
            (i) => i.type === "purge" && run.gold >= i.price
          );
          if (purgeOffer) {
            const afterPay = buyShopItem(run, purgeOffer);
            if (afterPay) {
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
        run = { ...run, currentRoom: run.currentRoom + 1 };
      }
    }
    if (safetyLimit <= 0) throw new Error("Run exceeded room safety limit");
    result.won = run.status === "VICTORY";
    if (result.won) result.floorsCompleted = GAME_CONSTANTS.MAX_FLOORS;
  } catch (err) {
    result.error =
      err instanceof Error ? (err.stack ?? err.message) : String(err);
  }
  return result;
}

// ─── Rejeu d'une finale enregistrée ──────────────────────────────────────────

function replayFromFile(path: string, index: number, out: string | null) {
  const data = JSON.parse(fs.readFileSync(path, "utf8"));
  const config = data.config as SimConfig;
  const record = (data.runs as TraceRunResult[]).find(
    (run) => run.index === index
  );
  if (!record?.final?.runSnapshot)
    throw new Error(
      `Run ${index} sans instantané de finale (relancer avec --snapshots)`
    );
  const final = record.final;
  const variants: Record<string, unknown> = {};
  for (const policy of POLICIES) {
    const ctx = startCombat(
      structuredClone(final.runSnapshot!),
      final.enemyIds,
      createCountingRNG(record.seed, final.rngCalls),
      true,
      config,
      policy,
      true
    );
    finishCombat(ctx, config.maxTurnsPerCombat);
    variants[policy] = { outcome: summarizeOutcome(ctx), trace: ctx.trace };
    const o = summarizeOutcome(ctx);
    console.log(
      `${policy.padEnd(6)} ${o.won ? "VICTOIRE" : "DÉFAITE "} tours:${o.turns} PV:${o.endHp} boss:${o.bossHpLeft}/${o.bossMaxHp}`
    );
    for (const turn of ctx.trace ?? []) {
      console.log(
        `   T${turn.turn} PV ${turn.start.hp}/${turn.start.maxHp} É${turn.start.energy} Encre ${turn.start.ink} menace ${turn.start.incoming.total} → ` +
          turn.actions
            .map(
              (a) =>
                `${a.kind === "power" ? "⚡" : ""}${a.id}${a.payoffBonus != null ? `[${a.payoffBonus}/${a.payoffMax}]` : ""}`
            )
            .join(", ") +
          ` | boss -${turn.bossDamageThisTurn} | PV après ennemis ${turn.hpAfterEnemy ?? "-"}`
      );
    }
  }
  if (out)
    fs.writeFileSync(
      out,
      JSON.stringify(
        { source: path, index, seed: record.seed, variants },
        null,
        2
      )
    );
}

function main() {
  const replayPath = getFlagValue("replay");
  if (replayPath) {
    replayFromFile(
      replayPath,
      parseInt(getFlagValue("run") ?? "0", 10),
      getFlagValue("json")
    );
    return;
  }
  const { config, history } = buildConfig();
  const keepSnapshot = flags.has("--snapshots");
  const runs: TraceRunResult[] = [];
  for (let i = config.first; i < config.first + config.numRuns; i++) {
    const r = simulateRun(i, config, history, keepSnapshot);
    runs.push(r);
    const f = r.final;
    console.log(
      `run ${i} ${r.won ? "WIN " : "LOSS"} fl${r.floorsCompleted}` +
        (r.defeatKind ? ` mort:${r.defeatKind}@${r.defeatedAtFloor}` : "") +
        (f
          ? ` | finale ${f.bossId} entrée ${f.entryHp}/${f.maxHp} ${f.outcome.won ? "gagnée" : "perdue"} T${f.outcome.turns} boss ${f.outcome.bossHpLeft}/${f.outcome.bossMaxHp}` +
            ` | rejeux ${POLICIES.map((p) => `${p}:${f.replays?.[p]?.won ? "W" : "L"}`).join(" ")}`
          : "") +
        (r.error ? ` ERR ${r.error.split("\n")[0]}` : "")
    );
  }
  const reached = runs.filter((r) => r.reachedFinal);
  console.log(
    `\nvictoires ${runs.filter((r) => r.won).length}/${runs.length} · finales ${reached.length} · gagnées ${reached.filter((r) => r.final?.outcome.won).length}` +
      POLICIES.map(
        (p) =>
          ` · rejeu ${p} ${reached.filter((r) => r.final?.replays?.[p]?.won).length}`
      ).join("")
  );
  const out = getFlagValue("json");
  if (out)
    fs.writeFileSync(
      out,
      JSON.stringify(
        {
          config,
          snapshotOf:
            "scripts/simulate.ts md5 b6a79ad6e4dbdb33b0b7cd332bbd170c",
          runs,
        },
        null,
        1
      )
    );
  if (runs.some((r) => r.error)) process.exitCode = 1;
}

main();
