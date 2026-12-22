import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { buildCardDefsMap } from "@/game/data";
import { RewardScreen } from "./RewardScreen";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) =>
      typeof options === "object" && "cost" in options && "name" in options
        ? `${String(options.name)} | ${String(options.cost)} | ${String(options.ink)}`
        : key,
  }),
}));
vi.mock("@/components/ui/rogue", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/components/ui/rogue")>()),
  RogueModal: ({
    children,
    footer,
  }: {
    children: ReactNode;
    footer: ReactNode;
  }) => (
    <div role="dialog">
      {children}
      {footer}
    </div>
  ),
}));
vi.mock("../combat/GameCard", () => ({
  GameCard: ({
    definition,
    onClick,
  }: {
    definition: { id: string };
    onClick?: () => void;
  }) => (
    <div data-testid={`card-${definition.id}`} onClick={onClick}>
      {definition.id}
    </div>
  ),
}));

afterEach(cleanup);

const defs = buildCardDefsMap();
const choices = ["frost_nail", "rune_strike", "trickster_snare"].map(
  (id) => defs.get(id)!
);

function renderRewards(layout: "compact" | "cards" = "compact") {
  const onPickCard = vi.fn();
  const onSkip = vi.fn();
  render(
    <RewardScreen
      gold={14}
      cardChoices={choices}
      biomeResources={{}}
      relicChoices={[]}
      allyChoices={[]}
      onPickCard={onPickCard}
      onPickRelic={vi.fn()}
      onPickAlly={vi.fn()}
      onSkip={onSkip}
      rerollsRemaining={1}
      onRerollCards={vi.fn()}
      cardLayout={layout}
    />
  );
  return { onPickCard, onSkip };
}

const option = (id: string) =>
  document.querySelector<HTMLElement>(`[data-reward-option="${id}"]`)!;

describe("VIS-04b · compact reward comparison", () => {
  it("lists every offer with name, cost, effect and inked availability", () => {
    renderRewards();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    for (const card of choices) {
      const row = option(card.id);
      expect(row.querySelector("[data-reward-name]")?.textContent).not.toBe("");
      expect(row.querySelector("[data-reward-cost]")?.textContent).toBe(
        String(card.energyCost)
      );
      expect(row.querySelector("[data-reward-effect]")?.textContent).not.toBe(
        ""
      );
      expect(row.querySelector("[data-reward-ink]")?.textContent).toContain(
        card.inkedVariant ? "reward.compact.inked" : "reward.compact.noInk"
      );
    }
    expect(screen.getByRole("button", { name: "reward.skip" })).toBeTruthy();
  });

  it("opens the detail in one tap without claiming, and back claims nothing", () => {
    const { onPickCard, onSkip } = renderRewards();
    fireEvent.click(option("rune_strike"));
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "common.back" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onPickCard).not.toHaveBeenCalled();
    expect(onSkip).not.toHaveBeenCalled();
  });

  it("scrolling or swiping across an offer never opens or claims it", () => {
    const { onPickCard } = renderRewards();
    const row = option("trickster_snare");
    fireEvent.pointerDown(row, { clientY: 200 });
    fireEvent.pointerMove(row, { clientY: 120 });
    fireEvent.pointerUp(row, { clientY: 120 });
    fireEvent.touchStart(row, { touches: [{ clientX: 10, clientY: 200 }] });
    fireEvent.touchMove(row, { touches: [{ clientX: 10, clientY: 80 }] });
    fireEvent.touchEnd(row);
    fireEvent.wheel(row, { deltaY: 120 });
    fireEvent.scroll(window);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onPickCard).not.toHaveBeenCalled();
  });

  it("claims the confirmed card exactly once, even on a double tap", () => {
    const { onPickCard } = renderRewards();
    fireEvent.click(option("frost_nail"));
    fireEvent.click(option("trickster_snare"));
    const confirm = screen.getByRole("button", { name: "reward.pickThisCard" });
    fireEvent.click(confirm);
    fireEvent.click(confirm);
    expect(onPickCard).toHaveBeenCalledOnce();
    expect(onPickCard).toHaveBeenCalledWith("trickster_snare");
  });

  it("keeps the full reading cards when the layout is not compact", () => {
    const { onPickCard } = renderRewards("cards");
    expect(document.querySelector("[data-reward-option]")).toBeNull();
    fireEvent.click(screen.getByTestId("card-rune_strike"));
    expect(onPickCard).not.toHaveBeenCalled();
    fireEvent.click(
      screen.getByRole("button", { name: "reward.pickThisCard" })
    );
    expect(onPickCard).toHaveBeenCalledWith("rune_strike");
  });
});
