// @vitest-environment node
import { describe, expect, it } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import {
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
  enemyDefinitions,
} from "../data";
import { CENSOR_ID } from "../data/censor";
import {
  MISBOUND_BOSS_IDS,
  MISBOUND_FINALE_INDEX,
  MISBOUND_HP_SHARE,
  MISBOUND_ID,
  misboundDefinition,
} from "../data/misbound";
import { applyBuff } from "../engine/buffs";
import { playCard } from "../engine/cards";
import { beginFirstTurn, checkCombatEnd, initCombat } from "../engine/combat";
import {
  getMisboundUiState,
  getRunBossIds,
} from "../engine/elite-rules/the-misbound";
import { shouldHideEnemyIntent } from "../engine/difficulty";
import { executeOneEnemyTurn, finalizeEnemyRound } from "../engine/enemies";
import { computeIncomingDamage } from "../engine/incoming-damage";
import { createRNG } from "../engine/rng";
import type { CombatState } from "../schemas/combat-state";
import type { RoomNode } from "../schemas/run-state";

const enemyDefs = buildEnemyDefsMap(),
  cardDefs = buildCardDefsMap();

const RUN_BOSSES = ["medusa", "fenrir", "anansi_weaver"];
const lastRoom: RoomNode = {
  index: 0,
  type: "COMBAT",
  enemyIds: [RUN_BOSSES[2]!],
  isElite: false,
  completed: true,
};
const run = makeTestRunState({
  floor: 3,
  metBossIds: RUN_BOSSES.slice(0, 2),
  map: [[lastRoom]],
});
const cards = (prefix: string, count: number) =>
  Array.from({ length: count }, (_, i) => ({
    instanceId: `${prefix}${i}`,
    definitionId: "strike",
    upgraded: false,
  }));

/** The Censor in his last phase, about to fall to a single card. */
function lastBreath(level: number): CombatState {
  const rng = createRNG("misbound");
  const combat = beginFirstTurn(
    initCombat(
      { ...run, selectedDifficultyLevel: level, deck: cards("deck", 12) },
      [CENSOR_ID],
      enemyDefs,
      buildAllyDefsMap(),
      cardDefs,
      rng
    ),
    rng
  );
  return {
    ...combat,
    enemyDamageScale: 1,
    openingTrait: undefined,
    allies: [],
    hand: cards("hand", 3),
    drawPile: [],
    discardPile: [],
    player: {
      ...makeTestCombat().player,
      currentHp: 90,
      maxHp: 90,
      block: 0,
      energyCurrent: 9,
    },
    enemies: combat.enemies.map((e) => ({
      ...e,
      currentHp: 1,
      block: 0,
      buffs: applyBuff(e.buffs, "POISON", 9),
      intentIndex: 0,
      mechanicFlags: { ...e.mechanicFlags, censorPhase: 3, phase_gate: 0 },
    })),
  };
}
const boss = (state: CombatState) => state.enemies[0]!;
const strike = (state: CombatState, cardId = "hand0") =>
  checkCombatEnd(
    playCard(
      state,
      cardId,
      boss(state).instanceId,
      false,
      cardDefs,
      createRNG("strike")
    )
  );
const act = (state: CombatState) =>
  executeOneEnemyTurn(
    state,
    boss(state),
    enemyDefs.get(boss(state).definitionId)!,
    createRNG("act"),
    enemyDefs
  );

