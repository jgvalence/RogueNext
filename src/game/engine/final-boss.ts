import type { CombatState } from "../schemas/combat-state";
import type { EnemyDefinition, EnemyState } from "../schemas/entities";
import { applyBuff } from "./buffs";
import { isChapterGuardianRebindPending } from "./chapter-guardian";

type Response = "ATTACK" | "SKILL" | "INK";
const signatures: Record<string, { move: string; response: Response }> = {
  chapter_guardian: { move: "Binding Curse", response: "ATTACK" },
  the_archivist: { move: "Ink Erasure", response: "INK" },
  fenrir: { move: "Ragnarok Bite", response: "SKILL" },
  hel_queen: { move: "Death's Reckoning", response: "ATTACK" },
  medusa: { move: "Stone Crush", response: "SKILL" },
  hydra_aspect: { move: "Hydra's Wrath", response: "ATTACK" },
  ra_avatar: { move: "Divine Scorch", response: "INK" },
  osiris_judgment: { move: "Weighing Strike", response: "SKILL" },
  nyarlathotep_shard: { move: "Mad Prophecy", response: "INK" },
  shub_spawn: { move: "Festering Touch", response: "ATTACK" },
  tezcatlipoca_echo: { move: "Dark Sun", response: "INK" },
  quetzalcoatl_wrath: { move: "Solar Dive", response: "SKILL" },
  dagda_shadow: { move: "Famine Curse", response: "INK" },
  cernunnos_shade: { move: "Ancient Wrath", response: "SKILL" },
  baba_yaga_hut: { move: "Soul Stew", response: "INK" },
  koschei_deathless: { move: "Bone Chain", response: "ATTACK" },
  soundiata_spirit: { move: "Epic Command", response: "ATTACK" },
  anansi_weaver: { move: "Story's End", response: "SKILL" },
};

export function initializeFinalBossChallenge(
  state: CombatState,
  enemyDefs: Map<string, EnemyDefinition>
): CombatState {
  const boss = state.enemies.find((enemy) => enemy.isBoss);
  if (!boss) return state;
  const signature = signatures[boss.definitionId];
  if (!signature) return state;
  const intentIndex = enemyDefs
    .get(boss.definitionId)
    ?.abilities.findIndex((ability) => ability.name === signature.move);
  if (intentIndex == null || intentIndex < 0) return state;
  return {
    ...state,
    finalBossChallenge: { bossInstanceId: boss.instanceId, intentIndex },
  };
}

// The bonus belongs only to the scheduled hit. Enemy Block is cleared before
// allies act, so freeze it when the player passes, just like the turn 1 choice.
export function getFinalBossCounterDamage(
  state: CombatState,
  enemy: EnemyState
): number {
  const challenge = state.finalBossChallenge;
  if (
    state.turnNumber !== 2 ||
    !challenge?.counterGuard ||
    challenge.bossInstanceId !== enemy.instanceId ||
    enemy.intentIndex !== challenge.intentIndex
  ) {
    return 0;
  }
  const remaining = Math.min(enemy.block, challenge.counterGuard);
  return (
    challenge.counterDamage ??
    (state.difficultyLevel === 5 ? remaining : Math.floor(remaining / 2))
  );
}

export function getFinalBossChallenge(state: CombatState) {
  const challenge = state.finalBossChallenge;
  if (!challenge || state.turnNumber > 2) return null;
  const boss = state.enemies.find(
    (enemy) => enemy.instanceId === challenge.bossInstanceId
  );
  if (!boss || boss.currentHp <= 0) return null;
  const signature = signatures[boss.definitionId];
  if (!signature) return null;
  if (state.turnNumber === 2 && boss.intentIndex !== challenge.intentIndex) {
    return null;
  }
  const guardLimit =
    state.difficultyLevel === 5 ? 80 : state.difficultyLevel === 4 ? 24 : 0;
  const counterGuard =
    state.turnNumber === 1
      ? Math.min(guardLimit, Math.max(0, boss.maxHp - boss.currentHp))
      : (challenge.counterGuard ?? 0);
  const matches =
    signature.response === "INK"
      ? (state.analyticsInkSpent ?? 0) >= 2
      : state.lastPlayedCardType === signature.response;
  return {
    ...signature,
    boss,
    guardLimit,
    counterGuard,
    counterDamage: getFinalBossCounterDamage(state, boss),
    strength: 2 * ((state.difficultyLevel ?? 3) - 1),
    prevented:
      challenge.prevented ?? (matches || state.player.energyCurrent >= 1),
  };
}

// Lock the choice before end-of-turn relics, discards and enemy effects.
export function commitFinalBossChallenge(state: CombatState): CombatState {
  const challenge = state.finalBossChallenge;
  if (!challenge) return state;
  const view = getFinalBossChallenge(state);
  if (!view) return state;
  if (state.turnNumber === 2 && challenge.counterGuard) {
    return {
      ...state,
      finalBossChallenge: { ...challenge, counterDamage: view.counterDamage },
    };
  }
  if (state.turnNumber !== 1) return state;
  return {
    ...state,
    finalBossChallenge: { ...challenge, prevented: view.prevented },
  };
}

export function resolveFinalBossChallenge(state: CombatState): CombatState {
  const challenge = state.finalBossChallenge;
  if (!challenge) return state;
  const view = getFinalBossChallenge(state);
  if (
    state.turnNumber !== 1 ||
    !view ||
    challenge.prevented == null ||
    (view.boss.definitionId === "chapter_guardian" &&
      isChapterGuardianRebindPending(view.boss))
  ) {
    return { ...state, finalBossChallenge: undefined };
  }
  return {
    ...state,
    finalBossChallenge: { ...challenge, counterGuard: view.counterGuard },
    enemies: state.enemies.map((enemy) =>
      enemy !== view.boss
        ? enemy
        : {
            ...enemy,
            block: enemy.block + view.counterGuard,
            intentIndex: challenge.intentIndex,
            buffs: view.prevented
              ? enemy.buffs
              : applyBuff(enemy.buffs, "STRENGTH", view.strength),
          }
    ),
  };
}
