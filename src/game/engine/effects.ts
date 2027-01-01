import { collectCombatFeedback } from "./combat-feedback";
import type { CombatState } from "../schemas/combat-state";
import type { CardDefinition } from "../schemas/cards";
import type { Effect } from "../schemas/effects";
import { GAME_CONSTANTS } from "../constants";
import {
  callAllyToAct,
  callFamiliar,
  getGuardian,
  getLivingAllies,
  sendAllyAway,
  spendGuard,
} from "./ally-actions";
import { countArchiveMoves } from "./card-cost";
import { borrowInk, stainEnemy } from "./ink-gambles";
import { gainInk } from "./ink-gain";
import { advanceRefrain, nextRhythmCardType } from "./rhythm";
import {
  addEnergyDebt,
  getArchiveOpeningBlock,
  getEnemyHitModifier,
} from "./opening-traits";
import type {
  PlayerState,
  EnemyState,
  AllyState,
  BuffInstance,
} from "../schemas/entities";
import {
  calculateDamage,
  applyDamage,
  applyBlock,
  applyDirectDamage,
  computeDamageFromTargetBlock,
  raiseDamage,
  scaleEnemyDamage,
} from "./damage";
import { applyBuff, getBuffStacks, removeBuff } from "./buffs";
import { getCardUpgrade, takesCardBack } from "./card-upgrades";
import {
  drawCards,
  isClogCardDefinitionId,
  moveFromDiscardToHand,
} from "./deck";
import { applyChapterGuardianIncomingDamageModifier } from "./chapter-guardian";
import {
  enemyDebuffsBypassBlock,
  getBossDebuffBonus,
  getDifficultyModifiers,
} from "./difficulty";
import { registerBossBlockGain, registerBossInkSpent } from "./boss-progress";
import { addInkRage } from "./ink-rage";
import {
  addTurnBonus,
  askForDiscard,
  countOtherHandCards,
  countPlaysWithThisCard,
  hasEnemyDiedThisTurn,
  sapNextAttack,
  scheduleReturn,
} from "./creature-effects";
import { noteBrokenBlock, openNestingDoll } from "./late-relics";
import { addFightCounter, getTurnCounter, INK_BURNT } from "./turn-counters";
import {
  addLastingPower,
  getLastingPower,
  isLastingPower,
  takePowerUses,
} from "./lasting-powers";
import {
  isPillarEffect,
  keepAllyStanding,
  resolvePillarEffect,
  strikeWithHealing,
} from "./pillar-effects";
import { isIdentityEffect, resolveIdentityEffect } from "./identity-effects";
import { registerFenrirHuntHit } from "./fenrir";
import { registerHydraDamage, synchronizeHydraCombatState } from "./hydra";
import { synchronizeMedusaCombatState } from "./medusa";
import { synchronizeKoscheiCombatState } from "./koschei";
import { synchronizeAnansiCombatState } from "./anansi-weaver";
import {
  modifyCernunnosIncomingDamage,
  registerCernunnosDamage,
  synchronizeCernunnosCombatState,
} from "./cernunnos-shade";
import { synchronizeDagdaCombatState } from "./dagda-shadow";
import { synchronizeNyarlathotepCombatState } from "./nyarlathotep";
import { applyRelicsOnInkSpent } from "./relics";
import {
  registerOsirisBlockGain,
  registerOsirisDamageDealt,
  synchronizeOsirisCombatState,
} from "./osiris-judgment";
import {
  modifyQuetzalcoatlIncomingDamage,
  registerQuetzalcoatlDamage,
  synchronizeQuetzalcoatlCombatState,
} from "./quetzalcoatl";
import {
  registerRaSolarBarrierBreak,
  synchronizeRaCombatState,
} from "./ra-avatar";
import {
  registerSoundiataInterruptDamage,
  synchronizeSoundiataCombatState,
} from "./soundiata-spirit";
import { registerEliteBlow } from "./elite-rules";
import { getDamageAfterHiding } from "./ordinary-rules";
import { synchronizeShubCombatState } from "./shub-spawn";
import { synchronizeTezcatlipocaCombatState } from "./tezcatlipoca";
import { nanoid } from "nanoid";
import type { RNG } from "./rng";

export type EffectSource =
  | "player"
  | { type: "enemy" | "ally"; instanceId: string; flatBonus?: boolean };

export type EffectTarget =
  | "player"
  | "all_enemies"
  | "all_allies"
  // `isArea`: one of the enemies a blow aimed at all of them reaches.
  | { type: "enemy"; instanceId: string; isArea?: boolean }
  | { type: "ally"; instanceId: string };

export interface EffectContext {
  source: EffectSource;
  target: EffectTarget;
  drawReason?: string;
  cardDefs?: Map<string, CardDefinition>;
  sourceCardInstanceId?: string;
  /** Resource balance immediately after paying the card's energy cost. */
  energyAfterCardCost?: number;
}

const WEAK_ATTACK_THORNS_RETRIGGER_COUNTER = "weak_attack_thorns_retrigger";

function getSourceStats(state: CombatState, source: EffectSource) {
  if (source === "player") {
    return {
      strength: state.player.strength,
      buffs: state.player.buffs,
      focus: state.player.focus,
    };
  }
  if (source.type === "ally") {
    const ally = state.allies.find((a) => a.instanceId === source.instanceId);
    return {
      strength: 0,
      buffs: ally?.buffs ?? [],
      focus: 0,
    };
  }
  const enemy = state.enemies.find((e) => e.instanceId === source.instanceId);
  return {
    strength:
      enemy && !source.flatBonus ? getEnemyHitModifier(state, enemy) : 0,
    buffs: enemy?.buffs ?? [],
    focus: 0,
  };
}

function getSelfTargetFromSource(source: EffectSource): EffectTarget {
  return source === "player"
    ? "player"
    : { type: source.type, instanceId: source.instanceId };
}

function getFriendlySupportTarget(
  source: EffectSource,
  target: EffectTarget
): EffectTarget {
  if (source === "player") {
    if (
      target === "player" ||
      target === "all_allies" ||
      (typeof target === "object" && target.type === "ally")
    ) {
      return target;
    }
    return getSelfTargetFromSource(source);
  }

  if (source.type === "ally") {
    if (
      target === "player" ||
      target === "all_allies" ||
      (typeof target === "object" && target.type === "ally")
    ) {
      return target;
    }
    return getSelfTargetFromSource(source);
  }

  if (typeof target === "object" && target.type === "enemy") {
    return target;
  }

  return getSelfTargetFromSource(source);
}

function updatePlayer(
  state: CombatState,
  updater: (p: PlayerState) => PlayerState
): CombatState {
  return { ...state, player: updater(state.player) };
}

function updateEnemy(
  state: CombatState,
  instanceId: string,
  updater: (e: EnemyState) => EnemyState
): CombatState {
  return {
    ...state,
    enemies: state.enemies.map((e) =>
      e.instanceId === instanceId ? updater(e) : e
    ),
  };
}

function getFenrirHuntSource(
  source: EffectSource
): "player" | "ally" | "other" {
  if (source === "player") return "player";
  if (source.type === "ally") return "ally";
  return "other";
}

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

function getAppliedEnemyDamage(
  previousEnemy: Pick<EnemyState, "currentHp" | "block">,
  nextEnemy: Pick<EnemyState, "currentHp" | "block">
): number {
  return (
    Math.max(0, previousEnemy.currentHp - nextEnemy.currentHp) +
    Math.max(0, previousEnemy.block - nextEnemy.block)
  );
}

function registerFriendlyEnemyDamage(
  state: CombatState,
  previousEnemy: EnemyState,
  nextEnemy: Pick<EnemyState, "currentHp" | "block">,
  source: EffectSource
): CombatState {
  let current = registerRaSolarBarrierBreak(
    state,
    previousEnemy.instanceId,
    source,
    previousEnemy.block,
    nextEnemy.block
  );
  const appliedDamage = getAppliedEnemyDamage(previousEnemy, nextEnemy);
  if (appliedDamage <= 0) return current;
  current = registerSoundiataInterruptDamage(
    current,
    previousEnemy.instanceId,
    appliedDamage,
    source
  );
  return registerEliteBlow(
    registerOsirisDamageDealt(current, appliedDamage, source),
    previousEnemy
  );
}

function updateAlly(
  state: CombatState,
  instanceId: string,
  updater: (a: AllyState) => AllyState
): CombatState {
  return {
    ...state,
    allies: state.allies.map((a) =>
      a.instanceId === instanceId ? updater(a) : a
    ),
  };
}

function consumeWard(buffs: BuffInstance[]): BuffInstance[] {
  const wardStacks = getBuffStacks(buffs, "WARD");
  if (wardStacks <= 0) return buffs;
  if (wardStacks === 1) return removeBuff(buffs, "WARD");
  return buffs.map((buff) =>
    buff.type === "WARD" ? { ...buff, stacks: buff.stacks - 1 } : buff
  );
}

function applyNeutralDamage(
  state: CombatState,
  baseDamage: number,
  targetId?: string
): CombatState {
  if (baseDamage <= 0) return state;
  const enemyVulnerableMultiplier =
    state.relicModifiers?.enemyVulnerableDamageMultiplier ?? 1.5;
  let current = state;
  for (const enemy of state.enemies) {
    if (enemy.currentHp <= 0) continue;
    if (targetId && enemy.instanceId !== targetId) continue;
    const finalDamage = calculateDamage(
      baseDamage,
      { strength: 0, buffs: [] },
      { buffs: enemy.buffs },
      { vulnerableMultiplier: enemyVulnerableMultiplier }
    );
    const result = applyDamage(enemy, finalDamage);
    current = updateEnemy(current, enemy.instanceId, (entry) => ({
      ...entry,
      currentHp: result.currentHp,
      block: result.block,
    }));
  }
  return synchronizeBossStates(current);
}

/** Damage from a lasting power: no Strength, only the enemies' own ailments. */
export function damageAllEnemies(
  state: CombatState,
  damage: number
): CombatState {
  return collectCombatFeedback(
    state,
    applyNeutralDamage(state, damage),
    "player",
    "hit",
    true
  );
}

/** Poison from a power, as if the hero had just applied it to every enemy. */
export function poisonAllEnemies(
  state: CombatState,
  stacks: number
): CombatState {
  const enemies = state.enemies.filter(({ currentHp }) => currentHp > 0);
  const poisoned = enemies.reduce(
    (current, { instanceId }) =>
      updateEnemy(current, instanceId, (enemy) => ({
        ...enemy,
        buffs: applyBuff(enemy.buffs, "POISON", stacks),
      })),
    state
  );
  return collectCombatFeedback(
    state,
    advancePlayerPoisonBurst(poisoned, "player", stacks * enemies.length),
    "player"
  );
}

/** Same blow, for one enemy. */
export function damageEnemy(
  state: CombatState,
  instanceId: string,
  damage: number
): CombatState {
  return collectCombatFeedback(
    state,
    applyNeutralDamage(state, damage, instanceId),
    "player",
    "hit",
    true
  );
}

function advancePlayerPoisonBurst(
  state: CombatState,
  source: EffectSource,
  appliedPoison: number
): CombatState {
  if (source !== "player" || appliedPoison <= 0) return state;
  const poisonBurstStacks = getBuffStacks(state.player.buffs, "POISON_BURST");
  if (poisonBurstStacks <= 0) return state;

  const progressKey = "poison_burst_progress";
  const previousProgress = Math.max(
    0,
    Math.floor(state.relicCounters?.[progressKey] ?? 0)
  );
  const totalProgress = previousProgress + appliedPoison;
  const triggerCount = Math.floor(totalProgress / 6);
  let current: CombatState = {
    ...state,
    relicCounters: {
      ...(state.relicCounters ?? {}),
      [progressKey]: totalProgress % 6,
    },
  };

  for (let i = 0; i < triggerCount; i += 1) {
    current = applyNeutralDamage(current, 5 * poisonBurstStacks);
  }

  return current;
}

