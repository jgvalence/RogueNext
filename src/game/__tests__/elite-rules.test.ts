// @vitest-environment node
import { describe, expect, it } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { beginFirstTurn, initCombat } from "../engine/combat";
import { synchronizeEliteRules } from "../engine/elite-rules";
import { executeOneEnemyTurn } from "../engine/enemies";
import { computeIncomingDamage } from "../engine/incoming-damage";
import { createRNG } from "../engine/rng";
import type { CombatState } from "../schemas/combat-state";

const enemyDefs = buildEnemyDefsMap(),
  cardDefs = buildCardDefsMap();

function fight(id: string, level: number, ability: string): CombatState {
  const deck = Array.from({ length: 12 }, (_, i) => ({
    instanceId: `s${i}`,
    definitionId: "strike",
    upgraded: false,
  }));
  const rng = createRNG("elite");
  const start = initCombat(
    makeTestRunState({ floor: 1, selectedDifficultyLevel: level, deck }),
    [id],
    enemyDefs,
    buildAllyDefsMap(),
    cardDefs,
    rng
  );
  const combat = beginFirstTurn(start, rng);
  return synchronizeEliteRules({
    ...combat,
    enemyDamageScale: 1,
    openingTrait: undefined,
    player: {
      ...makeTestCombat().player,
      currentHp: 60,
      maxHp: 60,
      block: 0,
      inkCurrent: 0,
      inkMax: 5,
      energyCurrent: 9,
    },
    allies: [],
    enemies: combat.enemies.slice(0, 1).map((e) => ({
      ...e,
      intentIndex: enemyDefs
        .get(id)!
        .abilities.findIndex(({ name }) => name === ability),
    })),
  });
}
const withPlayer = (
  state: CombatState,
  player: Partial<CombatState["player"]>
): CombatState =>
  synchronizeEliteRules({ ...state, player: { ...state.player, ...player } });
const withInk = (state: CombatState, inkCurrent: number) =>
  withPlayer(state, { inkCurrent });
const act = (state: CombatState) =>
  executeOneEnemyTurn(
    state,
    state.enemies[0]!,
    enemyDefs.get(state.enemies[0]!.definitionId)!,
    createRNG("act"),
    enemyDefs
  );
/** HP lost, after checking that the forecast announced the same number. */
function lose(state: CombatState): number {
  const lost = state.player.currentHp - act(state).player.currentHp;
  expect(computeIncomingDamage(state, enemyDefs).player.hpLoss).toBe(lost);
  return lost;
}

describe("rules of the elites", () => {
  it("each Ink kept calms Sekhmet's Chosen, three at most", () => {
    const losses = (level: number) =>
      [0, 1, 3, 5].map((ink) =>
        lose(withInk(fight("sekhmet_chosen", level, "Sun's Wrath"), ink))
      );
    expect(losses(0)).toEqual([14, 14, 14, 14]);
    expect(losses(1)).toEqual([17, 15, 11, 11]);
    expect(losses(2)).toEqual([19, 17, 13, 13]);
  });
});
