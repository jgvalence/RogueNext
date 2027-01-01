import { renderHook, waitFor } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { buildCardDefsMap } from "@/game/data";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { useCombatOutcome } from "./use-combat-outcome";
import { GAME_CONSTANTS } from "@/game/constants";
import { SHORT_FLOOR } from "@/game/engine/floor-format";
import type { CombatRewards } from "@/game/engine/rewards";
import {
  INFINITE_RUN_CONDITION_ID,
  VANILLA_RUN_CONDITION_ID,
} from "@/game/engine/run-conditions";
import { isFirstRunScriptedEliteRoom } from "@/game/engine/first-run-script";

const {
  endRunActionMock,
  generateCombatRewardsMock,
  getRunConditionByIdMock,
  computeEnemyKillUnlockedRelicIdsMock,
  playSoundMock,
} = vi.hoisted(() => ({
  endRunActionMock: vi.fn(),
  generateCombatRewardsMock: vi.fn(),
  getRunConditionByIdMock: vi.fn(),
  computeEnemyKillUnlockedRelicIdsMock: vi.fn(),
  playSoundMock: vi.fn(),
}));

vi.mock("@/server/actions/run", () => ({
  endRunAction: (...args: unknown[]) => endRunActionMock(...args),
}));

vi.mock("@/game/engine/rewards", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/game/engine/rewards")>()),
  generateCombatRewards: (...args: unknown[]) =>
    generateCombatRewardsMock(...args),
}));

vi.mock("@/game/engine/run-conditions", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/game/engine/run-conditions")>();
  return {
    ...actual,
    getRunConditionById: (...args: unknown[]) =>
      getRunConditionByIdMock(...args),
  };
});

vi.mock("@/game/engine/difficulty", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/game/engine/difficulty")>();
  return {
    ...actual,
    computeEnemyKillUnlockedRelicIds: (...args: unknown[]) =>
      computeEnemyKillUnlockedRelicIdsMock(...args),
  };
});

vi.mock("@/lib/sound", () => ({
  playSound: (...args: unknown[]) => playSoundMock(...args),
}));

vi.mock("@/game/engine/first-run-script", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/game/engine/first-run-script")>();
  return {
    ...actual,
    FIRST_RUN_ENERGY_TUTORIAL_OUTCOME: "FIRST_RUN_ENERGY_TUTORIAL",
    getFirstRunScriptedEndResources: vi.fn(() => ({ PAGES: 11 })),
    isFirstRunScriptedEliteRoom: vi.fn(() => false),
  };
});

const mockRewards: CombatRewards = {
  gold: 42,
  cardChoices: [],
  biomeResources: { PAGES: 3 },
  relicChoices: [],
  allyChoices: [],
  bossMaxHpBonus: null,
  usableItemDropDefinitionId: "ink_vial",
};

function makeParams(
  overrides: Partial<Parameters<typeof useCombatOutcome>[0]>
) {
  const state = overrides.state ?? makeTestRunState();

  return {
    state,
    stateRef: overrides.stateRef ?? { current: state },
    runEndedRef: overrides.runEndedRef ?? { current: false },
    cardDefs: overrides.cardDefs ?? buildCardDefsMap(),
    isInfiniteMode: overrides.isInfiniteMode ?? false,
    buildEndRunPayload:
      overrides.buildEndRunPayload ??
      (() => ({
        runDurationMs: 1234,
        earnedResources: {},
        startMerchantSpentResources: {},
        encounteredEnemies: {},
        enemyKillCounts: {},
      })),
    dispatch: overrides.dispatch ?? vi.fn(),
    setRewards: overrides.setRewards ?? vi.fn(),
    setIsBossRewards: overrides.setIsBossRewards ?? vi.fn(),
    setIsEliteRewards: overrides.setIsEliteRewards ?? vi.fn(),
    setPhase: overrides.setPhase ?? vi.fn(),
    setNewBestiaryEntries: overrides.setNewBestiaryEntries ?? vi.fn(),
    setRerollGenerator: overrides.setRerollGenerator ?? vi.fn(),
    queueVictoryRunEnd: overrides.queueVictoryRunEnd ?? vi.fn(),
    onCombatLost: overrides.onCombatLost ?? vi.fn(),
    onScriptedFirstRunDefeat: overrides.onScriptedFirstRunDefeat ?? vi.fn(),
  };
}