export function applyDamageToTarget(
  state: CombatState,
  target: EffectTarget,
  baseDamage: number,
  source: EffectSource
): CombatState {
  const next = applyDamageToTargetInternal(state, target, baseDamage, source);
  return openNestingDoll(
    collectCombatFeedback(
      state,
      next,
      source === "player" ? source : source.instanceId,
      "hit",
      true
    )
  );
}

const isEnemySource = (source: EffectSource) =>
  source !== "player" && source.type === "enemy";

function applyDamageToTargetInternal(
  state: CombatState,
  target: EffectTarget,
  baseDamage: number,
  source: EffectSource
): CombatState {
  if (target === "player" && isEnemySource(source)) {
    const guardian = getGuardian(state);
    if (guardian)
      return applyDamageToTargetInternal(
        spendGuard(state),
        { type: "ally", instanceId: guardian.instanceId },
        baseDamage,
        source
      );
  }

  const sourceStats = getSourceStats(state, source);
  const scaledBaseDamage =
    typeof source === "object" && source.type === "enemy"
      ? scaleEnemyDamage(baseDamage, state.enemyDamageScale)
      : baseDamage;

  if (target === "player") {
    const sourceEnemy =
      typeof source === "object" && source.type === "enemy"
        ? state.enemies.find((enemy) => enemy.instanceId === source.instanceId)
        : null;
    const playerVulnerableMultiplier =
      state.relicModifiers?.playerVulnerableDamageMultiplier ?? 1.5;
    const rawDamage = calculateDamage(
      scaledBaseDamage,
      sourceStats,
      {
        buffs: state.player.buffs,
      },
      {
        vulnerableMultiplier: playerVulnerableMultiplier,
      }
    );
    const canUseFirstHitReduction =
      typeof source === "object" &&
      source.type === "enemy" &&
      !state.firstHitReductionUsed &&
      state.player.firstHitDamageReductionPercent > 0 &&
      rawDamage > 0;
    let finalDmg = canUseFirstHitReduction
      ? Math.floor(
          (rawDamage * (100 - state.player.firstHitDamageReductionPercent)) /
            100
        )
      : rawDamage;

    let nextState = state;

    if (getBuffStacks(nextState.player.buffs, "WARD") > 0 && finalDmg > 0) {
      return updatePlayer(nextState, (player) => ({
        ...player,
        buffs: consumeWard(player.buffs),
      }));
    }

    const sidheCloakActive = Boolean(
      nextState.relicFlags?.sidhe_cloak_available
    );
    if (
      sidheCloakActive &&
      sourceEnemy &&
      !sourceEnemy.isBoss &&
      finalDmg > 0
    ) {
      finalDmg = 0;
      nextState = {
        ...nextState,
        relicFlags: {
          ...(nextState.relicFlags ?? {}),
          sidhe_cloak_available: false,
        },
      };
    }

    const hpBefore = nextState.player.currentHp;
    // At diff 4+, a fraction of enemy attacks bypasses player block entirely.
    const penetrationFraction = sourceEnemy
      ? getDifficultyModifiers(nextState.difficultyLevel ?? 0)
          .blockPenetrationFraction
      : 0;
    const penetrationDmg = Math.floor(finalDmg * penetrationFraction);
    const normalDmg = finalDmg - penetrationDmg;
    const normalResult = applyDamage(nextState.player, normalDmg);
    const result = applyDirectDamage(normalResult, penetrationDmg);
    nextState = {
      ...updatePlayer(nextState, (p) => ({
        ...p,
        currentHp: result.currentHp,
        block: result.block,
      })),
      firstHitReductionUsed: canUseFirstHitReduction
        ? true
        : nextState.firstHitReductionUsed,
    };

    if (sourceEnemy && finalDmg > 0) {
      const reflectHitsLeft = Math.max(
        0,
        Math.floor(nextState.relicCounters?.tezca_reflect_hits_left ?? 0)
      );
      if (reflectHitsLeft > 0) {
        const reflected = applyDamage(sourceEnemy, 3);
        nextState = updateEnemy(nextState, sourceEnemy.instanceId, (enemy) => ({
          ...enemy,
          currentHp: reflected.currentHp,
          block: reflected.block,
        }));
        nextState = {
          ...nextState,
          relicCounters: {
            ...(nextState.relicCounters ?? {}),
            tezca_reflect_hits_left: reflectHitsLeft - 1,
          },
        };
      }
    }

    if (sourceEnemy && finalDmg > 0) {
      const hpLost = Math.max(0, hpBefore - result.currentHp);
      if (hpLost > 0 && nextState.relicFlags?.fenrir_fang_active) {
        const triggersUsed = Math.max(
          0,
          Math.floor(nextState.relicCounters?.turn_fenrir_triggers ?? 0)
        );
        if (triggersUsed < 3) {
          nextState = {
            ...nextState,
            player: {
              ...nextState.player,
              strength: nextState.player.strength + 1,
            },
            relicCounters: {
              ...(nextState.relicCounters ?? {}),
              turn_fenrir_triggers: triggersUsed + 1,
            },
          };
        }
      }

      const oakAvailable = Boolean(nextState.relicFlags?.oak_geas_available);
      if (
        oakAvailable &&
        result.currentHp > 0 &&
        result.currentHp <= Math.floor(nextState.player.maxHp * 0.4)
      ) {
        nextState = {
          ...nextState,
          player: {
            ...nextState.player,
            strength: nextState.player.strength + 2,
            block: nextState.player.block + 8,
          },
          relicFlags: {
            ...(nextState.relicFlags ?? {}),
            oak_geas_available: false,
          },
        };
      }
    }

    return sourceEnemy
      ? noteBrokenBlock(nextState, result, state.player.block)
      : nextState;
  }

  if (target === "all_enemies") {
    const enemyVulnerableMultiplier =
      state.relicModifiers?.enemyVulnerableDamageMultiplier ?? 1.5;
    let s = state;
    for (const enemy of state.enemies) {
      if (enemy.currentHp <= 0) continue;
      const finalDmg = applyChapterGuardianIncomingDamageModifier(
        enemy,
        calculateDamage(
          scaledBaseDamage,
          sourceStats,
          {
            buffs: enemy.buffs,
          },
          {
            vulnerableMultiplier: enemyVulnerableMultiplier,
          }
        ),
        source === "player" ? "player" : "other"
      );
      const quetzalModifiedDamage = modifyQuetzalcoatlIncomingDamage(
        s,
        enemy.instanceId,
        source,
        finalDmg
      );
      const modifiedDamage = modifyCernunnosIncomingDamage(
        s,
        enemy.instanceId,
        source,
        quetzalModifiedDamage
      );
      const result = applyDamage(enemy, modifiedDamage);
      s = updateEnemy(s, enemy.instanceId, (e) => ({
        ...e,
        currentHp: result.currentHp,
        block: result.block,
      }));
      s = registerFriendlyEnemyDamage(s, enemy, result, source);
      if (modifiedDamage > 0) {
        s = registerHydraDamage(s, enemy.instanceId, source);
        s = registerQuetzalcoatlDamage(s, enemy.instanceId, source);
        s = registerCernunnosDamage(s, enemy.instanceId, source);
        s = registerFenrirHuntHit(
          s,
          enemy.instanceId,
          getFenrirHuntSource(source)
        );
      }
    }
    return s;
  }

  if (typeof target === "object" && target.type === "enemy") {
    const enemyVulnerableMultiplier =
      state.relicModifiers?.enemyVulnerableDamageMultiplier ?? 1.5;
    const enemy = state.enemies.find((e) => e.instanceId === target.instanceId);
    if (!enemy || enemy.currentHp <= 0) return state;
    const finalDmg = applyChapterGuardianIncomingDamageModifier(
      enemy,
      calculateDamage(
        scaledBaseDamage,
        sourceStats,
        {
          buffs: enemy.buffs,
        },
        {
          vulnerableMultiplier: enemyVulnerableMultiplier,
        }
      ),
      source === "player" ? "player" : "other"
    );
    const quetzalModifiedDamage = modifyQuetzalcoatlIncomingDamage(
      state,
      target.instanceId,
      source,
      finalDmg
    );
    const cernunnosModifiedDamage = modifyCernunnosIncomingDamage(
      state,
      target.instanceId,
      source,
      quetzalModifiedDamage
    );
    const modifiedDamage =
      target.isArea || isEnemySource(source)
        ? cernunnosModifiedDamage
        : getDamageAfterHiding(state, enemy, cernunnosModifiedDamage);
    const result = applyDamage(enemy, modifiedDamage);
    let nextState = updateEnemy(state, target.instanceId, (e) => ({
      ...e,
      currentHp: result.currentHp,
      block: result.block,
    }));
    nextState = registerFriendlyEnemyDamage(nextState, enemy, result, source);
    if (modifiedDamage > 0) {
      nextState = registerHydraDamage(nextState, target.instanceId, source);
      nextState = registerQuetzalcoatlDamage(
        nextState,
        target.instanceId,
        source
      );
      nextState = registerCernunnosDamage(nextState, target.instanceId, source);
      nextState = registerFenrirHuntHit(
        nextState,
        target.instanceId,
        getFenrirHuntSource(source)
      );
    }
    return nextState;
  }

  if (target === "all_allies") {
    const enemyVulnerableMultiplier =
      state.relicModifiers?.enemyVulnerableDamageMultiplier ?? 1.5;
    let s = state;
    for (const ally of state.allies) {
      if (ally.currentHp <= 0) continue;
      const finalDmg = calculateDamage(
        scaledBaseDamage,
        sourceStats,
        {
          buffs: ally.buffs,
        },
        {
          vulnerableMultiplier: enemyVulnerableMultiplier,
        }
      );
      const result = applyDamage(ally, finalDmg);
      s = updateAlly(s, ally.instanceId, (a) => ({
        ...a,
        currentHp: result.currentHp,
        block: result.block,
      }));
    }
    return s;
  }

  if (typeof target === "object" && target.type === "ally") {
    const enemyVulnerableMultiplier =
      state.relicModifiers?.enemyVulnerableDamageMultiplier ?? 1.5;
    const ally = state.allies.find((a) => a.instanceId === target.instanceId);
    if (!ally || ally.currentHp <= 0) return state;
    const finalDmg = calculateDamage(
      scaledBaseDamage,
      sourceStats,
      {
        buffs: ally.buffs,
      },
      {
        vulnerableMultiplier: enemyVulnerableMultiplier,
      }
    );
    const result = applyDamage(ally, finalDmg);
    return updateAlly(state, target.instanceId, (a) => ({
      ...a,
      currentHp: result.currentHp,
      block: result.block,
    }));
  }

  return state;
}

