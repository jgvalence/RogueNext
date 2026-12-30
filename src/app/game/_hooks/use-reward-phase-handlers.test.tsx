import { act, renderHook } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { buildCardDefsMap } from "@/game/data";
import { relicDefinitions } from "@/game/data/relics";
import type { CombatRewards } from "@/game/engine/rewards";
import { useRewardPhaseHandlers } from "./use-reward-phase-handlers";

const cards = buildCardDefsMap();
const relic = relicDefinitions.find((entry) => entry.rarity === "BOSS")!;
const bossOffer: CombatRewards = {
  gold: 60,
  biomeResources: { PAGES: 4 },
  cardChoices: [cards.get("heavy_strike")!, cards.get("tome_strike")!],
  relicChoices: [relic],
  allyChoices: [],
  bossMaxHpBonus: 15,
  usableItemDropDefinitionId: null,
};

function setup(
  offer: CombatRewards,
  { isBoss = true, hasPendingBiomeChoices = true } = {}
) {
  const dispatch = vi.fn();
  const setPhase = vi.fn();
  const queueVictoryRunEnd = vi.fn();
  const { result } = renderHook(() => {
    const [rewards, setRewards] = useState<CombatRewards | null>(offer);
    const handlers = useRewardPhaseHandlers({
      dispatch,
      isBossRewards: isBoss,
      rewards,
      hasPendingBiomeChoices,
      queueVictoryRunEnd,
      setPhase,
      setRewards,
    });
    return { rewards, ...handlers };
  });
  return { result, dispatch, setPhase, queueVictoryRunEnd };
}

describe("boss rewards", () => {
  it("gives the rare card, then the relic", () => {
    const { result, dispatch, setPhase } = setup(bossOffer);
    act(() => result.current.handlePickCard("heavy_strike"));
    expect(setPhase).not.toHaveBeenCalled();
    expect(result.current.rewards).toEqual({ ...bossOffer, cardChoices: [] });

    act(() => result.current.handlePickRelic(relic.id));
    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      {
        type: "PICK_CARD_REWARD",
        payload: { definitionId: "heavy_strike", combatReward: true },
      },
      {
        type: "PICK_RELIC_REWARD",
        payload: { relicId: relic.id, combatReward: true },
      },
    ]);
    expect(result.current.rewards).toBeNull();
    expect(setPhase).toHaveBeenCalledOnce();
    expect(setPhase).toHaveBeenCalledWith("BIOME_SELECT");
  });

  it("keeps the relic when the card is skipped", () => {
    const { result, dispatch, setPhase } = setup(bossOffer);
    act(() => result.current.handleSkipReward());
    expect(dispatch).toHaveBeenCalledWith({
      type: "SKIP_CARD_REWARD",
      payload: { refusedCards: true },
    });
    expect(setPhase).not.toHaveBeenCalled();
    expect(result.current.rewards?.relicChoices).toEqual([relic]);

    act(() => result.current.handlePickMaxHp(15));
    expect(dispatch).toHaveBeenLastCalledWith({
      type: "GAIN_MAX_HP",
      payload: { amount: 15 },
    });
    expect(setPhase).toHaveBeenCalledWith("BIOME_SELECT");
  });

  it("moves on after the card when the boss has nothing else to give", () => {
    const { result, setPhase } = setup({
      ...bossOffer,
      relicChoices: [],
      bossMaxHpBonus: null,
    });
    act(() => result.current.handlePickCard("heavy_strike"));
    expect(result.current.rewards).toBeNull();
    expect(setPhase).toHaveBeenCalledWith("BIOME_SELECT");
  });

  // Saves stopped on this screen before the last boss led straight to victory.
  it("ends the run after the relic when no realm is left to choose", () => {
    const { result, setPhase, queueVictoryRunEnd } = setup(
      { ...bossOffer, cardChoices: [] },
      { hasPendingBiomeChoices: false }
    );
    act(() => result.current.handlePickRelic(relic.id));
    expect(queueVictoryRunEnd).toHaveBeenCalledOnce();
    expect(setPhase).toHaveBeenCalledWith("VICTORY");
  });
});

describe("other rewards", () => {
  it.each(["card", "relic", "skip"] as const)(
    "go back to the map after one choice (%s)",
    (choice) => {
      const { result, setPhase } = setup(
        { ...bossOffer, bossMaxHpBonus: null },
        { isBoss: false }
      );
      act(() => {
        if (choice === "card") result.current.handlePickCard("heavy_strike");
        else if (choice === "relic") result.current.handlePickRelic(relic.id);
        else result.current.handleSkipReward();
      });
      expect(result.current.rewards).toBeNull();
      expect(setPhase).toHaveBeenCalledOnce();
      expect(setPhase).toHaveBeenCalledWith("MAP");
    }
  );
});