describe("the Misbound", () => {
  it("can wear every boss of the road, with an attack of its own", () => {
    const bosses = enemyDefinitions.filter(
      ({ isBoss, isScriptedOnly }) => isBoss && !isScriptedOnly
    );
    expect([...MISBOUND_BOSS_IDS].sort()).toEqual(
      bosses.map(({ id }) => id).sort()
    );
    MISBOUND_BOSS_IDS.forEach((id, index) =>
      expect(
        enemyDefs.get(id)!.abilities.map(({ name }) => name),
        id
      ).toContain(misboundDefinition.abilities[index]!.name)
    );
  });

  it("reads the three bosses of the expedition, in their order", () => {
    expect(getRunBossIds(run)).toEqual(RUN_BOSSES);
    const older = getRunBossIds({ ...run, metBossIds: undefined });
    expect(older[0]).toBe("anansi_weaver");
    expect(new Set(older).size).toBe(3);
  });

  it("ends the fight below D5, and rises again in D5", () => {
    expect(strike(lastBreath(4)).phase).toBe("COMBAT_WON");

    const before = lastBreath(5);
    const after = strike(before);
    const maxHp = Math.round(boss(before).maxHp * MISBOUND_HP_SHARE);
    expect(after.phase).toBe("PLAYER_TURN");
    expect(boss(after)).toMatchObject({
      instanceId: boss(before).instanceId,
      definitionId: MISBOUND_ID,
      currentHp: maxHp,
      maxHp,
      buffs: [],
    });
    expect(getMisboundUiState(boss(after))).toEqual({
      bossIds: RUN_BOSSES,
      activeBossId: "medusa",
    });
  });

  it("gives back the cards he had struck out, and strikes out no more", () => {
    const start = lastBreath(5);
    const alive = {
      ...start,
      enemies: start.enemies.map((e) => ({ ...e, currentHp: 40 })),
    };
    const erased = strike(alive);
    expect(erased.erasedCards?.map((c) => c.instanceId)).toEqual(["hand0"]);
    expect(erased.discardPile).toEqual([]);
    const reborn = strike(
      {
        ...erased,
        enemies: erased.enemies.map((e) => ({ ...e, currentHp: 1 })),
      },
      "hand1"
    );
    expect(reborn.erasedCards).toBeUndefined();
    const discarded = strike(reborn, "hand2").discardPile;
    expect(discarded.map((c) => c.instanceId).sort()).toEqual([
      "hand0",
      "hand1",
      "hand2",
    ]);
  });

  it("strikes as each boss in turn, then as all three", () => {
    let state = strike(lastBreath(5));
    const seen: Array<string | null> = [];
    for (let turn = 0; turn < 5; turn++) {
      seen.push(getMisboundUiState(boss(state))!.activeBossId);
      const announced = computeIncomingDamage(state, enemyDefs).player.hpLoss;
      const next = act(state);
      expect(state.player.currentHp - next.player.currentHp).toBe(announced);
      expect(announced).toBeGreaterThan(0);
      state = {
        ...next,
        player: { ...next.player, currentHp: 90, buffs: [] },
      };
    }
    expect(seen).toEqual([...RUN_BOSSES, null, "medusa"]);
    expect(misboundDefinition.abilities).toHaveLength(
      MISBOUND_FINALE_INDEX + 1
    );
  });

  it("also rises from Poison, and from a blow taken while he strikes", () => {
    const poisoned = checkCombatEnd(finalizeEnemyRound(lastBreath(5)));
    expect(poisoned.phase).not.toBe("COMBAT_WON");
    expect(getMisboundUiState(boss(poisoned))?.activeBossId).toBe("medusa");

    const thorny = lastBreath(5);
    const pricked = act({
      ...thorny,
      player: {
        ...thorny.player,
        buffs: applyBuff(thorny.player.buffs, "THORNS", 5),
      },
    });
    expect(getMisboundUiState(boss(pricked))?.activeBossId).toBe("medusa");
  });

  it("never hides what he announces, and has no phase 2 of his own", () => {
    const reborn = strike(lastBreath(5));
    const turns = [1, 2, 3, 4, 5, 6];
    expect(
      turns.some((turn) => shouldHideEnemyIntent(5, turn, boss(reborn)))
    ).toBe(false);
    const low = {
      ...reborn,
      enemies: reborn.enemies.map((e) => ({ ...e, currentHp: 5 })),
    };
    expect(boss(act(low)).mechanicFlags).not.toHaveProperty(
      `${MISBOUND_ID}_phase2`
    );
  });

  it("falls for good the second time", () => {
    const reborn = strike(lastBreath(5));
    const dying = {
      ...reborn,
      enemies: reborn.enemies.map((e) => ({ ...e, currentHp: 1 })),
    };
    expect(strike(dying, "hand1").phase).toBe("COMBAT_WON");
  });
});
