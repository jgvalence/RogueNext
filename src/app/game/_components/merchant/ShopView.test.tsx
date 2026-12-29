import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { buildCardDefsMap } from "@/game/data";
import { createRNG } from "@/game/engine/rng";
import type { ShopItem } from "@/game/engine/merchant";
import {
  generateShopInventory,
  getMerchantAutoRestockCharges,
  getShopRerollPrice,
} from "@/game/engine/merchant";
import { ShopView } from "./ShopView";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

vi.mock("../shared/CardPickerModal", () => ({
  CardPickerModal: ({
    cards,
    onPick,
    onCancel,
  }: {
    cards: Array<{ instanceId: string; definitionId: string }>;
    onPick: (cardInstanceId: string) => void;
    onCancel?: () => void;
  }) => (
    <div data-testid="card-picker-modal">
      {onCancel && (
        <button type="button" onClick={onCancel}>
          cancel-picker
        </button>
      )}
      {cards.map((card) => (
        <button
          key={card.instanceId}
          type="button"
          onClick={() => onPick(card.instanceId)}
        >
          {card.definitionId}
        </button>
      ))}
    </div>
  ),
}));

vi.mock("@/game/engine/merchant", async () => {
  const actual = await vi.importActual<typeof import("@/game/engine/merchant")>(
    "@/game/engine/merchant"
  );
  return {
    ...actual,
    generateShopInventory: vi.fn(),
    getMerchantAutoRestockCharges: vi.fn(),
    getShopRerollPrice: vi.fn(),
  };
});

const cardDefs = buildCardDefsMap();
const strike = cardDefs.get("strike");
const defend = cardDefs.get("defend");

function buildInventory(cardItem: ShopItem): ShopItem[] {
  return [
    cardItem,
    {
      id: "purge-gold-1",
      type: "purge",
      price: 50,
    },
  ];
}

