import type { CombatState } from "../schemas/combat-state";
import type { RunState } from "../schemas/run-state";
import type {
  EnemyDefinition,
  EnemyState,
  AllyDefinition,
  AllyState,
} from "../schemas/entities";
import type { CardDefinition } from "../schemas/cards";
import type { ComputedMetaBonuses } from "../schemas/meta";
import { GAME_CONSTANTS } from "../constants";
import { CENSOR_ID } from "../data/censor";
import { getCharacterById } from "../data/characters";
import { countArchivedTurn, countArchiveMoves } from "./card-cost";
import {
  commitFinalBossChallenge,
  initializeFinalBossChallenge,
  resolveFinalBossChallenge,
} from "./final-boss";
import { drawCards, discardHand, shuffleDeck } from "./deck";
import {
  executeAlliesTurn,
  executeEnemiesTurn,
  getLoneSupportIntentIndexes,
  getUsableIntentIndexes,
  staggerOpeningAttacks,
} from "./enemies";
import { applyMetaBonusesToCombat } from "./meta";
import { getHeroTrait } from "./opening-traits";
import {
  applyTurnEndPowers,
  applyTurnStartPowers,
  triggerExhaustPowers,
} from "./lasting-power-triggers";
import { rewardReceivedClog } from "./lasting-powers";
import { cycleTotteringPile } from "./pillar-effects";
import { applyRelicsOnTurnStart, applyRelicsOnTurnEnd } from "./relics";
import { getCensorHpShare } from "./scribe-memory";
import { getStoryFlags } from "./elite-rules/the-misbound";
import {
  getDifficultyFloorRamp,
  getDifficultyModifiers,
  getExpeditionStrength,
  getEliteAndBossMultipliers,
  getEnemyStartingBlock,
  getOpeningDamageMultiplier,
  getPostFloorCapEscalation,
} from "./difficulty";
import {
  finalizeChapterGuardianPlayerTurn,
  initializeChapterGuardianCombat,
  resetChapterGuardianTurnState,
} from "./chapter-guardian";
import {
  ARCHIVIST_BLACK_INKWELL_ID,
  ARCHIVIST_PALE_INKWELL_ID,
  initializeArchivistCombat,
  synchronizeArchivistCombatState,
} from "./archivist";
import { initializeFenrirCombat, resetFenrirHuntForPlayerTurn } from "./fenrir";
import { initializeHelQueenCombat } from "./hel-queen";
import { closePhaseGate, openReachedGates } from "./boss-mechanics/phase-two";
import {
  endEliteTurn,
  initializeEliteRules,
  startEliteTurn,
} from "./elite-rules";
import { registerUnspokenCards } from "./late-enemies";
import { initializeOrdinaryRules, startOrdinaryTurn } from "./ordinary-rules";
import { initializeBabaYagaCombat, resetBabaYagaTurnState } from "./baba-yaga";
import {
  finalizeHydraPlayerTurn,
  initializeHydraCombat,
  resetHydraTurnState,
  synchronizeHydraCombatState,
} from "./hydra";
import {
  initializeDagdaCombat,
  synchronizeDagdaCombatState,
} from "./dagda-shadow";
import {
  initializeKoscheiCombat,
  synchronizeKoscheiCombatState,
} from "./koschei";
import {
  initializeMedusaCombat,
  startMedusaPlayerTurn,
  synchronizeMedusaCombatState,
} from "./medusa";
import {
  finalizeRaPlayerTurn,
  initializeRaCombat,
  synchronizeRaCombatState,
} from "./ra-avatar";
import {
  initializeNyarlathotepCombat,
  startNyarlathotepPlayerTurn,
  synchronizeNyarlathotepCombatState,
} from "./nyarlathotep";
import {
  initializeShubSpawnCombat,
  synchronizeShubCombatState,
} from "./shub-spawn";
import {
  initializeSoundiataCombat,
  startSoundiataPlayerTurn,
  synchronizeSoundiataCombatState,
} from "./soundiata-spirit";
import {
  finalizeQuetzalcoatlPlayerTurn,
  initializeQuetzalcoatlCombat,
  startQuetzalcoatlPlayerTurn,
  synchronizeQuetzalcoatlCombatState,
} from "./quetzalcoatl";
import {
  initializeCernunnosCombat,
  synchronizeCernunnosCombatState,
} from "./cernunnos-shade";
import {
  initializeAnansiCombat,
  startAnansiPlayerTurn,
  synchronizeAnansiCombatState,
} from "./anansi-weaver";
import {
  initializeOsirisCombat,
  resetOsirisTurnState,
  synchronizeOsirisCombatState,
} from "./osiris-judgment";
import {
  initializeTezcatlipocaCombat,
  startTezcatlipocaPlayerTurn,
  synchronizeTezcatlipocaCombatState,
} from "./tezcatlipoca";
import { matchesCardCharacter } from "./card-filters";
import {
  buildConditionCombatStartCards,
  isInfiniteRunConditionId,
} from "./run-conditions";
import type { RNG } from "./rng";
import {
  BASE_STRENGTH,
  getFloorFormat,
  getFloorStrength,
  isToughGuardian,
  TOUGH_GUARDIAN_DAMAGE_MULTIPLIER,
  TOUGH_GUARDIAN_HP_MULTIPLIER,
  type EnemyKind,
} from "./floor-format";
import { nanoid } from "nanoid";

