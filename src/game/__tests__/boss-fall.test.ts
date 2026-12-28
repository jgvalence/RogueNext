import { describe, expect, it } from "vitest";
import { buildAllyDefsMap, buildEnemyDefsMap } from "@/game/data";
import { makeTestCombat } from "@/test/factories/game-state";
import type { CombatState } from "../schemas/combat-state";
import {
  checkCombatEnd,
  endPlayerTurn,
  executeAlliesEnemiesTurn,
} from "../engine/combat";
import { forecastEnemyTurn } from "../engine/enemy-turn-forecast";
import { createRNG } from "../engine/rng";

const enemyDefs = buildEnemyDefsMap();
const allyDefs = buildAllyDefsMap();

function fight(hpByEnemy: Array<[definitionId: string, hp: number]>) {
  const combat = makeTestCombat({
    turnNumber: 3,
    enemies: hpByEnemy.map(([definitionId, currentHp], index) => {
      const def = enemyDefs.get(definitionId)!;
      return {
        instanceId: `e${index}`,
        definitionId,
        name: def.name,
        isBoss: def.isBoss,
        isElite: def.isElite,
        currentHp,
        maxHp: def.maxHp,
        block: 5,
        speed: def.speed,
        buffs: [],
        intentIndex: 0,
      };
    }),
  });
  combat.player = { ...combat.player, currentHp: 200, maxHp: 200, block: 0 };
  return combat;
}

const hp = (combat: CombatState) =>
  combat.enemies.map((enemy) => enemy.currentHp);

describe("the creatures of a boss", () => {
  it("fall with it, and the fight is won", () => {
    const after = checkCombatEnd(
      fight([
        ["fenrir", 0],
        ["draugr", 30],
        ["draugr", 0],
      ])
    );
    expect(after.phase).toBe("COMBAT_WON");
    expect(hp(after)).toEqual([0, 0, 0]);
    expect(after.enemies[1]!.block).toBe(0);
  });

  it("change nothing while the boss stands", () => {
    const combat = fight([
      ["fenrir", 1],
      ["draugr", 0],
    ]);
    const after = checkCombatEnd(combat);
    expect(after.phase).toBe("PLAYER_TURN");
    expect(hp(after)).toEqual([1, 0]);
  });

  it("keep fighting when the leader was not a boss", () => {
    const after = checkCombatEnd(
      fight([
        ["ink_archon", 0],
        ["draugr", 30],
      ])
    );
    expect(after.phase).toBe("PLAYER_TURN");
    expect(hp(after)).toEqual([0, 30]);
  });

  it("do not end the fight for a boss that cannot die yet", () => {
    const after = checkCombatEnd(
      fight([
        ["koschei_deathless", 0],
        ["koschei_bone_chest", 10],
      ])
    );
    expect(after.phase).toBe("PLAYER_TURN");
    expect(after.enemies.some((enemy) => enemy.currentHp > 0)).toBe(true);
  });

  it("do not act once Thorns have killed the boss, and the forecast knows it", () => {
    const combat = fight([
      ["fenrir", 1],
      ["draugr", 30],
    ]);
    // The boss strikes first, on Thorns.
    combat.enemies[0]!.speed = 99;
    combat.enemies[0]!.intentIndex = enemyDefs
      .get("fenrir")!
      .abilities.findIndex((ability) =>
        ability.effects.some((effect) => effect.type === "DAMAGE")
      );
    combat.enemies[1]!.intentIndex = enemyDefs
      .get("draugr")!
      .abilities.findIndex((ability) =>
        ability.effects.some((effect) => effect.type === "DAMAGE")
      );
    combat.player.buffs = [{ type: "THORNS", stacks: 9 }];

    const played = executeAlliesEnemiesTurn(
      endPlayerTurn(combat, []),
      enemyDefs,
      allyDefs,
      createRNG("thorns")
    );
    const forecast = forecastEnemyTurn({
      combat,
      relicIds: [],
      enemyDefs,
      allyDefs,
    });
    expect(played.phase).toBe("COMBAT_WON");
    const lost = 200 - played.player.currentHp;
    expect(forecast.player.hpLoss).toBe(lost);

    const alone = fight([["fenrir", 1]]);
    alone.enemies[0]!.intentIndex = combat.enemies[0]!.intentIndex;
    alone.player.buffs = combat.player.buffs;
    expect(
      forecastEnemyTurn({ combat: alone, relicIds: [], enemyDefs, allyDefs })
        .player.hpLoss
    ).toBe(lost);
  });
});