function applyDirectDamageToTarget(
  state: CombatState,
  target: EffectTarget,
  baseDamage: number,
  source: EffectSource
): CombatState {
  if (target === "player" && isEnemySource(source)) {
    const guardian = getGuardian(state);
    if (guardian)
      return applyDirectDamageToTarget(
        spendGuard(state),
        { type: "ally", instanceId: guardian.instanceId },
        baseDamage,
        source
      );
  }

  const sourceStats = getSourceStats(state, source);
  const scaledBaseDamage =
    typeof source === "object" && source.type === "enemy"
      ? scaleEnemyDamage(baseDamage, state.enemyDamageScale)
      : baseDamage;

  if (target === "player") {
    const sourceEnemy =
      typeof source === "object" && source.type === "enemy"
        ? state.enemies.find((enemy) => enemy.instanceId === source.instanceId)
        : null;
    const playerVulnerableMultiplier =
      state.relicModifiers?.playerVulnerableDamageMultiplier ?? 1.5;
    const rawDamage = calculateDamage(
      scaledBaseDamage,
      sourceStats,
      {
        buffs: state.player.buffs,
      },
      {
        vulnerableMultiplier: playerVulnerableMultiplier,
      }
    );
    const canUseFirstHitReduction =
      typeof source === "object" &&
      source.type === "enemy" &&
      !state.firstHitReductionUsed &&
      state.player.firstHitDamageReductionPercent > 0 &&
      rawDamage > 0;
    let finalDmg = canUseFirstHitReduction
      ? Math.floor(
          (rawDamage * (100 - state.player.firstHitDamageReductionPercent)) /
            100
        )
      : rawDamage;

    let nextState = state;

    if (getBuffStacks(nextState.player.buffs, "WARD") > 0 && finalDmg > 0) {
      return updatePlayer(nextState, (player) => ({
        ...player,
        buffs: consumeWard(player.buffs),
      }));
    }

    const sidheCloakActive = Boolean(
      nextState.relicFlags?.sidhe_cloak_available
    );
    if (
      sidheCloakActive &&
      sourceEnemy &&
      !sourceEnemy.isBoss &&
      finalDmg > 0
    ) {
      finalDmg = 0;
      nextState = {
        ...nextState,
        relicFlags: {
          ...(nextState.relicFlags ?? {}),
          sidhe_cloak_available: false,
        },
      };
    }

    const hpBefore = nextState.player.currentHp;
    const result = applyDirectDamage(nextState.player, finalDmg);
    nextState = {
      ...updatePlayer(nextState, (p) => ({
        ...p,
        currentHp: result.currentHp,
        block: result.block,
      })),
      firstHitReductionUsed: canUseFirstHitReduction
        ? true
        : nextState.firstHitReductionUsed,
    };

    if (sourceEnemy && finalDmg > 0) {
      const reflectHitsLeft = Math.max(
        0,
        Math.floor(nextState.relicCounters?.tezca_reflect_hits_left ?? 0)
      );
      if (reflectHitsLeft > 0) {
        const reflected = applyDamage(sourceEnemy, 3);
        nextState = updateEnemy(nextState, sourceEnemy.instanceId, (enemy) => ({
          ...enemy,
          currentHp: reflected.currentHp,
          block: reflected.block,
        }));
        nextState = {
          ...nextState,
          relicCounters: {
            ...(nextState.relicCounters ?? {}),
            tezca_reflect_hits_left: reflectHitsLeft - 1,
          },
        };
      }
    }

    if (sourceEnemy && finalDmg > 0) {
      const hpLost = Math.max(0, hpBefore - result.currentHp);
      if (hpLost > 0 && nextState.relicFlags?.fenrir_fang_active) {
        const triggersUsed = Math.max(
          0,
          Math.floor(nextState.relicCounters?.turn_fenrir_triggers ?? 0)
        );
        if (triggersUsed < 3) {
          nextState = {
            ...nextState,
            player: {
              ...nextState.player,
              strength: nextState.player.strength + 1,
            },
            relicCounters: {
              ...(nextState.relicCounters ?? {}),
              turn_fenrir_triggers: triggersUsed + 1,
            },
          };
        }
      }

      const oakAvailable = Boolean(nextState.relicFlags?.oak_geas_available);
      if (
        oakAvailable &&
        result.currentHp > 0 &&
        result.currentHp <= Math.floor(nextState.player.maxHp * 0.4)
      ) {
        nextState = {
          ...nextState,
          player: {
            ...nextState.player,
            strength: nextState.player.strength + 2,
            block: nextState.player.block + 8,
          },
          relicFlags: {
            ...(nextState.relicFlags ?? {}),
            oak_geas_available: false,
          },
        };
      }
    }

    return nextState;
  }

  if (target === "all_enemies") {
    const enemyVulnerableMultiplier =
      state.relicModifiers?.enemyVulnerableDamageMultiplier ?? 1.5;
    let s = state;
    for (const enemy of state.enemies) {
      if (enemy.currentHp <= 0) continue;
      const finalDmg = applyChapterGuardianIncomingDamageModifier(
        enemy,
        calculateDamage(
          scaledBaseDamage,
          sourceStats,
          {
            buffs: enemy.buffs,
          },
          {
            vulnerableMultiplier: enemyVulnerableMultiplier,
          }
        ),
        source === "player" ? "player" : "other"
      );
      const quetzalModifiedDamage = modifyQuetzalcoatlIncomingDamage(
        s,
        enemy.instanceId,
        source,
        finalDmg
      );
      const modifiedDamage = modifyCernunnosIncomingDamage(
        s,
        enemy.instanceId,
        source,
        quetzalModifiedDamage
      );
      const result = applyDirectDamage(enemy, modifiedDamage);
      s = updateEnemy(s, enemy.instanceId, (e) => ({
        ...e,
        currentHp: result.currentHp,
        block: result.block,
      }));
      s = registerFriendlyEnemyDamage(s, enemy, result, source);
      if (modifiedDamage > 0) {
        s = registerHydraDamage(s, enemy.instanceId, source);
        s = registerQuetzalcoatlDamage(s, enemy.instanceId, source);
        s = registerCernunnosDamage(s, enemy.instanceId, source);
        s = registerFenrirHuntHit(
          s,
          enemy.instanceId,
          getFenrirHuntSource(source)
        );
      }
    }
    return s;
  }

  if (typeof target === "object" && target.type === "enemy") {
    const enemyVulnerableMultiplier =
      state.relicModifiers?.enemyVulnerableDamageMultiplier ?? 1.5;
    const enemy = state.enemies.find((e) => e.instanceId === target.instanceId);
    if (!enemy || enemy.currentHp <= 0) return state;
    const finalDmg = applyChapterGuardianIncomingDamageModifier(
      enemy,
      calculateDamage(
        scaledBaseDamage,
        sourceStats,
        {
          buffs: enemy.buffs,
        },
        {
          vulnerableMultiplier: enemyVulnerableMultiplier,
        }
      ),
      source === "player" ? "player" : "other"
    );
    const quetzalModifiedDamage = modifyQuetzalcoatlIncomingDamage(
      state,
      target.instanceId,
      source,
      finalDmg
    );
    const cernunnosModifiedDamage = modifyCernunnosIncomingDamage(
      state,
      target.instanceId,
      source,
      quetzalModifiedDamage
    );
    const modifiedDamage =
      target.isArea || isEnemySource(source)
        ? cernunnosModifiedDamage
        : getDamageAfterHiding(state, enemy, cernunnosModifiedDamage);
    const result = applyDirectDamage(enemy, modifiedDamage);
    let nextState = updateEnemy(state, target.instanceId, (e) => ({
      ...e,
      currentHp: result.currentHp,
      block: result.block,
    }));
    nextState = registerFriendlyEnemyDamage(nextState, enemy, result, source);
    if (modifiedDamage > 0) {
      nextState = registerHydraDamage(nextState, target.instanceId, source);
      nextState = registerQuetzalcoatlDamage(
        nextState,
        target.instanceId,
        source
      );
      nextState = registerCernunnosDamage(nextState, target.instanceId, source);
      nextState = registerFenrirHuntHit(
        nextState,
        target.instanceId,
        getFenrirHuntSource(source)
      );
    }
    return nextState;
  }

  if (target === "all_allies") {
    let s = state;
    for (const ally of state.allies) {
      if (ally.currentHp <= 0) continue;
      const finalDmg = calculateDamage(scaledBaseDamage, sourceStats, {
        buffs: ally.buffs,
      });
      const result = applyDirectDamage(ally, finalDmg);
      s = updateAlly(s, ally.instanceId, (a) => ({
        ...a,
        currentHp: result.currentHp,
        block: result.block,
      }));
    }
    return s;
  }

  if (typeof target === "object" && target.type === "ally") {
    const ally = state.allies.find((a) => a.instanceId === target.instanceId);
    if (!ally || ally.currentHp <= 0) return state;
    const finalDmg = calculateDamage(scaledBaseDamage, sourceStats, {
      buffs: ally.buffs,
    });
    const result = applyDirectDamage(ally, finalDmg);
    return updateAlly(state, target.instanceId, (a) => ({
      ...a,
      currentHp: result.currentHp,
      block: result.block,
    }));
  }

  return state;
}

function applyDamagePerTargetBlockToTarget(
  state: CombatState,
  target: EffectTarget,
  divisor: number,
  source: EffectSource
): CombatState {
  const safeDivisor = Math.max(1, Math.floor(divisor));

  if (target === "player") {
    return applyDirectDamageToTarget(
      state,
      target,
      computeDamageFromTargetBlock(state.player.block, safeDivisor),
      source
    );
  }

  if (target === "all_enemies") {
    let current = state;
    for (const enemy of state.enemies) {
      if (enemy.currentHp <= 0) continue;
      current = applyDirectDamageToTarget(
        current,
        { type: "enemy", instanceId: enemy.instanceId, isArea: true },
        computeDamageFromTargetBlock(enemy.block, safeDivisor),
        source
      );
    }
    return current;
  }

  if (typeof target === "object" && target.type === "enemy") {
    const enemy = state.enemies.find(
      (entry) => entry.instanceId === target.instanceId
    );
    if (!enemy || enemy.currentHp <= 0) return state;
    return applyDirectDamageToTarget(
      state,
      target,
      computeDamageFromTargetBlock(enemy.block, safeDivisor),
      source
    );
  }

  if (target === "all_allies") {
    let current = state;
    for (const ally of state.allies) {
      if (ally.currentHp <= 0) continue;
      current = applyDirectDamageToTarget(
        current,
        { type: "ally", instanceId: ally.instanceId },
        computeDamageFromTargetBlock(ally.block, safeDivisor),
        source
      );
    }
    return current;
  }

  if (typeof target === "object" && target.type === "ally") {
    const ally = state.allies.find(
      (entry) => entry.instanceId === target.instanceId
    );
    if (!ally || ally.currentHp <= 0) return state;
    return applyDirectDamageToTarget(
      state,
      target,
      computeDamageFromTargetBlock(ally.block, safeDivisor),
      source
    );
  }

  return state;
}

