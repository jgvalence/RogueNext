import { fireEvent, render } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it } from "vitest";
import { buildCardDefsMap } from "@/game/data";
import { i18n } from "@/lib/i18n";
import { makeTestCombat } from "@/test/factories/game-state";
import { HandArea } from "./HandArea";

const hand = ["strike", "defend", "ink_surge"].map((definitionId, index) => ({
  instanceId: `c${index}`,
  definitionId,
  upgraded: false,
}));

function renderHand(selectedCardId: string | null, cards = hand) {
  const { container, unmount } = render(
    <I18nextProvider i18n={i18n}>
      <HandArea
        hand={cards}
        combatState={makeTestCombat({ hand: cards })}
        cardDefs={buildCardDefsMap()}
        selectedCardId={selectedCardId}
        pendingInked={false}
        onPlayCard={() => {}}
      />
    </I18nextProvider>
  );
  const slots = [...container.querySelectorAll("[data-hand-slot]")];
  return {
    slots,
    unmount,
    states: () => slots.map((slot) => slot.getAttribute("data-hand-slot")),
  };
}

describe("HandArea on a computer", () => {
  // The room decides how much the cards overlap: each place can shrink, except
  // the last one, whose card is never covered.
  it("lets every place give way but the last", () => {
    renderHand(null);
    const places = [...document.querySelectorAll("[data-hand-place]")];
    expect(places).toHaveLength(3);
    for (const place of places) {
      expect(place).toHaveClass("shrink", "min-w-0", "last:shrink-0");
    }
  });

  it("marks a crowded hand, whose covered cards need their name in sight", () => {
    const crowded = () => document.querySelector("[data-crowded]");
    const { unmount } = renderHand(null);
    expect(crowded()).toBeNull();
    unmount();
    renderHand(
      null,
      Array.from({ length: 8 }, (_, index) => ({
        ...hand[index % 3]!,
        instanceId: `c${index}`,
      }))
    );
    expect(crowded()).not.toBeNull();
  });

  // The open slot is what lets a card grow to show its whole text.
  it("opens the card under the mouse, then lets it go back", () => {
    const { slots, states } = renderHand(null);
    expect(states()).toEqual(["resting", "resting", "resting"]);
    fireEvent.mouseEnter(slots[1]!);
    expect(states()).toEqual(["resting", "open", "resting"]);
    fireEvent.mouseLeave(slots[1]!);
    expect(states()).toEqual(["resting", "resting", "resting"]);
  });

  it("keeps the chosen card open while the mouse looks for a target", () => {
    const { slots, states } = renderHand("c0");
    fireEvent.mouseEnter(slots[0]!);
    fireEvent.mouseLeave(slots[0]!);
    expect(states()).toEqual(["open", "resting", "resting"]);
  });
});