const EMPTY_DISRUPTION: CombatState["playerDisruption"] = {
  extraCardCost: 0,
  drawPenalty: 0,
  drawsToDiscardRemaining: 0,
  freezeNextDrawsRemaining: 0,
  frozenHandCardIds: [],
  disabledInkPowers: [],
};

function mergeDisruptions(
  current: CombatState["playerDisruption"],
  incoming: CombatState["nextPlayerDisruption"]
): CombatState["playerDisruption"] {
  return {
    extraCardCost: (current.extraCardCost ?? 0) + (incoming.extraCardCost ?? 0),
    drawPenalty: (current.drawPenalty ?? 0) + (incoming.drawPenalty ?? 0),
    drawsToDiscardRemaining:
      (current.drawsToDiscardRemaining ?? 0) +
      (incoming.drawsToDiscardRemaining ?? 0),
    freezeNextDrawsRemaining:
      (current.freezeNextDrawsRemaining ?? 0) +
      (incoming.freezeNextDrawsRemaining ?? 0),
    frozenHandCardIds: [...(current.frozenHandCardIds ?? [])],
    disabledInkPowers: Array.from(
      new Set([
        ...(current.disabledInkPowers ?? []),
        ...(incoming.disabledInkPowers ?? []),
      ])
    ),
  };
}

function getEliteEscortChance(difficultyLevel: number): number {
  if (difficultyLevel >= 5) return 0.85;
  if (difficultyLevel >= 4) return 0.55;
  if (difficultyLevel >= 3) return 0.45;
  return 0;
}

function buildEliteEscortIds(
  enemyIds: string[],
  difficultyLevel: number,
  enemyDefs: Map<string, EnemyDefinition>,
  rng: RNG
): string[] {
  const escortChance = getEliteEscortChance(difficultyLevel);
  if (escortChance <= 0) return [];

  const eliteDefs = enemyIds
    .map((id) => enemyDefs.get(id))
    .filter(
      (enemy): enemy is EnemyDefinition =>
        enemy != null && enemy.isElite === true && enemy.isBoss !== true
    );
  if (eliteDefs.length !== 1) return [];
  if (rng.next() >= escortChance) return [];

  const leader = eliteDefs[0];
  if (!leader) return [];
  const normalPool = [...enemyDefs.values()].filter(
    (enemy) =>
      !enemy.isBoss &&
      !enemy.isElite &&
      !enemy.isScriptedOnly &&
      !enemyIds.includes(enemy.id) &&
      (enemy.biome === leader.biome || enemy.biome === "LIBRARY")
  );
  if (normalPool.length === 0) return [];

  const supportPool = normalPool.filter(
    (enemy) => enemy.role === "SUPPORT" || enemy.role === "CONTROL"
  );
  const escortPool = supportPool.length > 0 ? supportPool : normalPool;
  return [rng.pick(escortPool).id];
}

/**
 * Initialize a new combat encounter.
 */
