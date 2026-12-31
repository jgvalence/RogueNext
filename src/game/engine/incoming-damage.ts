import type { CombatState } from "../schemas/combat-state";
import type { EnemyDefinition } from "../schemas/entities";
import {
  calculateDamage,
  computeDamageFromTargetBlock,
  scaleEnemyDamage,
} from "./damage";
import { getGuardian, spendGuard } from "./ally-actions";
import { getCounterplayStrike } from "./counterplay";
import { getEnemyTurnOrder, resolveEnemyAbilityTarget } from "./enemies";
import { getAnnouncedAbility } from "./intent-rewrite";
import {
  getBuffsAfterAbility,
  getEnemyIntentBonusHit,
  getEnemyIntentStrength,
  getTezcatlipocaEchoes,
} from "./enemy-intent-preview";

export interface IncomingDamageEntry {
  /** Total raw damage aimed at the target before current block is applied. */
  total: number;
  /** Actual HP loss expected after current block is consumed. */
  hpLoss: number;
}

export interface IncomingDamagePreview {
  /** Total incoming pressure and expected HP loss aimed at the player. */
  player: IncomingDamageEntry;
  /** Block the player still gains before enemies act, if the turn ends now. */
  playerBlockGain?: number;
  /** Enemies whose attack would stop entirely on the hero's Armor. */
  blockedAttackerIds?: string[];
  /** Block the hero has left when each enemy strikes, the fastest ones first. */
  playerBlockWhenStruck?: Record<string, number>;
  /** Total incoming pressure and expected HP loss per living ally. */
  allies: Record<string, IncomingDamageEntry>;
  /** A living enemy keeps its intent secret: the totals leave it out. */
  hasHiddenIntent: boolean;
}

interface IncomingDamageOptions {
  /**
   * Tells which intents the player is not allowed to read. Their damage must
   * stay out of the totals, or the hidden attack could be deduced from them.
   */
  isIntentHidden?: (enemy: CombatState["enemies"][number]) => boolean;
}

/**
 * Estimate incoming damage for the next enemy phase, based on each enemy's
 * current intent. Accounts for enemy WEAK debuff and target VULNERABLE buff,
 * as well as the floor-based enemy damage scale.
 *
 * Returns both total incoming damage and the HP loss expected after current
 * block is consumed. Damage that scales from target block is evaluated using
 * the block remaining at that point in the effect sequence.
 */
