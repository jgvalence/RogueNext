import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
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

describe("useCombatTurnFlow", () => {
  it("finishes an enemy turn that an older save left halfway", () => {
    const dispatch = resumeDuring("ALLIES_ENEMIES_TURN");
    expect(dispatch.mock.calls).toEqual([[{ type: "FINALIZE_ENEMY_TURN" }]]);
  });

  it("leaves a fight resumed on the player's turn untouched", () => {
    expect(resumeDuring("PLAYER_TURN")).not.toHaveBeenCalled();
  });
});
