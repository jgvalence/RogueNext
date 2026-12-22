import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildCardDefsMap } from "@/game/data";
import { starterCardDefinitions } from "@/game/data/starter-deck";
import type { CardDefinition } from "@/game/schemas/cards";
import type { CombatState } from "@/game/schemas/combat-state";
import { useCombatInteractions } from "./use-combat-interactions";

vi.mock("@/lib/sound", () => ({ playSound: vi.fn() }));

const strike = starterCardDefinitions.find((card) => card.id === "strike")!;
const defend = starterCardDefinitions.find((card) => card.id === "defend")!;
const inkedDefend: CardDefinition = {
  ...defend,
  id: "inked_defend_test",
  inkedVariant: {
    description: "Gain 10 block.",
    effects: [{ type: "BLOCK", value: 10 }],
    inkMarkCost: 1,
  },
};
const volley: CardDefinition = {
  ...strike,
  id: "volley_test",
  targeting: "ALL_ENEMIES",
};

const cardDefs = buildCardDefsMap([strike, defend, inkedDefend, volley]);

const combat = {
  hand: [
    { instanceId: "c-strike", definitionId: "strike" },
    { instanceId: "c-defend", definitionId: "defend" },
    { instanceId: "c-inked", definitionId: "inked_defend_test" },
    { instanceId: "c-volley", definitionId: "volley_test" },
  ],
  enemies: [{ instanceId: "e1", currentHp: 20 }],
  allies: [],
  drawPile: [],
  discardPile: [],
  exhaustPile: [],
} as unknown as CombatState;

function setup(canAct = true) {
  const onPlayCard = vi.fn();
  const hook = renderHook(() =>
    useCombatInteractions({
      combat,
      cardDefs,
      usableItems: [],
      usableItemDefs: new Map(),
      onPlayCard,
      onUseItem: vi.fn(),
      onUseInkPower: vi.fn(),
      canAct,
    })
  );
  return { hook, onPlayCard };
}

describe("tapping the hero during combat", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("opens the hero panel when no card is selected", () => {
    const { hook, onPlayCard } = setup();
    act(() => hook.result.current.handleMobilePlayerPress());
    expect(hook.result.current.mobileInfoPanel).toEqual({ type: "player" });
    act(() => vi.runAllTimers());
    expect(onPlayCard).not.toHaveBeenCalled();
  });

  it("plays a selected self card instead of opening the hero panel", () => {
    const { hook, onPlayCard } = setup();
    act(() => hook.result.current.handlePlayCard("c-defend", false));
    expect(hook.result.current.canTargetPlayer).toBe(true);

    act(() => hook.result.current.handleMobilePlayerPress());
    act(() => vi.runAllTimers());

    expect(hook.result.current.mobileInfoPanel).toBeNull();
    expect(onPlayCard).toHaveBeenCalledWith("c-defend", null, false);
    expect(hook.result.current.selectedCardId).toBeNull();
  });

  it("keeps the inked choice when the hero is tapped", () => {
    const { hook, onPlayCard } = setup();
    act(() => hook.result.current.handlePlayCard("c-inked", true));

    act(() => hook.result.current.handleMobilePlayerPress());
    act(() => vi.runAllTimers());

    expect(onPlayCard).toHaveBeenCalledWith("c-inked", null, true);
  });

  it.each([
    ["an enemy-targeted card", "c-strike"],
    ["an all-enemies card", "c-volley"],
  ])("does not play %s on the hero", (_label, instanceId) => {
    const { hook, onPlayCard } = setup();
    act(() => hook.result.current.handlePlayCard(instanceId, false));
    expect(hook.result.current.canTargetPlayer).toBe(false);

    act(() => hook.result.current.handleMobilePlayerPress());
    act(() => vi.runAllTimers());

    expect(onPlayCard).not.toHaveBeenCalled();
    expect(hook.result.current.mobileInfoPanel).toEqual({ type: "player" });
  });

  it("does nothing while the player cannot act", () => {
    const { hook, onPlayCard } = setup(false);
    expect(hook.result.current.handlePlayerClick()).toBe(false);
    act(() => vi.runAllTimers());
    expect(onPlayCard).not.toHaveBeenCalled();
  });
});

describe("reading and quick taps", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function setupLive(initial: CombatState) {
    const onPlayCard = vi.fn();
    const hook = renderHook(
      (props: { combat: CombatState }) =>
        useCombatInteractions({
          combat: props.combat,
          cardDefs,
          usableItems: [],
          usableItemDefs: new Map(),
          onPlayCard,
          onUseItem: vi.fn(),
          onUseInkPower: vi.fn(),
          canAct: true,
        }),
      { initialProps: { combat: initial } }
    );
    return { hook, onPlayCard };
  }

  it("opens an enemy sheet to read it and keeps the selected attack", () => {
    const { hook, onPlayCard } = setupLive(combat);
    act(() => hook.result.current.handlePlayCard("c-strike", false));
    act(() =>
      hook.result.current.inspectMobileEntity({
        type: "enemy",
        instanceId: "e1",
      })
    );
    act(() => vi.runAllTimers());
    expect(onPlayCard).not.toHaveBeenCalled();
    expect(hook.result.current.selectedCardId).toBe("c-strike");
    expect(hook.result.current.mobileInfoPanel).toEqual({
      type: "enemy",
      instanceId: "e1",
    });
  });

  it("keeps the card when its target died in the meantime", () => {
    const { hook, onPlayCard } = setupLive(combat);
    act(() => hook.result.current.handlePlayCard("c-strike", false));
    act(() => hook.result.current.handleEnemyClick("e1"));
    hook.rerender({
      combat: {
        ...combat,
        enemies: [{ ...combat.enemies[0]!, currentHp: 0 }],
      },
    });
    act(() => vi.runAllTimers());
    expect(onPlayCard).not.toHaveBeenCalled();
    expect(hook.result.current.playingCardId).toBeNull();
  });

  it("ignores a third tap while the card is being played", () => {
    const { hook, onPlayCard } = setupLive(combat);
    for (let tap = 0; tap < 3; tap++)
      act(() => hook.result.current.handlePlayCard("c-defend", false));
    expect(hook.result.current.selectedCardId).toBeNull();
    act(() => vi.runAllTimers());
    expect(onPlayCard).toHaveBeenCalledOnce();
  });

  it("forgets the selection once the card leaves the hand", () => {
    const { hook } = setupLive(combat);
    act(() => hook.result.current.handlePlayCard("c-strike", false));
    hook.rerender({
      combat: { ...combat, hand: combat.hand.slice(1) },
    });
    expect(hook.result.current.selectedCardId).toBeNull();
    expect(hook.result.current.aimingAtEnemy).toBe(false);
  });

  it("lights up the enemies while an ink power looks for a target", () => {
    const { hook } = setupLive(combat);
    act(() => hook.result.current.handleUseInkPower("SILENCE"));
    expect(hook.result.current.aimingAtEnemy).toBe(true);
  });
});