export function computeIncomingDamage(
  state: CombatState,
  enemyDefs: Map<string, EnemyDefinition>,
  { isIntentHidden }: IncomingDamageOptions = {}
): IncomingDamagePreview {
  const result: IncomingDamagePreview = {
    player: { total: 0, hpLoss: 0 },
    allies: {},
    hasHiddenIntent: false,
  };
  let playerBlock = Math.max(0, state.player.block);
  const allyBlocks: Record<string, number> = Object.fromEntries(
    state.allies
      .filter((ally) => ally.currentHp > 0)
      .map((ally) => [ally.instanceId, Math.max(0, ally.block)])
  );

  let guard = state;
  const addPlayerIncoming = (rawDamage: number, blockable: boolean) => {
    if (rawDamage <= 0) return;
    const guardian = getGuardian(guard);
    if (guardian) {
      guard = spendGuard(guard);
      addAllyIncoming(guardian.instanceId, rawDamage, blockable);
      return;
    }
    result.player.total += rawDamage;
    if (blockable) {
      const blocked = Math.min(playerBlock, rawDamage);
      playerBlock -= blocked;
      result.player.hpLoss += rawDamage - blocked;
      return;
    }
    result.player.hpLoss += rawDamage;
  };

  const addAllyIncoming = (
    allyInstanceId: string,
    rawDamage: number,
    blockable: boolean
  ) => {
    if (rawDamage <= 0) return;

    const existing = result.allies[allyInstanceId] ?? { total: 0, hpLoss: 0 };
    existing.total += rawDamage;

    if (blockable) {
      const currentBlock = allyBlocks[allyInstanceId] ?? 0;
      const blocked = Math.min(currentBlock, rawDamage);
      allyBlocks[allyInstanceId] = currentBlock - blocked;
      existing.hpLoss += rawDamage - blocked;
    } else {
      existing.hpLoss += rawDamage;
    }

    result.allies[allyInstanceId] = existing;
  };

  // The fastest enemy eats into the Block that the next ones will count.
  for (const instanceId of getEnemyTurnOrder(state)) {
    const enemy = state.enemies.find((e) => e.instanceId === instanceId)!;
    if (isIntentHidden?.(enemy)) {
      result.hasHiddenIntent = true;
      continue;
    }

    const def = enemyDefs.get(enemy.definitionId);
    if (!def) continue;

    const ability = getAnnouncedAbility(enemy, def);
    if (!ability) continue;

    const damageEffects = ability.effects.filter(
      (e) => e.type === "DAMAGE" || e.type === "DAMAGE_PER_TARGET_BLOCK"
    );

    const target = resolveEnemyAbilityTarget(state, enemy, ability);
    const sourceStats = {
      // Some enemies strike harder without Block: read what is left of it.
      strength: getEnemyIntentStrength(
        { ...state, player: { ...state.player, block: playerBlock } },
        enemy
      ),
      buffs: enemy.buffs,
    };

    for (const effect of damageEffects) {
      const isBlockable = effect.type === "DAMAGE";
      const getBaseDamage = (targetBlock: number) =>
        scaleEnemyDamage(
          isBlockable
            ? effect.value
            : computeDamageFromTargetBlock(targetBlock, effect.value),
          state.enemyDamageScale
        );

      if (target === "player") {
        const playerVulnerableMultiplier =
          state.relicModifiers?.playerVulnerableDamageMultiplier ?? 1.5;
        addPlayerIncoming(
          calculateDamage(
            getBaseDamage(playerBlock),
            sourceStats,
            {
              buffs: state.player.buffs,
            },
            {
              vulnerableMultiplier: playerVulnerableMultiplier,
            }
          ),
          isBlockable
        );
      } else if (target === "all_allies") {
        for (const ally of state.allies) {
          if (ally.currentHp <= 0) continue;
          addAllyIncoming(
            ally.instanceId,
            calculateDamage(
              getBaseDamage(allyBlocks[ally.instanceId] ?? ally.block),
              sourceStats,
              {
                buffs: ally.buffs,
              }
            ),
            isBlockable
          );
        }
      } else if (typeof target === "object" && target.type === "ally") {
        const ally = state.allies.find(
          (a) => a.instanceId === target.instanceId
        );
        if (ally && ally.currentHp > 0) {
          addAllyIncoming(
            ally.instanceId,
            calculateDamage(
              getBaseDamage(allyBlocks[ally.instanceId] ?? ally.block),
              sourceStats,
              {
                buffs: ally.buffs,
              }
            ),
            isBlockable
          );
        }
      }
    }

    const hero = {
      buffs: state.player.buffs,
      vulnerableMultiplier:
        state.relicModifiers?.playerVulnerableDamageMultiplier,
    };
    // After the ability: the second blow that allies draw, the bonus of a boss.
    const strike = getCounterplayStrike(
      ability.name,
      state.allies.filter((ally) => ally.currentHp > 0).length
    );
    for (const effect of strike?.effects ?? []) {
      if (effect.type !== "DAMAGE") continue;
      const damage = scaleEnemyDamage(effect.value, state.enemyDamageScale);
      if (strike!.target === "player") {
        addPlayerIncoming(
          calculateDamage(
            damage,
            sourceStats,
            {
              buffs:
                target === "player"
                  ? getBuffsAfterAbility(ability, hero.buffs)
                  : hero.buffs,
            },
            hero
          ),
          true
        );
        continue;
      }
      for (const ally of state.allies)
        if (ally.currentHp > 0)
          addAllyIncoming(
            ally.instanceId,
            calculateDamage(damage, sourceStats, ally),
            true
          );
    }
    if (target === "player")
      addPlayerIncoming(
        getEnemyIntentBonusHit(state, enemy, ability, hero),
        true
      );
    const struckAlly =
      typeof target === "object" && target.type === "ally"
        ? state.allies.find((ally) => ally.instanceId === target.instanceId)
        : undefined;
    if (struckAlly && struckAlly.currentHp > 0)
      addAllyIncoming(
        struckAlly.instanceId,
        getEnemyIntentBonusHit(state, enemy, ability, struckAlly, true),
        true
      );

    // The mirror strikes after the ability, even when that one deals no damage.
    for (const echo of getTezcatlipocaEchoes(state, enemy, ability, target)) {
      if (echo.family === "ATTACK") addPlayerIncoming(echo.value, true);
    }
  }

  return result;
}