export function applyBlockToTarget(
  state: CombatState,
  target: EffectTarget,
  amount: number,
  focus: number,
  source?: EffectSource
): CombatState {
  if (target === "player") {
    if (getBuffStacks(state.player.buffs, "STONEBOUND") > 0) {
      return state;
    }
    const nextState = updatePlayer(state, (p) => ({
      ...p,
      block: applyBlock(p.block, amount, focus),
    }));
    if (source === "player") {
      const gainedBlock = Math.max(
        0,
        nextState.player.block - state.player.block
      );
      return registerBossBlockGain(nextState, gainedBlock);
    }
    return nextState;
  }

  if (typeof target === "object" && target.type === "enemy") {
    return updateEnemy(state, target.instanceId, (e) => ({
      ...e,
      block: applyBlock(e.block, amount, 0),
    }));
  }

  if (target === "all_allies") {
    let s = state;
    let gainedBlockTotal = 0;
    for (const ally of state.allies) {
      if (ally.currentHp <= 0) continue;
      if (getBuffStacks(ally.buffs, "STONEBOUND") > 0) continue;
      const nextBlock = applyBlock(ally.block, amount, 0);
      gainedBlockTotal += Math.max(0, nextBlock - ally.block);
      s = updateAlly(s, ally.instanceId, (a) => ({
        ...a,
        block: nextBlock,
      }));
    }
    return source === "player"
      ? registerOsirisBlockGain(s, gainedBlockTotal)
      : s;
  }

  if (typeof target === "object" && target.type === "ally") {
    const ally = state.allies.find(
      (entry) => entry.instanceId === target.instanceId
    );
    if (!ally) return state;
    if (getBuffStacks(ally?.buffs ?? [], "STONEBOUND") > 0) {
      return state;
    }
    const nextBlock = applyBlock(ally.block, amount, 0);
    const nextState = updateAlly(state, target.instanceId, (a) => ({
      ...a,
      block: nextBlock,
    }));
    return source === "player"
      ? registerOsirisBlockGain(nextState, Math.max(0, nextBlock - ally.block))
      : nextState;
  }

  return state;
}

function applyHealToTarget(
  state: CombatState,
  target: EffectTarget,
  amount: number
): CombatState {
  if (target === "player") {
    return updatePlayer(state, (p) => ({
      ...p,
      currentHp: Math.min(p.maxHp, p.currentHp + amount),
    }));
  }

  if (target === "all_allies") {
    let s = state;
    for (const ally of state.allies) {
      if (ally.currentHp <= 0) continue;
      s = updateAlly(s, ally.instanceId, (a) => ({
        ...a,
        currentHp: Math.min(a.maxHp, a.currentHp + amount),
      }));
    }
    return s;
  }

  if (typeof target === "object" && target.type === "ally") {
    return updateAlly(state, target.instanceId, (a) => ({
      ...a,
      currentHp: Math.min(a.maxHp, a.currentHp + amount),
    }));
  }

  if (typeof target === "object" && target.type === "enemy") {
    return updateEnemy(state, target.instanceId, (enemy) => ({
      ...enemy,
      currentHp: Math.min(enemy.maxHp, enemy.currentHp + amount),
    }));
  }

  return state;
}

function multiplyDots(
  state: CombatState,
  target: EffectTarget,
  multiplier: number,
  types: readonly string[]
): CombatState {
  const factor = Math.max(1, Math.floor(multiplier));
  if (factor <= 1) return state;

  const scaleBuffs = <
    T extends { type: string; stacks: number; duration?: number },
  >(
    buffs: T[]
  ): T[] =>
    buffs.map((buff) =>
      types.includes(buff.type)
        ? ({ ...buff, stacks: Math.max(1, buff.stacks * factor) } as T)
        : buff
    );

  if (target === "all_enemies") {
    let current = state;
    for (const enemy of state.enemies) {
      if (enemy.currentHp <= 0) continue;
      current = updateEnemy(current, enemy.instanceId, (e) => ({
        ...e,
        buffs: scaleBuffs(e.buffs),
      }));
    }
    return current;
  }

  if (typeof target === "object" && target.type === "enemy") {
    return updateEnemy(state, target.instanceId, (enemy) => ({
      ...enemy,
      buffs: scaleBuffs(enemy.buffs),
    }));
  }

  return state;
}

function applyDamagePerDebuffToTarget(
  state: CombatState,
  target: EffectTarget,
  buff: Effect["buff"],
  perStackDamage: number,
  source: EffectSource
): CombatState {
  if (!buff || perStackDamage <= 0) return state;

  if (target === "player") {
    const stacks = getBuffStacks(state.player.buffs, buff);
    if (stacks <= 0) return state;
    return applyDamageToTarget(state, target, stacks * perStackDamage, source);
  }

  if (target === "all_enemies") {
    let current = state;
    for (const enemy of state.enemies) {
      if (enemy.currentHp <= 0) continue;
      const stacks = getBuffStacks(enemy.buffs, buff);
      if (stacks <= 0) continue;
      current = applyDamageToTarget(
        current,
        { type: "enemy", instanceId: enemy.instanceId, isArea: true },
        stacks * perStackDamage,
        source
      );
    }
    return current;
  }

  if (target === "all_allies") {
    let current = state;
    for (const ally of state.allies) {
      if (ally.currentHp <= 0) continue;
      const stacks = getBuffStacks(ally.buffs, buff);
      if (stacks <= 0) continue;
      current = applyDamageToTarget(
        current,
        { type: "ally", instanceId: ally.instanceId },
        stacks * perStackDamage,
        source
      );
    }
    return current;
  }

  if (typeof target === "object" && target.type === "enemy") {
    const enemy = state.enemies.find((e) => e.instanceId === target.instanceId);
    const stacks = getBuffStacks(enemy?.buffs ?? [], buff);
    if (stacks <= 0) return state;
    return applyDamageToTarget(state, target, stacks * perStackDamage, source);
  }

  if (typeof target === "object" && target.type === "ally") {
    const ally = state.allies.find((a) => a.instanceId === target.instanceId);
    const stacks = getBuffStacks(ally?.buffs ?? [], buff);
    if (stacks <= 0) return state;
    return applyDamageToTarget(state, target, stacks * perStackDamage, source);
  }

  return state;
}

function applyDamageIfTargetHasDebuffToTarget(
  state: CombatState,
  target: EffectTarget,
  buff: Effect["buff"],
  damage: number,
  source: EffectSource
): CombatState {
  if (!buff || damage <= 0) return state;

  if (target === "player") {
    return getBuffStacks(state.player.buffs, buff) > 0
      ? applyDamageToTarget(state, target, damage, source)
      : state;
  }

  if (typeof target === "object" && target.type === "enemy") {
    const enemy = state.enemies.find(
      (entry) => entry.instanceId === target.instanceId
    );
    return getBuffStacks(enemy?.buffs ?? [], buff) > 0
      ? applyDamageToTarget(state, target, damage, source)
      : state;
  }

  if (typeof target === "object" && target.type === "ally") {
    const ally = state.allies.find(
      (entry) => entry.instanceId === target.instanceId
    );
    return getBuffStacks(ally?.buffs ?? [], buff) > 0
      ? applyDamageToTarget(state, target, damage, source)
      : state;
  }

  return state;
}

function applyDamagePerThisCardPlayedToTarget(
  state: CombatState,
  target: EffectTarget,
  perPlayDamage: number,
  ctx: EffectContext,
  source: EffectSource
): CombatState {
  if (perPlayDamage <= 0 || !ctx.sourceCardInstanceId) return state;
  const sourceCard = state.hand.find(
    (card) => card.instanceId === ctx.sourceCardInstanceId
  );
  if (!sourceCard) return state;
  const playCount = Math.max(
    0,
    Math.floor(
      state.relicCounters?.[`card_play_count:${sourceCard.definitionId}`] ?? 0
    )
  );
  if (playCount <= 0) return state;
  return applyDamageToTarget(state, target, playCount * perPlayDamage, source);
}

/** Ink a card burns counts as spent, for relics and for bosses. */
function registerInkLost(state: CombatState, amount: number): CombatState {
  return registerBossInkSpent(
    applyRelicsOnInkSpent(
      amount > 0 ? addFightCounter(state, INK_BURNT, amount) : state,
      amount
    ),
    amount
  );
}

function applyDamagePerCurrentInkToTarget(
  state: CombatState,
  target: EffectTarget,
  perInkDamage: number,
  source: EffectSource
): CombatState {
  const currentInk = Math.max(0, state.player.inkCurrent);
  let nextState = state;

  if (currentInk > 0 && perInkDamage > 0) {
    nextState = applyDamageToTarget(
      nextState,
      target,
      currentInk * perInkDamage,
      source
    );
  }

  return registerInkLost(
    updatePlayer(nextState, (player) => ({
      ...player,
      inkCurrent: 0,
    })),
    currentInk
  );
}

function applyDamagePerClogInDiscardToTarget(
  state: CombatState,
  target: EffectTarget,
  perCardDamage: number,
  source: EffectSource
): CombatState {
  const clogCount = state.discardPile.reduce(
    (sum, card) => sum + (isClogCardDefinitionId(card.definitionId) ? 1 : 0),
    0
  );
  if (clogCount <= 0 || perCardDamage <= 0) return state;
  return applyDamageToTarget(state, target, clogCount * perCardDamage, source);
}

function applyDamagePerExhaustedCardToTarget(
  state: CombatState,
  target: EffectTarget,
  perCardDamage: number,
  source: EffectSource
): CombatState {
  const exhaustedCount = Math.max(0, state.exhaustPile.length);
  if (exhaustedCount <= 0 || perCardDamage <= 0) return state;
  return applyDamageToTarget(
    state,
    target,
    exhaustedCount * perCardDamage,
    source
  );
}

function applyDamagePerDrawnThisTurnToTarget(
  state: CombatState,
  target: EffectTarget,
  perCardDamage: number,
  source: EffectSource
): CombatState {
  const drawnCount = Math.max(
    0,
    Math.floor(state.relicCounters?.turn_drawn_count ?? 0)
  );
  if (drawnCount <= 0 || perCardDamage <= 0) return state;
  return applyDamageToTarget(state, target, drawnCount * perCardDamage, source);
}

function applyBlockPerCurrentInkToTarget(
  state: CombatState,
  target: EffectTarget,
  perInkBlock: number,
  source?: EffectSource
): CombatState {
  const currentInk = Math.max(0, state.player.inkCurrent);
  let nextState = state;

  if (currentInk > 0 && perInkBlock > 0) {
    nextState = applyBlockToTarget(
      nextState,
      target,
      currentInk * perInkBlock,
      nextState.player.focus,
      source
    );
  }

  return registerInkLost(
    updatePlayer(nextState, (player) => ({
      ...player,
      inkCurrent: 0,
    })),
    currentInk
  );
}

function applyBlockPerExhaustedCardToTarget(
  state: CombatState,
  target: EffectTarget,
  perCardBlock: number,
  source?: EffectSource
): CombatState {
  const exhaustedCount = Math.max(0, state.exhaustPile.length);
  if (exhaustedCount <= 0 || perCardBlock <= 0) return state;
  return applyBlockToTarget(
    state,
    target,
    exhaustedCount * perCardBlock,
    state.player.focus,
    source
  );
}

function getOpposingDebuffStacks(
  state: CombatState,
  source: EffectSource,
  buff: Effect["buff"]
): number {
  if (!buff) return 0;

  if (source === "player" || source.type === "ally") {
    return state.enemies.reduce((sum, enemy) => {
      if (enemy.currentHp <= 0) return sum;
      return sum + getBuffStacks(enemy.buffs, buff);
    }, 0);
  }

  let total = getBuffStacks(state.player.buffs, buff);
  for (const ally of state.allies) {
    if (ally.currentHp <= 0) continue;
    total += getBuffStacks(ally.buffs, buff);
  }
  return total;
}

