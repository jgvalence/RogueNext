import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { buildCardDefsMap } from "@/game/data";
import { relicDefinitions } from "@/game/data/relics";
import { RewardScreen } from "./RewardScreen";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: { language: "fr" },
    t: (key: string, options?: Record<string, unknown>) => {
      if (key === "reward.step") return `${options?.current}/${options?.total}`;
      if (key === "run.newBestiaryEntries") return String(options?.names);
      return typeof options === "object" &&
        "cost" in options &&
        "name" in options
        ? `${String(options.name)} | ${String(options.cost)} | ${String(options.ink)}`
        : key;
    },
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

function renderRewards(
  layout: "compact" | "cards" = "compact",
  cardChoices = choices
) {
  const onPickCard = vi.fn();
  const onSkip = vi.fn();
  render(
    <RewardScreen
      energyPerTurn={3}
      gold={14}
      cardChoices={cardChoices}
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

  it.each(["compact", "cards"] as const)(
    "reminds of the Energy of a turn on a card it cannot pay (%s)",
    (layout) => {
      renderRewards(layout, [...choices, defs.get("mjolnir_echo")!]);
      expect(screen.getAllByText("reward.costlyCard")).toHaveLength(1);
    }
  );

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

const relics = relicDefinitions.filter((r) => r.rarity === "BOSS").slice(0, 2);
const rareChoices = choices
  .slice(0, 2)
  .map((card) => ({ ...card, rarity: "RARE" as const }));

function renderBoss(overrides: Partial<Parameters<typeof RewardScreen>[0]>) {
  const handlers = {
    onPickCard: vi.fn(),
    onPickRelic: vi.fn(),
    onPickAlly: vi.fn(),
    onPickMaxHp: vi.fn(),
    onSkip: vi.fn(),
  };
  const screenFor = (props: typeof overrides) => (
    <div data-game-scroll data-testid="scroller">
      <RewardScreen
        energyPerTurn={3}
        gold={60}
        cardChoices={rareChoices}
        biomeResources={{}}
        relicChoices={relics}
        allyChoices={[]}
        bossMaxHpBonus={15}
        isBoss
        cardLayout="compact"
        {...handlers}
        {...props}
      />
    </div>
  );
  const view = render(screenFor(overrides));
  return {
    ...handlers,
    update: (props: typeof overrides) =>
      view.rerender(screenFor({ ...overrides, ...props })),
  };
}

const button = (name: string | RegExp) => screen.getByRole("button", { name });

describe("boss rewards · a rare card, then a bonus", () => {
  it("shows the card alone first, and says that a second reward follows", () => {
    const { onSkip } = renderBoss({});
    expect(screen.getByText("1/2")).toBeTruthy();
    expect(screen.getByText("reward.chooseRareCard")).toBeTruthy();
    expect(screen.queryByText("reward.chooseOne")).toBeNull();
    expect(
      screen.queryByRole("button", { name: /reward.vitality/ })
    ).toBeNull();
    fireEvent.click(button("reward.skipCard"));
    expect(onSkip).toHaveBeenCalledOnce();
  });

  it("only promises rare cards when both are rare", () => {
    renderBoss({ cardChoices: [rareChoices[0]!, choices[2]!] });
    expect(screen.queryByText("reward.chooseRareCard")).toBeNull();
    expect(screen.getByText("reward.chooseCard")).toBeTruthy();
  });

  it("then offers the relics at the top of the screen", () => {
    const { onPickCard, update } = renderBoss({});
    fireEvent.click(option("frost_nail"));
    fireEvent.click(button("reward.pickThisCard"));
    expect(onPickCard).toHaveBeenCalledWith("frost_nail");

    screen.getByTestId("scroller").scrollTop = 400;
    update({ cardChoices: [] });
    expect(screen.getByTestId("scroller").scrollTop).toBe(0);
    expect(screen.getByText("2/2")).toBeTruthy();
    expect(screen.getByText("reward.cardPicked")).toBeTruthy();
    expect(screen.getByText("reward.chooseOne")).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "reward.skipCard" })
    ).toBeNull();
  });

  it("does not claim that a skipped card was added", () => {
    const { update } = renderBoss({});
    fireEvent.click(button("reward.skipCard"));
    update({ cardChoices: [] });
    expect(screen.queryByText("reward.cardPicked")).toBeNull();
  });

  it("confirms the relic, once, after a look at it", () => {
    const { onPickRelic } = renderBoss({ cardChoices: [] });
    const offer = screen
      .getAllByRole("button")
      .find((entry) => entry.textContent?.includes("gameCard.rarity.BOSS"))!;
    fireEvent.click(offer);
    expect(onPickRelic).not.toHaveBeenCalled();
    fireEvent.click(button("common.back"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onPickRelic).not.toHaveBeenCalled();

    fireEvent.click(offer);
    const confirm = button("reward.pickThisRelic");
    fireEvent.click(confirm);
    fireEvent.click(confirm);
    expect(onPickRelic).toHaveBeenCalledOnce();
    expect(onPickRelic).toHaveBeenCalledWith(relics[0]!.id);
  });

  it("confirms the maximum HP the same way", () => {
    const { onPickMaxHp } = renderBoss({ cardChoices: [] });
    fireEvent.click(button(/reward.vitality/));
    expect(onPickMaxHp).not.toHaveBeenCalled();
    fireEvent.click(button("reward.pickThisBonus"));
    expect(onPickMaxHp).toHaveBeenCalledWith(15);
  });

  it("never leaves the player without a way out", () => {
    const { onSkip } = renderBoss({
      cardChoices: [],
      relicChoices: [],
      bossMaxHpBonus: null,
    });
    expect(screen.getByText("reward.noRewardChoices")).toBeTruthy();
    fireEvent.click(button("reward.continue"));
    expect(onSkip).toHaveBeenCalledOnce();
  });
});