export function initCombat(
  runState: RunState,
  enemyIds: string[],
  enemyDefs: Map<string, EnemyDefinition>,
  allyDefs: Map<string, AllyDefinition>,
  cardDefs: Map<string, CardDefinition>,
  rng: RNG,
  metaBonuses?: ComputedMetaBonuses
): CombatState {
  const bonuses = metaBonuses ?? runState.metaBonuses;
  const difficultyLevel = runState.selectedDifficultyLevel ?? 0;
  const difficultyMods = getDifficultyModifiers(difficultyLevel);
  const expeditionStrength = runState.rewriting
    ? getExpeditionStrength(difficultyLevel)
    : { enemyHpMultiplier: 1, enemyDamageMultiplier: 1 };
  const isInfinite = isInfiniteRunConditionId(runState.selectedRunConditionId);
  const isCampaignFinale =
    !isInfinite &&
    runState.floor === GAME_CONSTANTS.MAX_FLOORS &&
    runState.map.length > 0 &&
    runState.currentRoom === runState.map.length - 1 &&
    enemyIds.some((id) => enemyDefs.get(id)?.isBoss);
  // Only the boss gets extra HP. Damage scaling is shared by the encounter,
  // including summoned enemies, and is also used for intent previews.
  const finaleMultiplier = isCampaignFinale
    ? difficultyMods.finaleMultiplier
    : 1;
  const postFloorEscalation = getPostFloorCapEscalation(
    runState.floor,
    isInfinite
  );
  const getKind = (id: string): EnemyKind => {
    const def = enemyDefs.get(id);
    return def?.isBoss ? "boss" : def?.isElite ? "elite" : "normal";
  };
  const kinds = enemyIds.map(getKind);
  const fightKind =
    (["boss", "elite"] as const).find((kind) => kinds.includes(kind)) ??
    "normal";
  const challenge = getEliteAndBossMultipliers(difficultyLevel);
  const diff0Ramp = getDifficultyFloorRamp(difficultyLevel, runState.floor);
  const floorFormat = getFloorFormat(runState.map);
  // A tough guardian brings its whole escort with it.
  const isTough = isToughGuardian(runState);
  const floorEnemyHpMultiplier =
    (1 + (runState.floor - 1) * floorFormat.enemyHpPerFloor) *
    difficultyMods.enemyHpMultiplier *
    expeditionStrength.enemyHpMultiplier *
    postFloorEscalation.enemyHpMultiplier *
    diff0Ramp.enemyHpMultiplier;
  const fightStrength = getFloorStrength(runState, fightKind);
  const getHpMultiplier = (id: string) => {
    const kind = getKind(id);
    // The companions of a boss or an elite keep the HP set by the difficulty.
    const { hpShare, minimumHp } =
      kind === fightKind ? fightStrength : BASE_STRENGTH;
    return (
      Math.max(minimumHp, floorEnemyHpMultiplier * hpShare) *
      (kind === "boss" ? finaleMultiplier : 1) *
      (kind === "normal" ? 1 : challenge.enemyHpMultiplier) *
      (isTough ? TOUGH_GUARDIAN_HP_MULTIPLIER : 1) *
      (id === CENSOR_ID ? getCensorHpShare(runState) : 1)
    );
  };
  const enemyDamageScale =
    finaleMultiplier *
    (1 + (runState.floor - 1) * floorFormat.enemyDamagePerFloor) *
    difficultyMods.enemyDamageMultiplier *
    expeditionStrength.enemyDamageMultiplier *
    postFloorEscalation.enemyDamageMultiplier *
    diff0Ramp.enemyDamageMultiplier *
    (fightKind === "normal" ? 1 : challenge.enemyDamageMultiplier) *
    fightStrength.damageShare *
    (isTough ? TOUGH_GUARDIAN_DAMAGE_MULTIPLIER : 1) *
    getOpeningDamageMultiplier(
      difficultyLevel,
      runState.floor,
      runState.currentRoom,
      runState.map.length || GAME_CONSTANTS.ROOMS_PER_FLOOR
    );
  const enemySpawnCountByDef: Record<string, number> = {};
  const scriptedArchivistAdds = enemyIds.includes("the_archivist")
    ? [ARCHIVIST_BLACK_INKWELL_ID, ARCHIVIST_PALE_INKWELL_ID].filter(
        (id) => !enemyIds.includes(id)
      )
    : [];
  const encounterEnemyIds = [
    ...enemyIds,
    ...scriptedArchivistAdds,
    ...buildEliteEscortIds(enemyIds, difficultyLevel, enemyDefs, rng),
  ].slice(0, 4);

  // Create enemy instances
  const spawnedEnemies: EnemyState[] = encounterEnemyIds.map((id) => {
    const def = enemyDefs.get(id);
    if (!def) throw new Error(`Unknown enemy definition: ${id}`);
    const spawnedCount = enemySpawnCountByDef[id] ?? 0;
    enemySpawnCountByDef[id] = spawnedCount + 1;
    const openingIntents =
      encounterEnemyIds.length === 1
        ? getLoneSupportIntentIndexes(def, difficultyLevel)
        : getUsableIntentIndexes(def, difficultyLevel);
    // Desync identical enemies so they don't mirror the exact same opening intent.
    const initialIntentIndex =
      openingIntents[spawnedCount % Math.max(1, openingIntents.length)] ?? 0;
    const scaledHp = Math.max(1, Math.round(def.maxHp * getHpMultiplier(id)));
    const startingBlock = getEnemyStartingBlock(
      difficultyLevel,
      runState.floor,
      {
        isBoss: def.isBoss,
        isElite: def.isElite,
      }
    );
    const enemy: EnemyState = {
      instanceId: nanoid(),
      definitionId: id,
      name: def.name,
      isBoss: def.isBoss,
      isElite: def.isElite,
      currentHp: scaledHp,
      maxHp: scaledHp,
      block: startingBlock,
      mechanicFlags: id === CENSOR_ID ? getStoryFlags(runState) : {},
      speed: def.speed,
      buffs: [],
      intentIndex: initialIntentIndex,
    };
    return closePhaseGate(enemy, difficultyLevel);
  });

  const enemies = isInfinite
    ? spawnedEnemies
    : staggerOpeningAttacks(spawnedEnemies, enemyDefs, difficultyLevel);

  // Create allied instances from run recruits (capped by unlocked slots)
  const maxAllies = Math.min(
    GAME_CONSTANTS.MAX_ALLIES,
    Math.max(0, bonuses?.allySlots ?? 0)
  );
  const allyIds = (runState.allyIds ?? []).slice(0, maxAllies);
  const allies: AllyState[] = allyIds
    .map((id) => allyDefs.get(id))
    .filter((a): a is AllyDefinition => a != null)
    .map((def) => {
      const allyHpPercent = Math.max(0, bonuses?.allyHpPercent ?? 0);
      const scaledMaxHp = Math.max(
        1,
        Math.round(def.maxHp * (1 + allyHpPercent / 100)) +
          Math.max(0, bonuses?.allyHp ?? 0)
      );
      // Use persistent HP if available (ally took damage in a previous combat)
      const storedHp = runState.allyCurrentHps?.[def.id];
      const currentHp =
        storedHp != null ? Math.min(storedHp, scaledMaxHp) : scaledMaxHp;
      return {
        instanceId: nanoid(),
        definitionId: def.id,
        name: def.name,
        currentHp,
        maxHp: scaledMaxHp,
        block: 0,
        speed: def.speed,
        buffs: [],
        intentIndex: 0,
      };
    });

  // Build draw pile from run deck
  const drawPile = shuffleDeck([...runState.deck], rng);

  const combat: CombatState = {
    floor: runState.floor,
    difficultyLevel,
    openingTrait: getHeroTrait(runState.characterId),
    enemyDamageScale,
    feedback: { sequence: 0, events: [] },
    turnNumber: 1,
    analyticsStartHp: runState.playerCurrentHp,
    analyticsInkGenerated: 0,
    analyticsInkSpent: 0,
    analyticsInkedCardsPlayed: 0,
    analyticsCardPlays: {},
    analyticsCardModePlays: {},
    analyticsInkPowerUses: {},
    phase: "PLAYER_TURN",
    player: {
      currentHp: runState.playerCurrentHp,
      maxHp: runState.playerMaxHp,
      block: 0,
      energyCurrent: GAME_CONSTANTS.STARTING_ENERGY,
      energyMax: GAME_CONSTANTS.STARTING_ENERGY,
      inkCurrent: 0,
      inkMax:
        getCharacterById(runState.characterId).startingInkMax +
        (runState.relicPersistentStats?.inkMax ?? 0),
      inkPerCardChance: GAME_CONSTANTS.STARTING_INK_PER_CARD_CHANCE,
      inkPerCardValue: GAME_CONSTANTS.STARTING_INK_PER_CARD_VALUE,
      regenPerTurn: 0,
      firstHitDamageReductionPercent: 0,
      drawCount: GAME_CONSTANTS.STARTING_DRAW_COUNT,
      speed: 0,
      strength: runState.relicPersistentStats?.strength ?? 0,
      focus: runState.relicPersistentStats?.focus ?? 0,
      buffs: [],
    },
    allies,
    enemies,
    drawPile,
    hand: [],
    discardPile: [],
    exhaustPile: [],
    pendingHandOverflowExhaust: 0,
    drawDebugHistory: [],
    inkPowerUsedThisTurn: false,
    usedInkPowersThisTurn: [],
    firstHitReductionUsed: false,
    playerDisruption: { ...EMPTY_DISRUPTION },
    nextPlayerDisruption: { ...EMPTY_DISRUPTION },
    relicFlags: {},
    relicCounters: {},
    relicModifiers: {
      playerVulnerableDamageMultiplier: 1.5,
      enemyVulnerableDamageMultiplier: 1.5,
      playerPoisonDamageMultiplier: 1,
      enemyPoisonDamageMultiplier: 1,
      playerBleedDamageMultiplier: 1,
      enemyBleedDamageMultiplier: 1,
    },
    nextCardDoubleDamage: false,
    rhythmStreak: 0,
    pendingEnergyDebt: 0,
    archivedCards: [],
  };

  // Apply meta-progression bonuses if any
  const combatWithChapterGuardian = initializeChapterGuardianCombat(combat);
  const combatWithFenrir = initializeFenrirCombat(combatWithChapterGuardian);
  const combatWithHelQueen = initializeHelQueenCombat(combatWithFenrir);
  const combatWithBabaYaga = initializeBabaYagaCombat(combatWithHelQueen);
  const combatWithTezcatlipoca =
    initializeTezcatlipocaCombat(combatWithBabaYaga);
  const combatWithQuetzalcoatl = initializeQuetzalcoatlCombat(
    combatWithTezcatlipoca
  );
  const combatWithMedusa = initializeMedusaCombat(combatWithQuetzalcoatl, rng);
  const combatWithHydra = initializeHydraCombat(combatWithMedusa);
  const combatWithKoschei = initializeKoscheiCombat(combatWithHydra);
  const combatWithRa = initializeRaCombat(combatWithKoschei);
  const combatWithOsiris = initializeOsirisCombat(combatWithRa);
  const combatWithNyarlathotep = initializeNyarlathotepCombat(
    combatWithOsiris,
    rng
  );
  const combatWithShub = initializeShubSpawnCombat(
    combatWithNyarlathotep,
    enemyDefs
  );
  const combatWithDagda = initializeDagdaCombat(combatWithShub, enemyDefs);
  const combatWithCernunnos = initializeCernunnosCombat(combatWithDagda);
  const combatWithSoundiata = initializeSoundiataCombat(
    combatWithCernunnos,
    enemyDefs
  );
  const combatWithAnansi = initializeAnansiCombat(combatWithSoundiata, rng);
  const combatWithMeta = bonuses
    ? applyMetaBonusesToCombat(combatWithAnansi, bonuses)
    : combatWithAnansi;
  const combatWithEliteRules = initializeEliteRules(combatWithMeta, rng);
  const startCombatCards = buildConditionCombatStartCards(
    runState.selectedRunConditionId,
    cardDefs
  ).filter((card) => matchesCardCharacter(card, runState.characterId));
  const openingHandCards = startCombatCards.map((card) => ({
    instanceId: nanoid(),
    definitionId: card.id,
    upgraded: false,
  }));
  const combatWithOpeningCards =
    openingHandCards.length > 0
      ? {
          ...combatWithEliteRules,
          hand: [...combatWithEliteRules.hand, ...openingHandCards],
        }
      : combatWithEliteRules;

  // Draw initial hand (extraHandAtStart included via drawCount bonus)
  const extraHand = bonuses?.extraHandAtStart ?? 0;
  const combatWithOpeningDraw = drawCards(
    combatWithOpeningCards,
    combatWithOpeningCards.player.drawCount + extraHand,
    rng,
    "SYSTEM",
    "COMBAT_INIT_OPENING_HAND"
  );
  const ready = initializeOrdinaryRules(
    initializeArchivistCombat(combatWithOpeningDraw)
  );
  return difficultyLevel >= 3 && isCampaignFinale
    ? initializeFinalBossChallenge(ready, enemyDefs)
    : ready;
}

