import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CombatPhase } from "@/game/schemas/combat-state";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { useCombatTurnFlow } from "./use-combat-turn-flow";

function resumeDuring(phase: CombatPhase) {
  const dispatch = vi.fn();
  const stateRef = {
    current: makeTestRunState({ combat: makeTestCombat({ phase }) }),
  };
  const { rerender } = renderHook(() =>
    useCombatTurnFlow({ dispatch, stateRef })
  );
  rerender();
  return dispatch;
}

/** Medusa, low enough for her phase 2, once the turn is ended. */
async function endTurnBeforePhaseTwo() {
  vi.useFakeTimers();
  const combat = makeTestCombat({ hand: [] });
  combat.enemies = [
    {
      ...combat.enemies[0]!,
      instanceId: "medusa",
      definitionId: "medusa",
      isBoss: true,
      currentHp: 40,
      maxHp: 100,
      mechanicFlags: {},
    },
  ];
  const stateRef = { current: makeTestRunState({ combat }) };
  const played: string[] = [];
  const dispatch = vi.fn(({ type }: { type: string }) => {
    played.push(type);
  });
  const { result } = renderHook(() =>
    useCombatTurnFlow({ dispatch, stateRef })
  );
  const wait = (ms: number) =>
    act(() => vi.advanceTimersByTimeAsync(ms).then(() => undefined));
  act(() => void result.current.handleEndTurn());
  await wait(1000);
  return { result, played, wait };
}

describe("useCombatTurnFlow", () => {
  afterEach(() => vi.useRealTimers());

  it("holds the blow of a boss until its change of phase was seen", async () => {
    const { result, played, wait } = await endTurnBeforePhaseTwo();
    expect(played).toEqual(["BEGIN_ENEMY_TURN", "ENTER_BOSS_PHASE"]);
    act(() => result.current.onPhaseSceneSeen());
    await wait(1500);
    expect(played.slice(2)).toEqual([
      "EXECUTE_ENEMY_STEP",
      "FINALIZE_ENEMY_TURN",
    ]);
  });

  it("goes on by itself if the scene never shows", async () => {
    const { played, wait } = await endTurnBeforePhaseTwo();
    await wait(8000);
    expect(played.at(-1)).toBe("FINALIZE_ENEMY_TURN");
  });

  it("finishes an enemy turn that an older save left halfway", () => {
    const dispatch = resumeDuring("ALLIES_ENEMIES_TURN");
    expect(dispatch.mock.calls).toEqual([[{ type: "FINALIZE_ENEMY_TURN" }]]);
  });

  it("leaves a fight resumed on the player's turn untouched", () => {
    expect(resumeDuring("PLAYER_TURN")).not.toHaveBeenCalled();
  });
});