describe("ShopView", () => {
  it("raises the purge price as soon as one has been bought", () => {
    const onBuy = vi.fn();
    vi.mocked(generateShopInventory).mockReturnValue([
      { id: "purge-gold-1", type: "purge", price: 90 },
      { id: "purge-blood-1", type: "blood_purge", price: 0, hpCost: 18 },
    ]);
    vi.mocked(getMerchantAutoRestockCharges).mockReturnValue(0);
    vi.mocked(getShopRerollPrice).mockReturnValue(25);
    render(
      <ShopView
        energyPerTurn={3}
        floor={1}
        gold={500}
        playerCurrentHp={60}
        relicIds={[]}
        unlockedCardIds={[]}
        unlockedRelicIds={[]}
        unlockedDifficultyLevelSnapshot={0}
        selectedDifficultyLevel={0}
        relicDiscount={0}
        characterId="scribe"
        cardDefs={cardDefs}
        rng={createRNG("purge-price")}
        deck={[
          { instanceId: "strike-1", definitionId: "strike", upgraded: false },
          { instanceId: "defend-1", definitionId: "defend", upgraded: false },
        ]}
        usableItems={[]}
        usableItemCapacity={3}
        rerollCount={0}
        purgesBought={1}
        allyIds={[]}
        allySlots={0}
        oneRelicPerVisit
        visitRelicSold={false}
        onBuy={onBuy}
        onReroll={vi.fn()}
        onRemoveCard={vi.fn()}
        onLeave={vi.fn()}
      />
    );
    fireEvent.click(
      screen.getAllByText("shop.itemName.bloodPurge")[0]!.closest("button")!
    );
    fireEvent.click(screen.getByText("strike"));
    expect(onBuy.mock.calls[0]![0]).toMatchObject({ hpCost: 24 });
  });

  it("restores a paid purge without charging again or regenerating inventory", () => {
    const onBuy = vi.fn(),
      onRemoveCard = vi.fn(),
      onCheckpointChange = vi.fn();
    render(
      <ShopView
        energyPerTurn={3}
        floor={1}
        gold={40}
        playerCurrentHp={60}
        relicIds={[]}
        unlockedCardIds={[]}
        unlockedRelicIds={[]}
        unlockedDifficultyLevelSnapshot={0}
        selectedDifficultyLevel={0}
        relicDiscount={0}
        characterId="scribe"
        cardDefs={cardDefs}
        rng={createRNG("resume-shop")}
        deck={[
          { instanceId: "strike-1", definitionId: "strike", upgraded: false },
          { instanceId: "defend-1", definitionId: "defend", upgraded: false },
        ]}
        usableItems={[]}
        usableItemCapacity={3}
        rerollCount={1}
        allyIds={[]}
        allySlots={0}
        oneRelicPerVisit
        visitRelicSold={false}
        onBuy={onBuy}
        onReroll={vi.fn()}
        onRemoveCard={onRemoveCard}
        onLeave={vi.fn()}
        onCheckpointChange={onCheckpointChange}
        initialCheckpoint={{
          inventory: buildInventory({
            id: "card-a",
            type: "card",
            cardDef: strike!,
            price: 20,
          }),
          soldIds: ["card-a"],
          autoRestockChargesLeft: 0,
          pendingPurgeItemId: "purge-gold-1",
        }}
      />
    );
    expect(generateShopInventory).not.toHaveBeenCalled();
    expect(screen.getByTestId("card-picker-modal")).toBeInTheDocument();
    // Already paid: leaving now would lose the price for nothing.
    expect(screen.queryByText("cancel-picker")).toBeNull();
    fireEvent.click(screen.getByText("strike"));
    expect(onRemoveCard).toHaveBeenCalledWith("strike-1");
    expect(onRemoveCard).toHaveBeenCalledTimes(1);
    expect(onBuy).not.toHaveBeenCalled();
    expect(onCheckpointChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        soldIds: ["card-a", "purge-gold-1"],
        pendingPurgeItemId: null,
        autoRestockChargesLeft: 0,
      })
    );
  });
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getMerchantAutoRestockCharges).mockReturnValue(0);
    vi.mocked(getShopRerollPrice).mockReturnValue(10);
  });

  it.each([
    [
      { type: "relic", relicId: "bookmark", relicName: "Bookmark" },
      2,
      "bookmark",
    ],
    [
      { type: "ally", allyId: "scribe_apprentice", allyName: "Ally" },
      11,
      "scribe_apprentice",
    ],
  ] as const)(
    "does not restock what was just bought (%o)",
    (offer, argument, id) => {
      vi.mocked(getMerchantAutoRestockCharges).mockReturnValue(1);
      vi.mocked(generateShopInventory).mockReturnValue(
        buildInventory({ id: "just-bought", price: 20, ...offer })
      );
      render(
        <ShopView
          energyPerTurn={3}
          floor={1}
          gold={999}
          playerCurrentHp={60}
          relicIds={["haggler_satchel"]}
          unlockedCardIds={[]}
          unlockedRelicIds={[]}
          unlockedDifficultyLevelSnapshot={0}
          selectedDifficultyLevel={0}
          relicDiscount={0}
          characterId="scribe"
          cardDefs={cardDefs}
          rng={createRNG("restock")}
          deck={[]}
          usableItems={[]}
          usableItemCapacity={3}
          rerollCount={0}
          allyIds={[]}
          allySlots={1}
          oneRelicPerVisit
          visitRelicSold={false}
          onBuy={vi.fn()}
          onReroll={vi.fn()}
          onRemoveCard={vi.fn()}
          onLeave={vi.fn()}
        />
      );
      vi.mocked(generateShopInventory).mockClear();
      const [button] = screen
        .getAllByRole("button")
        .filter(
          (element) =>
            !element.textContent?.includes("shop.itemName.purge") &&
            !/reroll|leave/.test(element.textContent ?? "")
        );
      fireEvent.click(button!);
      expect(generateShopInventory).toHaveBeenCalledTimes(1);
      expect(
        vi.mocked(generateShopInventory).mock.calls[0]![argument]
      ).toContain(id);
    }
  );

  it("sells a single relic per visit and says so on the others", () => {
    const relics: ShopItem[] = ["bookmark", "ink_stone"].map((relicId) => ({
      id: relicId,
      type: "relic",
      relicId,
      relicName: relicId,
      price: 20,
    }));
    vi.mocked(generateShopInventory).mockReturnValue(relics);
    const onBuy = vi.fn();
    const shop = (visitRelicSold: boolean) => (
      <ShopView
        energyPerTurn={3}
        floor={1}
        gold={999}
        playerCurrentHp={60}
        relicIds={[]}
        unlockedCardIds={[]}
        unlockedRelicIds={[]}
        unlockedDifficultyLevelSnapshot={0}
        selectedDifficultyLevel={0}
        relicDiscount={0}
        characterId="scribe"
        cardDefs={cardDefs}
        rng={createRNG("one-relic")}
        deck={[]}
        usableItems={[]}
        usableItemCapacity={3}
        rerollCount={0}
        allyIds={[]}
        allySlots={0}
        oneRelicPerVisit
        visitRelicSold={visitRelicSold}
        onBuy={onBuy}
        onReroll={vi.fn()}
        onRemoveCard={vi.fn()}
        onLeave={vi.fn()}
      />
    );
    const view = render(shop(false));
    const [first, second] = [
      ...view.container.querySelectorAll<HTMLButtonElement>(".shop-tile"),
    ];
    expect(screen.getByText(/shop\.relicHint/)).toBeInTheDocument();
    expect(screen.queryByText("shop.unavailable.relicLimit")).toBeNull();

    fireEvent.click(first!);
    view.rerender(shop(true));
    expect(second).toBeDisabled();
    expect(second).toHaveTextContent("shop.unavailable.relicLimit");
    expect(first).not.toHaveTextContent("shop.unavailable.relicLimit");
    fireEvent.click(second!);
    expect(onBuy).toHaveBeenCalledTimes(1);
  });

  it("keeps purge offers sold after using the reroll button", () => {
    if (!strike || !defend) {
      throw new Error("Missing starter card definitions for ShopView test");
    }

    vi.mocked(generateShopInventory)
      .mockReturnValueOnce(
        buildInventory({
          id: "card-a",
          type: "card",
          cardDef: strike,
          price: 20,
        })
      )
      .mockReturnValueOnce(
        buildInventory({
          id: "card-b",
          type: "card",
          cardDef: defend,
          price: 20,
        })
      );

    const onBuy = vi.fn();
    const onReroll = vi.fn();
    const onRemoveCard = vi.fn();

    render(
      <ShopView
        energyPerTurn={3}
        floor={1}
        gold={999}
        playerCurrentHp={60}
        relicIds={[]}
        unlockedCardIds={[]}
        unlockedRelicIds={[]}
        unlockedDifficultyLevelSnapshot={0}
        selectedDifficultyLevel={0}
        relicDiscount={0}
        characterId="scribe"
        cardDefs={cardDefs}
        rng={createRNG("shop-view-purge")}
        deck={[
          { instanceId: "strike-1", definitionId: "strike", upgraded: false },
          { instanceId: "defend-1", definitionId: "defend", upgraded: false },
        ]}
        usableItems={[]}
        usableItemCapacity={3}
        rerollCount={0}
        allyIds={[]}
        allySlots={0}
        oneRelicPerVisit
        visitRelicSold={false}
        onBuy={onBuy}
        onReroll={onReroll}
        onRemoveCard={onRemoveCard}
        onLeave={vi.fn()}
      />
    );

    const purgeButton = screen
      .getAllByText("shop.itemName.purge")
      .map((element) => element.closest("button"))
      .find((button) => button !== null);
    expect(purgeButton).not.toBeNull();

    // Changing one's mind costs nothing and leaves the offer on sale.
    fireEvent.click(purgeButton!);
    fireEvent.click(screen.getByText("cancel-picker"));
    expect(screen.queryByTestId("card-picker-modal")).toBeNull();
    expect(onBuy).not.toHaveBeenCalled();
    expect(onRemoveCard).not.toHaveBeenCalled();
    expect(purgeButton).toBeEnabled();

    fireEvent.click(purgeButton!);
    expect(onBuy).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("strike"));

    expect(onBuy).toHaveBeenCalledTimes(1);
    expect(onBuy).toHaveBeenCalledWith(
      expect.objectContaining({ id: "purge-gold-1", type: "purge" })
    );
    expect(onRemoveCard).toHaveBeenCalledWith("strike-1");
    expect(screen.getByText("shop.sold")).toBeInTheDocument();

    fireEvent.click(screen.getByText("shop.reroll"));

    expect(onReroll).toHaveBeenCalledTimes(1);
    expect(screen.getByText("shop.sold")).toBeInTheDocument();
  });
});