/**
 * What the enemies' own rules do on the first turn. Call it last, once relics
 * have changed the opening hand and the HP of the enemies.
 */
export function beginFirstTurn(state: CombatState, rng: RNG): CombatState {
  return startEliteTurn(startOrdinaryTurn(state), rng);
}

/**
 * Start a new player turn: reset block, restore energy, draw cards.
 */
export function startPlayerTurn(
  state: CombatState,
  rng: RNG,
  relicIds: string[] = []
): CombatState {
  const regenAmount = Math.max(0, state.player.regenPerTurn);
  let current: CombatState = {
    ...resolveFinalBossChallenge(state),
    openingTrait:
      state.openingTrait === "GRIOT_REFRAIN_ACTIVE"
        ? undefined
        : state.openingTrait,
    phase: "PLAYER_TURN",
    turnNumber: state.turnNumber + 1,
    inkPowerUsedThisTurn: false,
    usedInkPowersThisTurn: [],
    playerDisruption: mergeDisruptions(
      state.playerDisruption ?? { ...EMPTY_DISRUPTION },
      state.nextPlayerDisruption ?? { ...EMPTY_DISRUPTION }
    ),
    nextPlayerDisruption: { ...EMPTY_DISRUPTION },
    player: {
      ...state.player,
      currentHp: Math.min(
        state.player.maxHp,
        state.player.currentHp + regenAmount
      ),
    },
  };

  current = resetChapterGuardianTurnState(current);
  current = resetFenrirHuntForPlayerTurn(current);
  current = resetHydraTurnState(current);
  current = resetBabaYagaTurnState(current);
  const beforeRelics = current;
  current = applyRelicsOnTurnStart(current, relicIds, rng);
  current = applyTurnStartPowers(current, rng);
  current = rewardReceivedClog(beforeRelics, current);
  const returningArchive = current.archivedCards ?? [];
  const archiveRoom = Math.max(
    0,
    GAME_CONSTANTS.MAX_HAND_SIZE - current.hand.length
  );
  const returnedToHand = returningArchive.slice(0, archiveRoom);
  const returnedToDiscard = returningArchive.slice(archiveRoom);
  current = returningArchive.reduce(
    (state, { instanceId }) => countArchivedTurn(state, instanceId),
    current
  );
  current = {
    ...countArchiveMoves(current, returnedToHand.length),
    hand: [...current.hand, ...returnedToHand],
    discardPile: [...current.discardPile, ...returnedToDiscard],
    relicFlags: {
      ...current.relicFlags,
      turn_archive_recovered:
        returnedToHand.length > 0 ||
        !!current.relicFlags?.turn_archive_recovered,
    },
    archivedCards: [],
    player: {
      ...current.player,
      energyCurrent: Math.max(
        0,
        current.player.energyCurrent - (current.pendingEnergyDebt ?? 0)
      ),
    },
    pendingEnergyDebt: Math.max(
      0,
      (current.pendingEnergyDebt ?? 0) - current.player.energyCurrent
    ),
  };
  current = resetOsirisTurnState(current);
  current = startNyarlathotepPlayerTurn(current, rng);
  current = startSoundiataPlayerTurn(current);
  current = startTezcatlipocaPlayerTurn(current);
  current = startQuetzalcoatlPlayerTurn(current);
  current = startMedusaPlayerTurn(current, rng);
  current = startAnansiPlayerTurn(current, rng);
  current = openReachedGates(current);
  const beforeDraw = current;
  current = drawCards(
    current,
    Math.max(
      0,
      current.player.drawCount - (current.playerDisruption.drawPenalty ?? 0)
    ),
    rng,
    "SYSTEM",
    "TURN_START_BASE_DRAW"
  );
  current = cycleTotteringPile(current, rng);
  current = startEliteTurn(
    startOrdinaryTurn(triggerExhaustPowers(beforeDraw, current)),
    rng
  );
  // A power or a stain can strike the last enemy down before the hero plays.
  if (
    state.enemies.some(({ currentHp }) => currentHp > 0) &&
    isCombatWon(current)
  )
    return checkCombatEnd(current);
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
                          synchronizeRaCombatState(current)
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

/**
 * End the player's turn: apply turn-end relic effects, discard hand, transition to enemy phase.
 */
export function endPlayerTurn(
  state: CombatState,
  relicIds: string[] = []
): CombatState {
  const afterRelics = applyTurnEndPowers(
    applyRelicsOnTurnEnd(commitFinalBossChallenge(state), relicIds)
  );
  const afterGuardian = finalizeChapterGuardianPlayerTurn(afterRelics);
  const afterDiscard = triggerExhaustPowers(
    afterGuardian,
    discardHand(registerUnspokenCards(endEliteTurn(afterGuardian)))
  );
  const afterHydra = finalizeHydraPlayerTurn(afterDiscard);
  const afterQuetzalcoatl = finalizeQuetzalcoatlPlayerTurn(afterHydra);
  const afterRa = finalizeRaPlayerTurn(afterQuetzalcoatl);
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
                          synchronizeRaCombatState({
                            ...afterRa,
                            phase: "ALLIES_ENEMIES_TURN",
                            playerDisruption: { ...EMPTY_DISRUPTION },
                          })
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

/**
 * Execute the allies + enemies phase, then check for combat end.
 */
export function executeAlliesEnemiesTurn(
  state: CombatState,
  enemyDefs: Map<string, EnemyDefinition>,
  allyDefs: Map<string, AllyDefinition>,
  rng: RNG,
  actingIds?: string[]
): CombatState {
  // Reset enemy blocks at start of their turn
  let current: CombatState = {
    ...state,
    enemies: state.enemies.map((e) => ({ ...e, block: 0 })),
  };

  current = executeAlliesTurn(current, allyDefs, rng);
  current = executeEnemiesTurn(current, enemyDefs, rng, actingIds, isCombatWon);
  return checkCombatEnd(synchronizeArchivistCombatState(current));
}

/** Whether the fight ends here, won, before anyone else acts. */
export function isCombatWon(state: CombatState): boolean {
  return checkCombatEnd(state).phase === "COMBAT_WON";
}

/** What a boss summoned falls with it: only bosses summon in a boss fight. */
function fellWithBoss(enemies: EnemyState[]): EnemyState[] {
  const bosses = enemies.filter((enemy) => enemy.isBoss);
  if (bosses.length === 0 || bosses.some((boss) => boss.currentHp > 0))
    return enemies;
  return enemies.map((enemy) =>
    enemy.currentHp > 0 ? { ...enemy, currentHp: 0, block: 0 } : enemy
  );
}

/**
 * Check win/loss conditions and update phase accordingly.
 */
export function checkCombatEnd(state: CombatState): CombatState {
  const current = synchronizeKoscheiCombatState(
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

  if (current.player.currentHp <= 0) {
    if (current.relicFlags?.deathless_locket_available) {
      return {
        ...current,
        player: {
          ...current.player,
          currentHp: Math.max(1, Math.floor(current.player.maxHp * 0.3)),
          block: current.player.block + 20,
        },
        relicFlags: {
          ...(current.relicFlags ?? {}),
          deathless_locket_available: false,
        },
      };
    }
    return { ...current, phase: "COMBAT_LOST" };
  }

  const enemies = fellWithBoss(current.enemies);
  if (enemies.every((e) => e.currentHp <= 0)) {
    return { ...current, enemies, phase: "COMBAT_WON" };
  }

  return current;
}
