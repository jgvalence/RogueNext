"use client";

import { useEffect, useRef, useState } from "react";
import { scaleCombatDelay } from "@/lib/combat-speed";
import type { CombatState } from "@/game/schemas/combat-state";

/** How long a defeated enemy stays: its death animation (500 ms) plus a short
 * beat so the killing blow can be read. */
export const DEFEATED_ENEMY_LINGER_MS = 900;

/**
 * Drops defeated enemies once their death has played: the survivors get the
 * room. Enemies already down when the view opens are hidden at once; an enemy
 * that comes back to life shows again.
 */
export function useStandingEnemies(
  enemies: CombatState["enemies"]
): CombatState["enemies"] {
  const [hiddenIds, setHiddenIds] = useState<ReadonlySet<string>>(
    () =>
      new Set(
        enemies
          .filter((enemy) => enemy.currentHp <= 0)
          .map((enemy) => enemy.instanceId)
      )
  );
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const revived = enemies.filter(
      (enemy) => enemy.currentHp > 0 && hiddenIds.has(enemy.instanceId)
    );
    if (revived.length > 0) {
      setHiddenIds((current) => {
        const next = new Set(current);
        for (const enemy of revived) next.delete(enemy.instanceId);
        return next;
      });
    }
    for (const enemy of enemies) {
      const id = enemy.instanceId;
      if (enemy.currentHp > 0) {
        const pending = timers.current.get(id);
        if (pending) {
          clearTimeout(pending);
          timers.current.delete(id);
        }
        continue;
      }
      if (hiddenIds.has(id) || timers.current.has(id)) continue;
      timers.current.set(
        id,
        setTimeout(() => {
          timers.current.delete(id);
          setHiddenIds((current) => new Set(current).add(id));
        }, scaleCombatDelay(DEFEATED_ENEMY_LINGER_MS))
      );
    }
  }, [enemies, hiddenIds]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of pending.values()) clearTimeout(timer);
      pending.clear();
    };
  }, []);

  return enemies.filter(
    (enemy) => enemy.currentHp > 0 || !hiddenIds.has(enemy.instanceId)
  );
}