function applyBuffPerDebuffToFriendlyTarget(
  state: CombatState,
  target: EffectTarget,
  source: EffectSource,
  appliedBuff: Effect["buff"],
  scalingBuff: Effect["scalingBuff"],
  perStackValue: number
): CombatState {
  if (!appliedBuff || !scalingBuff || perStackValue <= 0) return state;

  const totalStacks = getOpposingDebuffStacks(state, source, scalingBuff);
  if (totalStacks <= 0) return state;

  const buffTarget = getFriendlySupportTarget(source, target);
  const appliedValue = totalStacks * perStackValue;

  if (buffTarget === "player") {
    return updatePlayer(state, (player) => ({
      ...player,
      strength:
        appliedBuff === "STRENGTH"
          ? player.strength + appliedValue
          : player.strength,
      focus:
        appliedBuff === "FOCUS" ? player.focus + appliedValue : player.focus,
      buffs:
        appliedBuff === "STRENGTH" || appliedBuff === "FOCUS"
          ? player.buffs
          : applyBuff(player.buffs, appliedBuff, appliedValue),
    }));
  }

  if (buffTarget === "all_allies") {
    let current = state;
    current = updatePlayer(current, (player) => ({
      ...player,
      buffs: applyBuff(player.buffs, appliedBuff, appliedValue),
    }));
    for (const ally of current.allies) {
      if (ally.currentHp <= 0) continue;
      current = updateAlly(current, ally.instanceId, (entity) => ({
        ...entity,
        buffs: applyBuff(entity.buffs, appliedBuff, appliedValue),
      }));
    }
    return current;
  }

  if (typeof buffTarget === "object" && buffTarget.type === "ally") {
    return updateAlly(state, buffTarget.instanceId, (ally) => ({
      ...ally,
      buffs: applyBuff(ally.buffs, appliedBuff, appliedValue),
    }));
  }

  if (typeof buffTarget === "object" && buffTarget.type === "enemy") {
    return updateEnemy(state, buffTarget.instanceId, (enemy) => ({
      ...enemy,
      buffs: applyBuff(enemy.buffs, appliedBuff, appliedValue),
    }));
  }

  return state;
}

function applyBuffPerExhaustedCardToFriendlyTarget(
  state: CombatState,
  target: EffectTarget,
  source: EffectSource,
  appliedBuff: Effect["buff"],
  perCardValue: number
): CombatState {
  if (!appliedBuff || perCardValue <= 0) return state;

  const exhaustedCount = Math.max(0, state.exhaustPile.length);
  if (exhaustedCount <= 0) return state;

  const buffTarget = getFriendlySupportTarget(source, target);
  const appliedValue = exhaustedCount * perCardValue;

  if (buffTarget === "player") {
    return updatePlayer(state, (player) => ({
      ...player,
      strength:
        appliedBuff === "STRENGTH"
          ? player.strength + appliedValue
          : player.strength,
      focus:
        appliedBuff === "FOCUS" ? player.focus + appliedValue : player.focus,
      buffs:
        appliedBuff === "STRENGTH" || appliedBuff === "FOCUS"
          ? player.buffs
          : applyBuff(player.buffs, appliedBuff, appliedValue),
    }));
  }

  if (buffTarget === "all_allies") {
    let current = state;
    current = updatePlayer(current, (player) => ({
      ...player,
      buffs: applyBuff(player.buffs, appliedBuff, appliedValue),
    }));
    for (const ally of current.allies) {
      if (ally.currentHp <= 0) continue;
      current = updateAlly(current, ally.instanceId, (entity) => ({
        ...entity,
        buffs: applyBuff(entity.buffs, appliedBuff, appliedValue),
      }));
    }
    return current;
  }

  if (typeof buffTarget === "object" && buffTarget.type === "ally") {
    return updateAlly(state, buffTarget.instanceId, (ally) => ({
      ...ally,
      buffs: applyBuff(ally.buffs, appliedBuff, appliedValue),
    }));
  }

  if (typeof buffTarget === "object" && buffTarget.type === "enemy") {
    return updateEnemy(state, buffTarget.instanceId, (enemy) => ({
      ...enemy,
      buffs: applyBuff(enemy.buffs, appliedBuff, appliedValue),
    }));
  }

  return state;
}

function moveRandomNonClogDiscardToHand(
  state: CombatState,
  count: number,
  rng: RNG,
  cardDefs?: Map<string, CardDefinition>
): CombatState {
  if (count <= 0 || state.discardPile.length === 0) return state;

  let current = state;
  let remaining = Math.max(0, Math.floor(count));

  while (remaining > 0) {
    // Two cards taking each other back could be played forever.
    const eligible = current.discardPile.filter(
      (card) =>
        !isClogCardDefinitionId(card.definitionId) &&
        !takesCardBack(card, cardDefs?.get(card.definitionId))
    );
    if (eligible.length === 0) break;
    const picked = rng.pick(eligible);
    current = moveFromDiscardToHand(current, picked.instanceId);
    remaining--;
  }

  return synchronizeBossStates(current);
}

/**
 * Freeze up to `count` playable cards in hand (never a Status or a Curse). Any remainder (hand too small,
 * e.g. when applied during the enemy turn after the hand was discarded) carries
 * over to the next draws via `freezeNextDrawsRemaining`.
 */
export function freezeCardsInHand(
  state: CombatState,
  count: number
): CombatState {
  if (count <= 0) return state;
  const alreadyFrozen = new Set(
    state.playerDisruption?.frozenHandCardIds ?? []
  );
  const toFreeze = state.hand
    .filter(
      (c) =>
        !alreadyFrozen.has(c.instanceId) &&
        !isClogCardDefinitionId(c.definitionId)
    )
    .slice(0, count)
    .map((c) => c.instanceId);
  if (toFreeze.length === 0) {
    return {
      ...state,
      playerDisruption: {
        ...state.playerDisruption,
        freezeNextDrawsRemaining:
          (state.playerDisruption.freezeNextDrawsRemaining ?? 0) + count,
      },
    };
  }

  return {
    ...state,
    playerDisruption: {
      ...state.playerDisruption,
      frozenHandCardIds: [...alreadyFrozen, ...toFreeze],
      freezeNextDrawsRemaining:
        (state.playerDisruption.freezeNextDrawsRemaining ?? 0) +
        (count - toFreeze.length),
    },
  };
}

/** Cosmic Archive: Block and Focus for the first card archived in a turn. */
function rewardArchive(state: CombatState): CombatState {
  const block = getLastingPower(state, "ARCHIVE_REWARD");
  if (block <= 0) return state;
  const { state: counted, uses } = takePowerUses(state, "ARCHIVE_REWARD", 1, 1);
  if (uses === 0) return state;
  return updatePlayer(
    applyBlockToTarget(counted, "player", block, 0, "player"),
    (player) => ({ ...player, focus: player.focus + 1 })
  );
}

export function forceDiscardRandom(
  state: CombatState,
  count: number,
  rng: RNG,
  ctx?: EffectContext
): CombatState {
  if (count <= 0 || state.hand.length === 0) return state;
  let current = {
    ...state,
    hand: [...state.hand],
    discardPile: [...state.discardPile],
  };
  let remaining = Math.min(count, current.hand.length);
  while (remaining > 0) {
    // The card being played is still in hand: it is not a card to discard.
    const candidates = current.hand.filter(
      (card) => card.instanceId !== ctx?.sourceCardInstanceId
    );
    if (candidates.length === 0) break;
    const card = rng.pick(candidates);
    current.hand.splice(current.hand.indexOf(card), 1);
    current.discardPile.push(card);
    const frozen = new Set(current.playerDisruption?.frozenHandCardIds ?? []);
    frozen.delete(card.instanceId);
    current = {
      ...current,
      playerDisruption: {
        ...current.playerDisruption,
        frozenHandCardIds: [...frozen],
      },
    };
    const def = ctx?.cardDefs?.get(card.definitionId);
    const upgrade =
      def && card.upgraded
        ? getCardUpgrade(def, card.upgradeBranch ?? "A")
        : null;
    const onRandomDiscardEffects =
      upgrade?.onRandomDiscardEffects ?? def?.onRandomDiscardEffects ?? [];
    if (onRandomDiscardEffects.length > 0) {
      current = resolveEffects(
        current,
        onRandomDiscardEffects,
        {
          source: "player",
          target: "player",
          drawReason: `RANDOM_DISCARD:${card.definitionId}`,
          cardDefs: ctx?.cardDefs,
        },
        rng
      );
    }
    const damage = getLastingPower(current, "DAMAGE_ON_RANDOM_DISCARD");
    const targets = current.enemies.filter(({ currentHp }) => currentHp > 0);
    if (damage > 0 && targets.length > 0)
      current = {
        ...damageEnemy(current, rng.pick(targets).instanceId, damage),
        hand: [...current.hand],
        discardPile: [...current.discardPile],
      };
    remaining--;
  }
  return current;
}

export function resolveEffect(
  state: CombatState,
  effect: Effect,
  ctx: EffectContext,
  rng: RNG
): CombatState {
  const next = keepAllyStanding(
    state,
    resolveEffectInternal(state, effect, ctx, rng)
  );
  return collectCombatFeedback(
    state,
    next,
    ctx.source === "player" ? "player" : ctx.source.instanceId
  );
}

