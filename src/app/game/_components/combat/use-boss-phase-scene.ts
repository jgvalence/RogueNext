"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { MISBOUND_ID } from "@/game/data/misbound";
import { getBossPhase } from "@/game/engine/boss-mechanics/phase-shift";
import type { CombatState } from "@/game/schemas/combat-state";
import {
  CENSOR_FALL_MS,
  PHASE_SKIP_DELAY_MS,
  bossPhaseDuration,
} from "@/lib/boss-phase-timing";
import { vibrate } from "@/lib/haptics";
import { quicken, startMusic, stopMusic } from "@/lib/music";
import { playSound } from "@/lib/sound";

/**
 * PHASE: a boss changes phase. The three others follow each other when the
 * Censor falls in D5: he falls, the page tells it, he gets up as another one.
 */
export type BossPhaseStep = "PHASE" | "FALL" | "PAGE" | "RISE";

export interface BossPhaseScene {
  step: BossPhaseStep;
  enemyId: string;
  definitionId: string;
  phase: number;
  /** The creatures that came with this phase. */
  arrivalIds: string[];
}

interface Seen {
  definitionId: string;
  phase: number | null;
}

const readEnemies = (enemies: CombatState["enemies"]) =>
  new Map<string, Seen>(
    enemies.map((enemy) => [
      enemy.instanceId,
      { definitionId: enemy.definitionId, phase: getBossPhase(enemy) },
    ])
  );

function findScene(
  before: Map<string, Seen>,
  enemies: CombatState["enemies"]
): BossPhaseScene | null {
  for (const enemy of enemies) {
    const old = before.get(enemy.instanceId);
    if (!old || enemy.currentHp <= 0) continue;
    const { instanceId: enemyId, definitionId } = enemy;
    const phase = getBossPhase(enemy);
    const hasRisen =
      definitionId === MISBOUND_ID && old.definitionId !== definitionId;
    if (!hasRisen && !(old.phase && phase && phase > old.phase)) continue;
    return {
      step: hasRisen ? "FALL" : "PHASE",
      enemyId,
      definitionId,
      phase: phase ?? 2,
      arrivalIds: enemies
        .filter((other) => !before.has(other.instanceId))
        .map((other) => other.instanceId),
    };
  }
  return null;
}

/** Tells the player, on its own screen, that a boss is not the same any more. */
export function useBossPhaseScene(
  { enemies }: CombatState,
  onSeen?: () => void
) {
  const seen = useRef(readEnemies(enemies));
  const [scene, setScene] = useState<BossPhaseScene | null>(null);
  const onSeenRef = useRef(onSeen);
  onSeenRef.current = onSeen;

  // Before the screen is painted: the new shape never shows ahead of its scene.
  useLayoutEffect(() => {
    const next = findScene(seen.current, enemies);
    seen.current = readEnemies(enemies);
    if (next) setScene(next);
  }, [enemies]);

  const goOn = useCallback(() => {
    setScene((current) => {
      if (current?.step === "FALL") return { ...current, step: "PAGE" };
      if (current?.step === "PAGE") return { ...current, step: "RISE" };
      return null;
    });
  }, []);

  const step = scene?.step;
  const enemyId = scene?.enemyId;
  const phase = scene?.phase;
  const canSkipAt = useRef(0);
  useEffect(() => {
    if (!step) return undefined;
    canSkipAt.current = Date.now() + PHASE_SKIP_DELAY_MS;
    if (step === "FALL") {
      stopMusic(0.4);
      playSound("BOSS_FALL", 0.8);
      vibrate([60, 80, 30]);
    } else if (step === "PAGE") {
      return undefined;
    } else {
      playSound("BOSS_PHASE", 0.8);
      vibrate([30, 50, 90]);
      if (step === "RISE") startMusic("boss");
      quicken();
    }
    const timer = setTimeout(
      goOn,
      step === "FALL" ? CENSOR_FALL_MS : bossPhaseDuration()
    );
    return () => clearTimeout(timer);
  }, [step, enemyId, phase, goOn]);

  // The enemies' turn waits for the end of the scene.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !scene) onSeenRef.current?.();
    wasOpen.current = scene !== null;
  }, [scene]);

  const skip = useCallback(() => {
    if (Date.now() >= canSkipAt.current) goOn();
  }, [goOn]);

  return { scene, goOn, skip };
}