/** The names the page keeps once the hook has run. */
function getNewBestiaryEntries({
  setNewBestiaryEntries,
}: ReturnType<typeof makeParams>) {
  const update = vi.mocked(setNewBestiaryEntries).mock.calls.at(-1)?.[0];
  return typeof update === "function" ? update([]) : update;
}

describe("useCombatOutcome", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    endRunActionMock.mockResolvedValue({ success: true });
    generateCombatRewardsMock.mockReturnValue(mockRewards);
    getRunConditionByIdMock.mockReturnValue(null);
    computeEnemyKillUnlockedRelicIdsMock.mockReturnValue([]);
    vi.mocked(isFirstRunScriptedEliteRoom).mockReturnValue(false);
  });

  it("handles combat victory by opening rewards and announcing newly discovered enemies", async () => {
    const baseState = makeTestRunState();
    const state = {
      ...baseState,
      currentRoom: 0,
      encounteredEnemies: { ink_slime: "NORMAL" as const },
      map: baseState.map.map((rooms, index) =>
        index === 0
          ? [
              {
                index: 0,
                type: "COMBAT" as const,
                enemyIds: ["ink_slime", "paper_golem"],
                isElite: false,
                completed: true,
              },
            ]
          : rooms
      ),
      combat: makeTestCombat({
        phase: "COMBAT_WON",
        enemies: [
          {
            instanceId: "e1",
            definitionId: "ink_slime",
            name: "Ink Slime",
            currentHp: 0,
            maxHp: 14,
            block: 0,
            speed: 2,
            buffs: [],
            intentIndex: 0,
          },
          {
            instanceId: "e2",
            definitionId: "paper_golem",
            name: "Paper Golem",
            currentHp: 0,
            maxHp: 38,
            block: 0,
            speed: 1,
            buffs: [],
            intentIndex: 0,
          },
        ],
      }),
    };
    const params = makeParams({ state });

    renderHook(() => useCombatOutcome(params));

    await waitFor(() => {
      expect(generateCombatRewardsMock).toHaveBeenCalledTimes(1);
    });

    expect(getNewBestiaryEntries(params)).toEqual(["paper_golem"]);
    expect(params.setRewards).toHaveBeenCalledWith(mockRewards);
    expect(params.setIsBossRewards).toHaveBeenCalledWith(false);
    expect(params.setIsEliteRewards).toHaveBeenCalledWith(false);
    expect(params.dispatch).toHaveBeenCalledWith({
      type: "COMPLETE_COMBAT",
      payload: {
        goldReward: 42,
        biomeResources: { PAGES: 3 },
        usableItemDropDefinitionId: "ink_vial",
      },
    });
    expect(params.setPhase).toHaveBeenCalledWith("REWARDS");
    expect(playSoundMock).toHaveBeenCalledWith("VICTORY", 0.8);
    expect(endRunActionMock).not.toHaveBeenCalled();
  });

  it("uses the overridden biome and boss id when generating boss rewards", async () => {
    const baseState = makeTestRunState();
    const bossRoomIndex = baseState.map.length - 1;
    const state = {
      ...baseState,
      currentRoom: bossRoomIndex,
      currentBiome: "LIBRARY" as const,
      map: baseState.map.map((rooms, index) =>
        index === bossRoomIndex
          ? [
              {
                index: bossRoomIndex,
                type: "COMBAT" as const,
                enemyIds: ["chapter_guardian"],
                isElite: false,
                completed: true,
              },
            ]
          : rooms
      ),
      combat: makeTestCombat({
        phase: "COMBAT_WON",
        encounterContext: {
          biome: "VIKING",
          bossDefinitionId: "fenrir",
        },
        enemies: [
          {
            instanceId: "fenrir-1",
            definitionId: "fenrir",
            name: "Fenrir",
            currentHp: 0,
            maxHp: 150,
            block: 0,
            speed: 8,
            buffs: [],
            intentIndex: 0,
            isBoss: true,
          },
        ],
      }),
    };
    const params = makeParams({ state });

    renderHook(() => useCombatOutcome(params));

    await waitFor(() => {
      expect(generateCombatRewardsMock).toHaveBeenCalledTimes(1);
    });

    expect(generateCombatRewardsMock).toHaveBeenCalledWith(
      expect.any(Number),
      expect.any(Number),
      true,
      false,
      1,
      expect.any(Array),
      expect.anything(),
      "VIKING",
      expect.any(Array),
      // Unlocked by this very boss.
      expect.arrayContaining(["mjolnir_echo"]),
      expect.any(Array),
      expect.any(Number),
      expect.any(Number),
      "fenrir",
      expect.any(Number),
      expect.any(Number),
      expect.any(Number),
      expect.any(Array),
      expect.any(Number),
      expect.any(Boolean),
      expect.any(String),
      expect.any(Array),
      expect.any(Number),
      expect.any(Number),
      expect.any(Number),
      expect.any(Array),
      {
        holdsRelic: undefined,
        isLastGuardian: false,
        floorFormat: SHORT_FLOOR,
        usableItems: [],
        offeredCardIds: [],
        metaBonuses: expect.any(Object),
      }
    );
    expect(params.setIsBossRewards).toHaveBeenCalledWith(true);
  });

  describe("after the boss of the last floor", () => {
    const beatBoss = (selectedRunConditionId: string) => {
      const base = makeTestRunState();
      const state = {
        ...base,
        selectedRunConditionId,
        floor: GAME_CONSTANTS.MAX_FLOORS,
        currentRoom: base.map.length - 1,
        combat: makeTestCombat({ phase: "COMBAT_WON" }),
      };
      const params = makeParams({ state });
      renderHook(() => useCombatOutcome(params));
      return params;
    };
    const actionTypes = (params: ReturnType<typeof makeParams>) =>
      vi.mocked(params.dispatch).mock.calls.map(([action]) => action.type);

    it("wins the expedition without offering a card or a relic", () => {
      const params = beatBoss(VANILLA_RUN_CONDITION_ID);
      // Its gold and resources still count; an unseen offer is not recorded.
      expect(actionTypes(params)).toEqual(["COMPLETE_COMBAT"]);
      expect(params.dispatch).toHaveBeenCalledWith({
        type: "COMPLETE_COMBAT",
        payload: {
          goldReward: 42,
          biomeResources: { PAGES: 3 },
          usableItemDropDefinitionId: "ink_vial",
        },
      });
      expect(params.setRewards).not.toHaveBeenCalled();
      expect(params.queueVictoryRunEnd).toHaveBeenCalledOnce();
      expect(params.setPhase).toHaveBeenCalledOnce();
      expect(params.setPhase).toHaveBeenCalledWith("VICTORY");
      expect(getNewBestiaryEntries(params)).toEqual(["ink_slime"]);
      expect(playSoundMock).toHaveBeenCalledWith("VICTORY", 0.8);
    });

    it("keeps the rewards of an Infinite run, which goes on", () => {
      const params = beatBoss(INFINITE_RUN_CONDITION_ID);
      expect(actionTypes(params)).toEqual([
        "RECORD_REWARD_OFFER",
        "COMPLETE_COMBAT",
      ]);
      expect(params.setRewards).toHaveBeenCalledWith(mockRewards);
      expect(params.queueVictoryRunEnd).not.toHaveBeenCalled();
      expect(params.setPhase).toHaveBeenCalledWith("REWARDS");
    });
  });

  it("ends a normal defeat only once even if dependencies rerender", async () => {
    const state = {
      ...makeTestRunState(),
      combat: makeTestCombat({ phase: "COMBAT_LOST" }),
    };
    let params = makeParams({
      state,
      buildEndRunPayload: () => ({
        runDurationMs: 1111,
        earnedResources: { PAGES: 1 },
        startMerchantSpentResources: {},
        encounteredEnemies: state.encounteredEnemies,
        enemyKillCounts: state.enemyKillCounts,
      }),
    });

    const { rerender } = renderHook(() => useCombatOutcome(params));

    await waitFor(() => {
      expect(endRunActionMock).toHaveBeenCalledTimes(1);
    });

    params = {
      ...params,
      buildEndRunPayload: () => ({
        runDurationMs: 2222,
        earnedResources: { PAGES: 2 },
        startMerchantSpentResources: {},
        encounteredEnemies: state.encounteredEnemies,
        enemyKillCounts: state.enemyKillCounts,
      }),
    };
    rerender();

    await waitFor(() => {
      expect(endRunActionMock).toHaveBeenCalledTimes(1);
    });

    expect(params.runEndedRef.current).toBe(true);
    expect(params.setPhase).toHaveBeenCalledWith("DEFEAT");
    expect(params.onCombatLost).toHaveBeenCalled();
    expect(playSoundMock).toHaveBeenCalledWith("DEFEAT", 0.8);
    expect(playSoundMock).toHaveBeenCalledTimes(1);
  });

  it("leaves a lost fight at rest, so that the player can leave the screen", async () => {
    const state = {
      ...makeTestRunState(),
      encounteredEnemies: {},
      combat: makeTestCombat({ phase: "COMBAT_LOST" }),
    };
    const params = makeParams({ state });
    let renders = 0;

    const { result } = renderHook(() => {
      // A page that never stops rendering never opens the next one.
      renders += 1;
      if (renders > 20) throw new Error("The defeat screen renders forever");
      const [names, setNewBestiaryEntries] = useState<string[]>([]);
      useCombatOutcome({
        ...params,
        setNewBestiaryEntries,
        // The page gives a new function at each render.
        onScriptedFirstRunDefeat: () => undefined,
      });
      return names;
    });

    await waitFor(() => expect(endRunActionMock).toHaveBeenCalledTimes(1));
    expect(result.current).toEqual(
      state.combat.enemies.map((enemy) => enemy.definitionId)
    );
  });

  it("sends an unconfirmed defeat again by itself, then stops", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      endRunActionMock.mockRejectedValueOnce(new Error("offline"));
      const params = makeParams({
        state: {
          ...makeTestRunState({ runId: "defeat-retry" }),
          combat: makeTestCombat({ phase: "COMBAT_LOST" }),
        },
      });
      endRunActionMock.mockResolvedValue({
        success: true,
        data: { ended: true },
      });
      params.buildEndRunPayload = () =>
        ({ finalState: params.state }) as ReturnType<
          typeof params.buildEndRunPayload
        >;
      renderHook(() => useCombatOutcome(params));
      await waitFor(() => expect(params.runEndedRef.current).toBe(false));
      expect(endRunActionMock).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(5100);
      await waitFor(() => expect(endRunActionMock).toHaveBeenCalledTimes(2));
      await vi.advanceTimersByTimeAsync(20_000);
      expect(endRunActionMock).toHaveBeenCalledTimes(2);
      expect(params.runEndedRef.current).toBe(true);
      expect(playSoundMock).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("routes scripted first-run defeat through the special completion path", async () => {
    vi.mocked(isFirstRunScriptedEliteRoom).mockReturnValue(true);

    const baseState = makeTestRunState();
    const state = {
      ...baseState,
      currentRoom: 1,
      firstRunScript: { enabled: true, step: "FORCED_ELITE" as const },
      combat: makeTestCombat({ phase: "COMBAT_LOST" }),
    };
    const params = makeParams({
      state,
      onScriptedFirstRunDefeat: vi.fn(),
    });

    renderHook(() => useCombatOutcome(params));

    await waitFor(() => {
      expect(endRunActionMock).toHaveBeenCalledWith(
        expect.objectContaining({
          runId: state.runId,
          status: "DEFEAT",
          runDurationMs: 1234,
          earnedResources: { PAGES: 11 },
          startMerchantSpentResources: {},
          encounteredEnemies: {},
          enemyKillCounts: {},
          scriptedOutcome: "FIRST_RUN_ENERGY_TUTORIAL",
        })
      );
    });

    expect(params.onScriptedFirstRunDefeat).toHaveBeenCalledTimes(1);
    expect(params.setPhase).not.toHaveBeenCalledWith("DEFEAT");
  });
});