function resolveEffectInternal(
  state: CombatState,
  effect: Effect,
  ctx: EffectContext,
  rng: RNG
): CombatState {
  const sourceStats = getSourceStats(state, ctx.source);
  if (isLastingPower(effect.type))
    return addLastingPower(state, effect.type, effect.value);
  if (isPillarEffect(effect.type))
    return resolvePillarEffect(state, { ...effect, type: effect.type }, ctx);
  if (isIdentityEffect(effect.type))
    return resolveIdentityEffect(
      state,
      { ...effect, type: effect.type },
      ctx,
      rng
    );

  switch (effect.type) {
    case "DAMAGE":
      // HP the hero pays with a card: nothing raises, lowers or blocks them.
      if (ctx.source === "player" && ctx.target === "player")
        return updatePlayer(state, (player) => ({
          ...player,
          currentHp: player.currentHp - effect.value,
        }));
      return applyDamageToTarget(state, ctx.target, effect.value, ctx.source);

    case "DAMAGE_PER_TARGET_BLOCK":
      return applyDamagePerTargetBlockToTarget(
        state,
        ctx.target,
        effect.value,
        ctx.source
      );

    case "DAMAGE_EQUAL_BLOCK": {
      const blockValue = Math.max(0, state.player.block);
      const multiplier = Math.max(1, Math.floor(effect.value));
      return applyDamageToTarget(
        state,
        ctx.target,
        blockValue * multiplier,
        ctx.source
      );
    }

    case "BLOCK":
      // Player-origin block uses the chosen target (player or ally).
      if (ctx.source === "player") {
        const supportTarget = getFriendlySupportTarget(ctx.source, ctx.target);
        // A card that protects the whole side also protects the hero.
        const protectedState =
          supportTarget === "all_allies"
            ? applyBlockToTarget(
                state,
                "player",
                effect.value,
                sourceStats.focus,
                ctx.source
              )
            : state;
        return applyBlockToTarget(
          protectedState,
          supportTarget,
          effect.value,
          sourceStats.focus,
          ctx.source
        );
      }
      if (typeof ctx.source === "object" && ctx.source.type === "enemy") {
        return applyBlockToTarget(
          state,
          getFriendlySupportTarget(ctx.source, ctx.target),
          effect.value,
          0,
          ctx.source
        );
      }
      if (typeof ctx.source === "object" && ctx.source.type === "ally") {
        return applyBlockToTarget(
          state,
          getFriendlySupportTarget(ctx.source, ctx.target),
          effect.value,
          0,
          ctx.source
        );
      }
      return state;

    case "HEAL": {
      const target = getFriendlySupportTarget(ctx.source, ctx.target);
      const healed = applyHealToTarget(state, target, effect.value);
      // Only a card being played: potions and powers do not count.
      return target === "player" && ctx.sourceCardInstanceId
        ? strikeWithHealing(healed, effect.value)
        : healed;
    }

    case "DRAW_CARDS":
      return drawCards(
        state,
        effect.value,
        rng,
        ctx.source === "player"
          ? "PLAYER"
          : typeof ctx.source === "object" && ctx.source.type === "ally"
            ? "SYSTEM"
            : "ENEMY",
        ctx.source === "player"
          ? (ctx.drawReason ?? "PLAYER_EFFECT_DRAW")
          : typeof ctx.source === "object" && ctx.source.type === "ally"
            ? (ctx.drawReason ?? "ALLY_EFFECT_DRAW")
            : (ctx.drawReason ?? "ENEMY_EFFECT_DRAW")
      );

    case "DRAW_IF_TARGET_HAS_DEBUFF": {
      const { target } = ctx;
      if (typeof target !== "object" || !effect.buff) return state;
      const enemy = state.enemies.find(
        ({ instanceId }) => instanceId === target.instanceId
      );
      return getBuffStacks(enemy?.buffs ?? [], effect.buff) >=
        (effect.threshold ?? 1)
        ? drawCards(
            state,
            effect.value,
            rng,
            "PLAYER",
            ctx.drawReason ?? "PLAYER_EFFECT_DRAW"
          )
        : state;
    }

    case "FREE_INKED_CARD":
    case "NEXT_INK_DISCOUNT":
    case "POISON_ON_WEAK_ATTACK":
    case "KEEP_BLOCK_NEXT_TURN":
      return addTurnBonus(state, effect.type, effect.value);

    case "ALLY_ACTS":
      return callAllyToAct(state, effect.value, rng);

    case "ALLY_GUARD":
      return getLivingAllies(state).length > 0
        ? addTurnBonus(state, "ALLY_GUARD", 1)
        : applyBlockToTarget(state, "player", effect.value, 0, "player");

    case "CALL_FAMILIAR":
      return callFamiliar(state, effect.value);

    case "SEND_ALLY_AWAY":
      return sendAllyAway(state, effect.value, rng);

    case "INK_STAIN": {
      const { target } = ctx;
      const ink = Math.max(0, state.player.inkCurrent);
      if (typeof target !== "object" || ink === 0) return state;
      return registerInkLost(
        updatePlayer(
          updateEnemy(state, target.instanceId, (enemy) =>
            stainEnemy(enemy, ink * effect.value, state.turnNumber)
          ),
          (player) => ({ ...player, inkCurrent: 0 })
        ),
        ink
      );
    }

    case "INK_DEBT":
      return borrowInk(state, effect.value);

    case "BLOCK_IF_NO_INK":
      return state.player.inkCurrent <= 0
        ? applyBlockToTarget(state, "player", effect.value, 0, ctx.source)
        : state;

    case "COIN_FLIP": {
      const { damage = 0, energy = 0 } = effect.otherwise ?? {};
      if (rng.next() < 0.5)
        return applyDamageToTarget(state, ctx.target, effect.value, ctx.source);
      return updatePlayer(
        applyDamageToTarget(state, ctx.target, damage, ctx.source),
        (player) => ({
          ...player,
          energyCurrent: player.energyCurrent + energy,
        })
      );
    }

    case "SAP_NEXT_ATTACK":
      return {
        ...state,
        enemies: state.enemies.map((enemy) =>
          enemy.currentHp > 0 &&
          getBuffStacks(enemy.buffs, "WEAK") > 0 &&
          getBuffStacks(enemy.buffs, "VULNERABLE") > 0
            ? sapNextAttack(enemy, effect.value)
            : enemy
        ),
      };

    case "DISCARD_CHOICE":
      return askForDiscard(state, effect.value, ctx.sourceCardInstanceId);

    case "RETURN_NEXT_TURN": {
      const { target, sourceCardInstanceId } = ctx;
      const survives =
        typeof target === "object" &&
        state.enemies.some(
          ({ instanceId, currentHp }) =>
            instanceId === target.instanceId && currentHp > 0
        );
      return survives && sourceCardInstanceId
        ? scheduleReturn(state, sourceCardInstanceId)
        : state;
    }

    case "KILL_REWARD":
      return hasEnemyDiedThisTurn(state)
        ? applyHealToTarget(
            updatePlayer(state, (player) => ({
              ...player,
              energyCurrent: player.energyCurrent + 1,
            })),
            "player",
            effect.value
          )
        : state;

    case "EXHAUST_CLOGS_IN_DISCARD": {
      const isClog = ({ definitionId }: { definitionId: string }) =>
        isClogCardDefinitionId(definitionId);
      return {
        ...state,
        discardPile: state.discardPile.filter((card) => !isClog(card)),
        exhaustPile: [
          ...state.exhaustPile,
          ...state.discardPile.filter(isClog),
        ],
      };
    }

    case "DOUBLE_POISON":
      return multiplyDots(state, ctx.target, effect.value, ["POISON"]);

    case "DOUBLE_DOT":
      return multiplyDots(state, ctx.target, effect.value, ["POISON", "BLEED"]);

    case "DAMAGE_PER_DEBUFF":
      return applyDamagePerDebuffToTarget(
        state,
        ctx.target,
        effect.buff,
        effect.value,
        ctx.source
      );

    case "DAMAGE_IF_TARGET_HAS_DEBUFF":
      return applyDamageIfTargetHasDebuffToTarget(
        state,
        ctx.target,
        effect.buff,
        effect.value,
        ctx.source
      );

    case "DAMAGE_IF_ATTACK_PLAYED":
      return getTurnCounter(state, "attacks") > 0
        ? applyDamageToTarget(state, ctx.target, effect.value, ctx.source)
        : state;

    case "DAMAGE_PER_CARD_IN_HAND": {
      const others = countOtherHandCards(state, ctx.sourceCardInstanceId);
      return others > 0
        ? applyDamageToTarget(
            state,
            ctx.target,
            others * effect.value,
            ctx.source
          )
        : state;
    }

    case "BLOCK_PER_CARD_PLAYED":
      return applyBlockToTarget(
        state,
        "player",
        countPlaysWithThisCard(state) * effect.value,
        sourceStats.focus,
        ctx.source
      );

    case "DAMAGE_WITHOUT_BLOCK":
      return state.player.block <= 0
        ? applyDamageToTarget(state, ctx.target, effect.value, ctx.source)
        : state;

    case "BLOCK_WITH_BLOCK":
      return state.player.block > 0
        ? applyBlockToTarget(
            state,
            "player",
            effect.value,
            sourceStats.focus,
            ctx.source
          )
        : state;

    case "STRENGTH_IF_ENEMY_DIED":
      return hasEnemyDiedThisTurn(state)
        ? updatePlayer(state, (player) => ({
            ...player,
            strength: player.strength + effect.value,
          }))
        : state;

    case "DAMAGE_PER_THIS_CARD_PLAYED":
      return applyDamagePerThisCardPlayedToTarget(
        state,
        ctx.target,
        effect.value,
        ctx,
        ctx.source
      );

    case "DAMAGE_PER_CURRENT_INK":
      return applyDamagePerCurrentInkToTarget(
        state,
        ctx.target,
        effect.value,
        ctx.source
      );

    case "DAMAGE_PER_CLOG_IN_DISCARD":
      return applyDamagePerClogInDiscardToTarget(
        state,
        ctx.target,
        effect.value,
        ctx.source
      );

    case "DAMAGE_PER_EXHAUSTED_CARD":
      return applyDamagePerExhaustedCardToTarget(
        state,
        ctx.target,
        effect.value,
        ctx.source
      );

    case "DAMAGE_PER_DRAWN_THIS_TURN":
      return applyDamagePerDrawnThisTurnToTarget(
        state,
        ctx.target,
        effect.value,
        ctx.source
      );

    case "BLOCK_PER_CURRENT_INK":
      return applyBlockPerCurrentInkToTarget(
        state,
        getFriendlySupportTarget(ctx.source, ctx.target),
        effect.value,
        ctx.source
      );

    case "GAIN_ENERGY":
      return updatePlayer(state, (p) => ({
        ...p,
        energyCurrent: p.energyCurrent + effect.value,
      }));

    case "GAIN_INK":
      return gainInk(state, effect.value);

    case "GAIN_STRENGTH": {
      if (getFriendlySupportTarget(ctx.source, ctx.target) !== "player") {
        return state;
      }
      return updatePlayer(state, (p) => ({
        ...p,
        strength: p.strength + effect.value,
      }));
    }

    case "GAIN_FOCUS": {
      if (getFriendlySupportTarget(ctx.source, ctx.target) !== "player") {
        return state;
      }
      return updatePlayer(state, (p) => ({
        ...p,
        focus: p.focus + effect.value,
      }));
    }

    case "APPLY_BUFF":
    case "APPLY_DEBUFF": {
      if (!effect.buff) return state;
      // A card can attack an enemy and grant a positive buff to its owner.
      // As with Block/Heal, positive player support follows the friendly target.
      // An enemy that strikes keeps the buff of its attack for itself too.
      const strikesHeroSide =
        typeof ctx.source === "object" &&
        ctx.source.type === "enemy" &&
        (ctx.target === "player" ||
          ctx.target === "all_allies" ||
          (typeof ctx.target === "object" && ctx.target.type === "ally"));
      if (
        effect.type === "APPLY_BUFF" &&
        (ctx.source === "player" || strikesHeroSide)
      ) {
        ctx = {
          ...ctx,
          target: getFriendlySupportTarget(ctx.source, ctx.target),
        };
      }
      const sourceEnemyId =
        typeof ctx.source === "object" && ctx.source.type === "enemy"
          ? ctx.source.instanceId
          : null;
      const sourceEnemy =
        sourceEnemyId != null
          ? state.enemies.find((e) => e.instanceId === sourceEnemyId)
          : null;
      const bossDebuffBonus =
        effect.type === "APPLY_DEBUFF" &&
        sourceEnemy?.isBoss &&
        ctx.target === "player"
          ? getBossDebuffBonus(state.difficultyLevel ?? 0)
          : 0;
      const effectValue = effect.value + bossDebuffBonus;
      const applyPoisonBurst = (
        nextState: CombatState,
        appliedPoison: number
      ) =>
        effect.type === "APPLY_DEBUFF" && effect.buff === "POISON"
          ? advancePlayerPoisonBurst(nextState, ctx.source, appliedPoison)
          : nextState;

      if (ctx.target === "player") {
        const nextState = updatePlayer(state, (p) => ({
          ...p,
          buffs: applyBuff(p.buffs, effect.buff!, effectValue, effect.duration),
        }));
        return applyPoisonBurst(nextState, effectValue);
      }

      if (ctx.target === "all_enemies") {
        let s = state;
        let appliedPoison = 0;
        for (const enemy of state.enemies) {
          if (enemy.currentHp <= 0) continue;
          appliedPoison += effectValue;
          s = updateEnemy(s, enemy.instanceId, (e) => ({
            ...e,
            buffs: applyBuff(
              e.buffs,
              effect.buff!,
              effectValue,
              effect.duration
            ),
          }));
        }
        return applyPoisonBurst(s, appliedPoison);
      }

      if (typeof ctx.target === "object" && ctx.target.type === "enemy") {
        const nextState = updateEnemy(state, ctx.target.instanceId, (e) => ({
          ...e,
          buffs: applyBuff(e.buffs, effect.buff!, effectValue, effect.duration),
        }));
        return applyPoisonBurst(nextState, effectValue);
      }

      if (ctx.target === "all_allies") {
        let s = state;
        for (const ally of state.allies) {
          if (ally.currentHp <= 0) continue;
          s = updateAlly(s, ally.instanceId, (a) => ({
            ...a,
            buffs: applyBuff(
              a.buffs,
              effect.buff!,
              effectValue,
              effect.duration
            ),
          }));
        }
        return applyPoisonBurst(s, 0);
      }

      if (typeof ctx.target === "object" && ctx.target.type === "ally") {
        const nextState = updateAlly(state, ctx.target.instanceId, (a) => ({
          ...a,
          buffs: applyBuff(a.buffs, effect.buff!, effectValue, effect.duration),
        }));
        return applyPoisonBurst(nextState, 0);
      }

      return state;
    }

    case "BLOCK_PER_DEBUFF": {
      const totalStacks = getOpposingDebuffStacks(
        state,
        ctx.source,
        effect.buff
      );
      if (totalStacks <= 0) return state;
      return applyBlockToTarget(
        state,
        getFriendlySupportTarget(ctx.source, ctx.target),
        Math.min(totalStacks * effect.value, effect.limit ?? Infinity),
        ctx.source === "player" ? sourceStats.focus : 0,
        ctx.source
      );
    }

    case "BLOCK_PER_EXHAUSTED_CARD":
      return applyBlockPerExhaustedCardToTarget(
        state,
        getFriendlySupportTarget(ctx.source, ctx.target),
        effect.value,
        ctx.source
      );

    case "APPLY_BUFF_PER_DEBUFF":
      return applyBuffPerDebuffToFriendlyTarget(
        state,
        ctx.target,
        ctx.source,
        effect.buff,
        effect.scalingBuff,
        effect.value
      );

    case "APPLY_BUFF_PER_EXHAUSTED_CARD":
      return applyBuffPerExhaustedCardToFriendlyTarget(
        state,
        ctx.target,
        ctx.source,
        effect.buff,
        effect.value
      );

    case "STRENGTH_ON_INK_SPENT":
      return addInkRage(state, effect.value);

    case "RETRIGGER_THORNS_ON_WEAK_ATTACK":
      return {
        ...state,
        relicCounters: {
          ...(state.relicCounters ?? {}),
          [WEAK_ATTACK_THORNS_RETRIGGER_COUNTER]:
            Math.max(
              0,
              Math.floor(
                state.relicCounters?.[WEAK_ATTACK_THORNS_RETRIGGER_COUNTER] ?? 0
              )
            ) + Math.max(0, Math.floor(effect.value)),
        },
      };

    case "DRAIN_INK":
      return ctx.source === "player"
        ? registerInkLost(
            updatePlayer(state, (p) => ({
              ...p,
              inkCurrent: Math.max(0, p.inkCurrent - effect.value),
            })),
            Math.min(
              Math.max(0, state.player.inkCurrent),
              Math.max(0, effect.value)
            )
          )
        : updatePlayer(state, (p) => ({
            ...p,
            inkCurrent: Math.max(0, p.inkCurrent - effect.value),
          }));

    case "EXHAUST":
      // Handled at card-play level, not here
      return state;

    // A copy is never upgraded: an upgraded one could feed itself forever.
    case "ADD_CARD_TO_DRAW": {
      const copies = Math.max(0, Math.floor(effect.value));
      if (copies <= 0) return state;
      const sourceCard =
        effect.copySourceCard && ctx.sourceCardInstanceId
          ? state.hand.find(
              (card) => card.instanceId === ctx.sourceCardInstanceId
            )
          : null;
      const definitionId = effect.copySourceCard
        ? sourceCard?.definitionId
        : effect.cardId;
      if (!definitionId) return state;
      return {
        ...state,
        drawPile: [
          ...state.drawPile,
          ...Array.from({ length: copies }, () => ({
            instanceId: nanoid(),
            definitionId,
            upgraded: false,
          })),
        ],
      };
    }

    case "ADD_CARD_TO_DISCARD": {
      const copies = Math.max(0, Math.floor(effect.value));
      if (copies <= 0) return state;
      const sourceCard =
        effect.copySourceCard && ctx.sourceCardInstanceId
          ? state.hand.find(
              (card) => card.instanceId === ctx.sourceCardInstanceId
            )
          : null;
      const definitionId = effect.copySourceCard
        ? sourceCard?.definitionId
        : effect.cardId;
      if (!definitionId) return state;
      return {
        ...state,
        discardPile: [
          ...state.discardPile,
          ...Array.from({ length: copies }, () => ({
            instanceId: nanoid(),
            definitionId,
            upgraded: false,
          })),
        ],
      };
    }

    case "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND":
      return moveRandomNonClogDiscardToHand(
        state,
        effect.value,
        rng,
        ctx.cardDefs
      );

    case "FREEZE_HAND_CARDS":
      return freezeCardsInHand(state, Math.max(0, Math.floor(effect.value)));

    case "RETAIN_CARDS": {
      const retained = new Set(state.retainedHandCardIds ?? []);
      const candidates = state.hand.filter(
        (card) =>
          card.instanceId !== ctx.sourceCardInstanceId &&
          !isClogCardDefinitionId(card.definitionId) &&
          !retained.has(card.instanceId)
      );
      for (
        let i = 0;
        i < Math.max(0, Math.floor(effect.value)) && candidates.length;
        i++
      ) {
        const picked = rng.pick(candidates);
        retained.add(picked.instanceId);
        candidates.splice(candidates.indexOf(picked), 1);
      }
      return { ...state, retainedHandCardIds: [...retained] };
    }

    case "NEXT_DRAW_TO_DISCARD_THIS_TURN":
      return {
        ...state,
        playerDisruption: {
          ...state.playerDisruption,
          drawsToDiscardRemaining:
            (state.playerDisruption.drawsToDiscardRemaining ?? 0) +
            Math.max(0, Math.floor(effect.value)),
        },
      };

    case "DISABLE_INK_POWER_THIS_TURN": {
      const power = effect.inkPower ?? "ALL";
      return {
        ...state,
        playerDisruption: {
          ...state.playerDisruption,
          disabledInkPowers: Array.from(
            new Set([
              ...(state.playerDisruption.disabledInkPowers ?? []),
              power,
            ])
          ),
        },
      };
    }

    case "INCREASE_CARD_COST_THIS_TURN":
      return {
        ...state,
        playerDisruption: {
          ...state.playerDisruption,
          extraCardCost:
            (state.playerDisruption.extraCardCost ?? 0) +
            Math.max(0, Math.floor(effect.value)),
        },
      };

    case "INCREASE_CARD_COST_NEXT_TURN":
      return {
        ...state,
        nextPlayerDisruption: {
          ...state.nextPlayerDisruption,
          extraCardCost:
            (state.nextPlayerDisruption.extraCardCost ?? 0) +
            Math.max(0, Math.floor(effect.value)),
        },
      };

    case "REDUCE_DRAW_THIS_TURN":
      return {
        ...state,
        playerDisruption: {
          ...state.playerDisruption,
          drawPenalty:
            (state.playerDisruption.drawPenalty ?? 0) +
            Math.max(0, Math.floor(effect.value)),
        },
      };

    case "REDUCE_DRAW_NEXT_TURN":
      return {
        ...state,
        nextPlayerDisruption: {
          ...state.nextPlayerDisruption,
          drawPenalty:
            (state.nextPlayerDisruption.drawPenalty ?? 0) +
            Math.max(0, Math.floor(effect.value)),
        },
      };

    case "FORCE_DISCARD_RANDOM":
      return forceDiscardRandom(
        state,
        Math.max(0, Math.floor(effect.value)),
        rng,
        ctx
      );

    case "DAMAGE_PER_DOT_STACKS": {
      if (ctx.target === "all_enemies") {
        return state.enemies
          .filter((enemy) => enemy.currentHp > 0)
          .reduce(
            (current, enemy) =>
              resolveEffect(
                current,
                effect,
                {
                  ...ctx,
                  target: { type: "enemy", instanceId: enemy.instanceId },
                },
                rng
              ),
            state
          );
      }
      const dotTarget = ctx.target;
      if (typeof dotTarget !== "object" || dotTarget.type !== "enemy") {
        return state;
      }
      const enemy = state.enemies.find(
        (e) => e.instanceId === dotTarget.instanceId
      );
      if (!enemy || enemy.currentHp <= 0) return state;
      const dotStacks =
        getBuffStacks(enemy.buffs, "POISON") +
        getBuffStacks(enemy.buffs, "BLEED");
      if (dotStacks <= 0) return state;
      return applyDamageToTarget(
        state,
        ctx.target,
        dotStacks * effect.value,
        ctx.source
      );
    }

    case "NEXT_CARD_DOUBLE_DAMAGE":
      return { ...state, nextCardDoubleDamage: true as const };

    case "RHYTHM_REWARD": {
      const sourceCard = ctx.sourceCardInstanceId
        ? state.hand.find(
            (card) => card.instanceId === ctx.sourceCardInstanceId
          )
        : undefined;
      const sourceDefinition = sourceCard
        ? ctx.cardDefs?.get(sourceCard.definitionId)
        : undefined;
      const awaited = nextRhythmCardType(state.lastPlayedCardType);
      // Nothing to alternate with: the card neither counts nor breaks a beat
      // already gained with a power.
      if (awaited === null) return state;
      if (sourceDefinition?.type !== awaited)
        return { ...state, rhythmStreak: 0 };
      return advanceRefrain(
        resolveEffect(
          state,
          { type: "GAIN_INK", value: Math.max(1, effect.value) },
          ctx,
          rng
        ),
        rng,
        "RHYTHM_REFRAIN"
      );
    }

    case "TAKE_ENERGY_DEBT":
      return {
        ...addEnergyDebt(state, Math.max(0, Math.floor(effect.value))),
        player: {
          ...state.player,
          energyCurrent: state.player.energyCurrent + Math.max(0, effect.value),
        },
      };

    case "COPY_LAST_CARD_TO_HAND": {
      if (!state.lastPlayedCardDefinitionId) return state;
      const copy = {
        instanceId: nanoid(),
        definitionId: state.lastPlayedCardDefinitionId,
        upgraded: false,
      };
      return state.hand.length < GAME_CONSTANTS.MAX_HAND_SIZE
        ? { ...state, hand: [...state.hand, copy] }
        : { ...state, discardPile: [...state.discardPile, copy] };
    }

    case "TOPDECK_FROM_DISCARD": {
      const candidates = state.discardPile.filter(
        (card) => !isClogCardDefinitionId(card.definitionId)
      );
      if (candidates.length === 0) return state;
      const picked = rng.pick(candidates);
      return {
        ...countArchiveMoves(state, 1),
        discardPile: state.discardPile.filter(
          (card) => card.instanceId !== picked.instanceId
        ),
        drawPile: [picked, ...state.drawPile],
        relicFlags: { ...state.relicFlags, turn_archive_recovered: true },
      };
    }

    case "ARCHIVE_AND_DRAW": {
      const candidates = state.hand.filter(
        (card) =>
          card.instanceId !== ctx.sourceCardInstanceId &&
          !isClogCardDefinitionId(card.definitionId)
      );
      if (candidates.length === 0) return state;
      const picked = rng.pick(candidates);
      const archived = {
        ...picked,
        upgraded: true,
        upgradeBranch: picked.upgradeBranch ?? ("A" as const),
      };
      // The Librarian's first archive of the fight also grants flat Block.
      const openingBlock = getArchiveOpeningBlock(state);
      const protectedState =
        openingBlock > 0
          ? applyBlockToTarget(state, "player", openingBlock, 0, ctx.source)
          : state;
      const withoutCard: CombatState = {
        ...countArchiveMoves(protectedState, 1),
        openingTrait:
          state.openingTrait === "BIBLIOTHECAIRE_ARCHIVE"
            ? undefined
            : state.openingTrait,
        hand: state.hand.filter(
          (card) => card.instanceId !== picked.instanceId
        ),
        archivedCards: [...(state.archivedCards ?? []), archived],
      };
      return drawCards(
        rewardArchive(withoutCard),
        Math.max(1, effect.value),
        rng,
        "PLAYER",
        "ARCHIVE_REPLACEMENT"
      );
    }

    case "REVEAL_AND_REVERSE_TOP": {
      const count = Math.min(Math.max(0, effect.value), state.drawPile.length);
      if (count < 2) {
        return { ...state, revealedDrawCards: count };
      }
      return {
        ...state,
        drawPile: [
          ...state.drawPile.slice(0, count).reverse(),
          ...state.drawPile.slice(count),
        ],
        revealedDrawCards: count,
      };
    }

    case "EMPTY_DRAW_PILE_BLOCK":
      return state.drawPile.length === 0
        ? applyBlockToTarget(
            state,
            "player",
            effect.value,
            sourceStats.focus,
            ctx.source
          )
        : state;

    case "PROPAGATE_DOT": {
      if (typeof ctx.target !== "object" || ctx.target.type !== "enemy")
        return state;
      const targetInstanceId = ctx.target.instanceId;
      const sourceEnemy = state.enemies.find(
        (enemy) => enemy.instanceId === targetInstanceId
      );
      if (!sourceEnemy) return state;
      const poison = getBuffStacks(sourceEnemy.buffs, "POISON");
      const bleed = getBuffStacks(sourceEnemy.buffs, "BLEED");
      if (poison + bleed === 0) return state;
      return {
        ...state,
        enemies: state.enemies.map((enemy) =>
          enemy.instanceId === sourceEnemy.instanceId || enemy.currentHp <= 0
            ? enemy
            : {
                ...enemy,
                buffs: applyBuff(
                  applyBuff(
                    enemy.buffs,
                    "POISON",
                    Math.max(
                      0,
                      Math.ceil(poison * effect.value) -
                        getBuffStacks(enemy.buffs, "POISON")
                    )
                  ),
                  "BLEED",
                  Math.max(
                    0,
                    Math.ceil(bleed * effect.value) -
                      getBuffStacks(enemy.buffs, "BLEED")
                  ),
                  sourceEnemy.buffs.find((buff) => buff.type === "BLEED")
                    ?.duration
                ),
              }
        ),
      };
    }

    case "EXACT_ENERGY_REWARD":
      return (ctx.energyAfterCardCost ?? state.player.energyCurrent) === 0
        ? applyBlockToTarget(
            state,
            "player",
            effect.value,
            sourceStats.focus,
            ctx.source
          )
        : state;

    case "EXACT_INK_REWARD":
      return state.player.inkCurrent === 0
        ? updatePlayer(state, (player) => ({
            ...player,
            energyCurrent: player.energyCurrent + effect.value,
          }))
        : state;

    case "DAMAGE_BONUS_IF_UPGRADED_IN_HAND": {
      if (!holdsAnotherUpgradedCard(state, ctx)) return state;
      return applyDamageToTarget(state, ctx.target, effect.value, ctx.source);
    }

    case "UPGRADE_RANDOM_CARD_IN_HAND": {
      const upgradeable = state.hand.filter(
        (c) =>
          !c.upgraded &&
          !isClogCardDefinitionId(c.definitionId) &&
          c.instanceId !== ctx.sourceCardInstanceId
      );
      if (upgradeable.length === 0) return state;
      const picked = rng.pick(upgradeable);
      return {
        ...state,
        hand: state.hand.map((c) =>
          c.instanceId === picked.instanceId ? { ...c, upgraded: true } : c
        ),
      };
    }

    default:
      return state;
  }
}