describe("elite rewards · one choice only", () => {
  it("says so, and confirms the relic as it confirms a card", () => {
    const { onPickRelic } = renderBoss({
      isBoss: false,
      isElite: true,
      relicChoices: relics.slice(0, 1),
      bossMaxHpBonus: null,
    });
    expect(screen.getByText("reward.chooseOne")).toBeTruthy();
    expect(option("frost_nail")).toBeTruthy();
    fireEvent.click(button(/gameCard.rarity.BOSS/));
    expect(onPickRelic).not.toHaveBeenCalled();
    fireEvent.click(button("reward.pickThisRelic"));
    expect(onPickRelic).toHaveBeenCalledOnce();
  });

  it("can be left without taking anything", () => {
    const { onPickCard, onPickRelic, onSkip } = renderBoss({
      isBoss: false,
      isElite: true,
      relicChoices: relics.slice(0, 1),
      bossMaxHpBonus: null,
    });
    fireEvent.click(button("reward.skip"));
    expect(onSkip).toHaveBeenCalledOnce();
    expect(onPickCard).not.toHaveBeenCalled();
    expect(onPickRelic).not.toHaveBeenCalled();
  });
});

describe("new Bestiary entries", () => {
  it("are named inside the page, where they cover no choice", () => {
    renderBoss({ newBestiaryNames: ["Fenrir", "Golem"] });
    const line = screen.getByText("Fenrir et Golem");
    expect(line.closest(".reward-summary")).toBeTruthy();
    cleanup();
    renderBoss({});
    expect(document.querySelector(".reward-summary p")).toBeNull();
  });
});

describe("what the fight already gave", () => {
  const renderGains = (props: {
    foundItemId?: string | null;
    biomeResources: Record<string, number>;
    fallenAllyNames?: string[];
  }) =>
    render(
      <RewardScreen
        energyPerTurn={3}
        gold={14}
        cardChoices={choices}
        relicChoices={[]}
        allyChoices={[]}
        onPickCard={vi.fn()}
        onPickRelic={vi.fn()}
        onPickAlly={vi.fn()}
        onSkip={vi.fn()}
        {...props}
      />
    );

  it("names the item found and says where resources go", () => {
    renderGains({ foundItemId: "potion_energy", biomeResources: { PAGES: 2 } });
    const line = screen.getByText(/reward\.foundItem/);
    expect(line.textContent).toContain("Élixir d'élan");
    expect(line.textContent).toContain("Gagne 1 Énergie");
    expect(screen.getByText("reward.forLibrary")).toBeInTheDocument();
  });

  it("reminds that an ally died in this fight", () => {
    renderGains({ biomeResources: {}, fallenAllyNames: ["Momie copiste"] });
    expect(screen.getByText("ally.lost")).toBeInTheDocument();
  });

  it("stays silent about what was not found", () => {
    renderGains({ foundItemId: null, biomeResources: {} });
    expect(screen.queryByText(/reward\.foundItem/)).toBeNull();
    expect(screen.queryByText("reward.forLibrary")).toBeNull();
    expect(screen.queryByText("ally.lost")).toBeNull();
  });
});
