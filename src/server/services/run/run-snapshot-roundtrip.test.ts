// @vitest-environment node
// TECH-03 : une sauvegarde rechargée doit restituer exactement la salle, la
// main, les archives, les bonus du tour et l'état du boss. Le serveur valide
// chaque instantané avec `saveRunStateSchema` ; Zod retire silencieusement les
// clés imbriquées inconnues. Ce test joue de vrais combats et vérifie qu'aucune
// valeur n'est perdue lors de l'aller-retour JSON -> schéma.
import { describe, expect, it } from "vitest";
import { createGameReducer } from "@/app/game/_providers/game-reducer";
import {
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
} from "@/game/data";
import { getCharacterById } from "@/game/data/characters";
import { enemyDefinitions } from "@/game/data/enemies";
import { relicDefinitions } from "@/game/data/relics";
import { canPlayCard } from "@/game/engine/cards";
import { createRNG } from "@/game/engine/rng";
import { createNewRun } from "@/game/engine/run";
import type { RunState } from "@/game/schemas/run-state";
import { getPendingHandAction } from "../../../../scripts/simulation-policy";
import { saveRunStateSchema } from "./run-validation";

const cardDefs = buildCardDefsMap();
const enemyDefs = buildEnemyDefsMap();
const allyDefs = buildAllyDefsMap();

/** Paths present in the client snapshot but missing or changed after parsing. */
export function findDroppedPaths(
  original: unknown,
  parsed: unknown,
  path = "$"
): string[] {
  if (original === undefined) return [];
  if (original === null || typeof original !== "object")
    return Object.is(original, parsed) ? [] : [path];
  if (parsed === null || typeof parsed !== "object") return [path];
  if (Array.isArray(original)) {
    if (!Array.isArray(parsed) || parsed.length !== original.length)
      return [path];
    return original.flatMap((value, index) =>
      findDroppedPaths(value, parsed[index], `${path}[${index}]`)
    );
  }
  return Object.entries(original as Record<string, unknown>).flatMap(
    ([key, value]) =>
      findDroppedPaths(
        value,
        (parsed as Record<string, unknown>)[key],
        `${path}.${key}`
      )
  );
}

function persistAndReload(state: RunState): RunState {
  const wire = JSON.parse(JSON.stringify(state));
  return saveRunStateSchema.parse({ runId: state.runId, state: wire })
    .state as RunState;
}

function expectLossless(state: RunState, label: string): void {
  const wire = JSON.parse(JSON.stringify(state));
  const dropped = findDroppedPaths(wire, persistAndReload(state));
  expect(dropped, label).toEqual([]);
}

function startBossFight(bossId: string, relicIds: string[]): RunState {
  const rng = createRNG(`roundtrip-${bossId}`);
  const starter = getCharacterById("scribe")
    .starterDeckIds.map((id) => cardDefs.get(id))
    .filter((card): card is NonNullable<typeof card> => card != null);
  const run = createNewRun(`roundtrip-${bossId}`, rng.seed, starter, rng);
  return {
    ...run,
    selectedDifficultyLevel: 0,
    startMerchantCompleted: true,
    playerMaxHp: 999,
    playerCurrentHp: 999,
    relicIds,
    floor: 3,
  };
}

function playFight(bossId: string, relicIds: string[], maxTurns = 8): number {
  const rng = createRNG(`roundtrip-play-${bossId}`);
  const reducer = createGameReducer({ cardDefs, enemyDefs, allyDefs, rng });
  let state = reducer(startBossFight(bossId, relicIds), {
    type: "START_COMBAT",
    payload: { enemyIds: [bossId] },
  });
  let checks = 0;
  const check = (label: string) => {
    expectLossless(state, `${bossId} ${label}`);
    checks += 1;
  };
  const resolveHandChoices = () => {
    for (;;) {
      const choice = getPendingHandAction(state.combat!, cardDefs, "mixed");
      if (!choice) return;
      state = reducer(state, choice);
    }
  };
  check("start");
  for (let turn = 0; turn < maxTurns; turn += 1) {
    const combat = state.combat;
    if (!combat || combat.phase !== "PLAYER_TURN") break;
    resolveHandChoices();
    for (let plays = 0; plays < 10; plays += 1) {
      const current = state.combat!;
      if (current.phase !== "PLAYER_TURN") break;
      const card = current.hand.find((entry) =>
        canPlayCard(current, entry.instanceId, cardDefs)
      );
      if (!card) break;
      const target = current.enemies.find((enemy) => enemy.currentHp > 0);
      const next = reducer(state, {
        type: "PLAY_CARD",
        payload: {
          instanceId: card.instanceId,
          targetId: target?.instanceId ?? null,
          useInked: false,
        },
      } as Parameters<typeof reducer>[1]);
      if (next === state) break;
      state = next;
      check(`turn ${turn} play ${plays}`);
      resolveHandChoices();
    }
    if (state.combat?.phase !== "PLAYER_TURN") break;
    state = reducer(state, { type: "BEGIN_ENEMY_TURN" });
    check(`turn ${turn} allies`);
    for (const enemy of state.combat?.enemies ?? []) {
      state = reducer(state, {
        type: "EXECUTE_ENEMY_STEP",
        payload: { enemyInstanceId: enemy.instanceId },
      });
      check(`turn ${turn} enemy ${enemy.definitionId}`);
    }
    state = reducer(state, { type: "FINALIZE_ENEMY_TURN" });
    check(`turn ${turn} finalize`);
  }
  return checks;
}

const bossIds = enemyDefinitions
  .filter((enemy) => enemy.isBoss)
  .map((enemy) => enemy.id);
const eliteIds = enemyDefinitions
  .filter((enemy) => enemy.isElite && !enemy.isBoss)
  .map((enemy) => enemy.id);

describe("persisted combat snapshots are lossless", () => {
  it("covers at least one boss", () => {
    expect(bossIds.length).toBeGreaterThan(0);
  });
  it.each(bossIds)("boss %s keeps hand, piles, buffs and boss state", (id) => {
    expect(playFight(id, [])).toBeGreaterThan(1);
  });
  it.each(eliteIds)("elite %s keeps its combat state", (id) => {
    expect(playFight(id, [], 4)).toBeGreaterThan(1);
  });
  it("keeps the event fixed when its room was entered", () => {
    expectLossless(
      {
        ...startBossFight(bossIds[0]!, []),
        pendingEvent: { floor: 3, room: 4, eventId: "arcane_library" },
      },
      "pendingEvent"
    );
  });
  it("keeps relic counters and flags with every relic equipped", () => {
    const relics = relicDefinitions.map((relic) => relic.id);
    for (const id of bossIds.slice(0, 6)) {
      expect(playFight(id, relics, 4)).toBeGreaterThan(1);
    }
  });
});