function getEnemyThornsRetaliationDamage(
  state: CombatState,
  target: EffectTarget
): number {
  if (target === "all_enemies") {
    return state.enemies.reduce((sum, enemy) => {
      if (enemy.currentHp <= 0) return sum;
      return sum + Math.max(0, getBuffStacks(enemy.buffs, "THORNS"));
    }, 0);
  }

  if (typeof target === "object" && target.type === "enemy") {
    const enemy = state.enemies.find((e) => e.instanceId === target.instanceId);
    if (!enemy || enemy.currentHp <= 0) return 0;
    return Math.max(0, getBuffStacks(enemy.buffs, "THORNS"));
  }

  return 0;
}

function applyThornsRetaliationToPlayer(
  state: CombatState,
  retaliationDamage: number
): CombatState {
  if (retaliationDamage <= 0 || state.player.currentHp <= 0) return state;
  const result = applyDamage(state.player, retaliationDamage);
  return updatePlayer(state, (p) => ({
    ...p,
    currentHp: result.currentHp,
    block: result.block,
  }));
}

/** The card being played is still in the hand, but does not count for itself. */
function holdsAnotherUpgradedCard(
  state: CombatState,
  ctx: EffectContext
): boolean {
  return state.hand.some(
    (card) => card.upgraded && card.instanceId !== ctx.sourceCardInstanceId
  );
}

/** What an enemy attack may bring along with its damage. */
const ATTACK_SIDE_EFFECTS: ReadonlySet<Effect["type"]> = new Set([
  "APPLY_DEBUFF",
  "DRAIN_INK",
  "FREEZE_HAND_CARDS",
  "ADD_CARD_TO_DRAW",
  "ADD_CARD_TO_DISCARD",
  "NEXT_DRAW_TO_DISCARD_THIS_TURN",
  "DISABLE_INK_POWER_THIS_TURN",
  "INCREASE_CARD_COST_THIS_TURN",
  "INCREASE_CARD_COST_NEXT_TURN",
  "REDUCE_DRAW_THIS_TURN",
  "REDUCE_DRAW_NEXT_TURN",
  "FORCE_DISCARD_RANDOM",
]);

const isEnemyHit = (effect: Effect) =>
  effect.type === "DAMAGE" || effect.type === "DAMAGE_PER_TARGET_BLOCK";

/**
 * One rule for every enemy attack: when it costs the hero no HP, nothing it
 * brings along applies. The powers of a boss are not part of its attack.
 */
export function isCancelledByFullBlock(
  effect: Effect,
  attackEffects: Effect[]
): boolean {
  return (
    ATTACK_SIDE_EFFECTS.has(effect.type) &&
    attackEffects.slice(0, attackEffects.indexOf(effect)).some(isEnemyHit)
  );
}

export function resolveEffects(
  state: CombatState,
  effects: Effect[],
  ctx: EffectContext,
  rng: RNG
): CombatState {
  let current = state;

  // Doubled damage (Double Down, Berserker Charge) waits for the first card
  // that deals damage: a Block or a draw in between must not waste it. The HP
  // the hero pays for a card are never doubled.
  let effectsToResolve = effects;
  if (ctx.source === "player" && current.nextCardDoubleDamage === true) {
    const isDoubled = (e: Effect) =>
      (e.type === "DAMAGE" && ctx.target !== "player") ||
      e.type === "COIN_FLIP" ||
      e.type === "STRIKE_PER_UPGRADED_IN_HAND" ||
      (e.type === "DAMAGE_WITHOUT_BLOCK" && current.player.block <= 0) ||
      e.type === "DAMAGE_BONUS_IF_UPGRADED_IN_HAND";
    if (effects.some(isDoubled)) {
      effectsToResolve = effects.map((e) =>
        isDoubled(e) ? raiseDamage(e, (damage) => damage * 2) : e
      );
      current = { ...current, nextCardDoubleDamage: undefined };
    }
  }

  // "+4 damage" belongs to the card's hit: Strength must not count twice.
  let bonusForNextHit = effectsToResolve.some((e) => e.type === "DAMAGE")
    ? effectsToResolve.find(
        (e) => e.type === "DAMAGE_BONUS_IF_UPGRADED_IN_HAND"
      )
    : undefined;
  if (bonusForNextHit)
    effectsToResolve = effectsToResolve.filter((e) => e !== bonusForNextHit);

  // Null until the attack strikes. A single hit that gets through is enough.
  let damageFullyBlocked: boolean | null = null;
  const sourceEnemyId =
    typeof ctx.source === "object" && ctx.source.type === "enemy"
      ? ctx.source.instanceId
      : null;
  const sourceEnemy =
    sourceEnemyId != null
      ? state.enemies.find((e) => e.instanceId === sourceEnemyId)
      : null;
  const sourceDebuffsBypassBlock =
    sourceEnemy != null &&
    enemyDebuffsBypassBlock(state.difficultyLevel ?? 0, sourceEnemy);

  for (const listedEffect of effectsToResolve) {
    let effect = listedEffect;
    if (bonusForNextHit && effect.type === "DAMAGE") {
      if (holdsAnotherUpgradedCard(current, ctx))
        effect = { ...effect, value: effect.value + bonusForNextHit.value };
      bonusForNextHit = undefined;
    }

    if (
      damageFullyBlocked === true &&
      !sourceDebuffsBypassBlock &&
      ctx.target === "player" &&
      typeof ctx.source === "object" &&
      ctx.source.type === "enemy" &&
      ATTACK_SIDE_EFFECTS.has(effect.type)
    ) {
      continue;
    }

    // Track whether damage was fully absorbed by block
    if (
      (effect.type === "DAMAGE" || effect.type === "DAMAGE_PER_TARGET_BLOCK") &&
      ctx.target === "player"
    ) {
      const hpBefore = current.player.currentHp;
      const thorns = getBuffStacks(current.player.buffs, "THORNS");
      current = resolveEffect(current, effect, ctx, rng);
      damageFullyBlocked =
        damageFullyBlocked !== false && current.player.currentHp >= hpBefore;

      // Thorns retaliates when enemies hit the player.
      if (
        thorns > 0 &&
        typeof ctx.source === "object" &&
        ctx.source.type === "enemy"
      ) {
        const enemySourceId = ctx.source.instanceId;
        const attacker = current.enemies.find(
          (e) => e.instanceId === enemySourceId
        );
        if (attacker && attacker.currentHp > 0) {
          const weakAttackRetriggers = Math.max(
            0,
            Math.floor(
              current.relicCounters?.[WEAK_ATTACK_THORNS_RETRIGGER_COUNTER] ?? 0
            )
          );
          const retaliationDamage =
            thorns +
            (getBuffStacks(attacker.buffs, "WEAK") > 0
              ? thorns * weakAttackRetriggers
              : 0);
          const thornsResult = applyDamage(attacker, retaliationDamage);
          current = updateEnemy(current, attacker.instanceId, (e) => ({
            ...e,
            currentHp: thornsResult.currentHp,
            block: thornsResult.block,
          }));
        }
      }
    } else if (
      (effect.type === "DAMAGE" || effect.type === "DAMAGE_PER_TARGET_BLOCK") &&
      ctx.source === "player" &&
      (ctx.target === "all_enemies" ||
        (typeof ctx.target === "object" && ctx.target.type === "enemy"))
    ) {
      // Enemy thorns retaliate when the player deals direct damage.
      const retaliationDamage = getEnemyThornsRetaliationDamage(
        current,
        ctx.target
      );
      current = resolveEffect(current, effect, ctx, rng);
      current = applyThornsRetaliationToPlayer(current, retaliationDamage);
    } else {
      current = resolveEffect(current, effect, ctx, rng);
    }
  }
  return synchronizeBossStates(current);
}
