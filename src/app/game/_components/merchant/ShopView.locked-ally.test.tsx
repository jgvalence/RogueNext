import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";
import { buildCardDefsMap } from "@/game/data";
import { createRNG } from "@/game/engine/rng";
import { i18n } from "@/lib/i18n";
import { ShopView } from "./ShopView";

const cardDefs = buildCardDefsMap();

function renderShop(allySlots: number) {
  return render(
    <I18nextProvider i18n={i18n}>
      <ShopView
        energyPerTurn={3}
        floor={1}
        gold={500}
        playerCurrentHp={60}
        relicIds={[]}
        unlockedCardIds={[...cardDefs.keys()]}
        unlockedRelicIds={[]}
        unlockedDifficultyLevelSnapshot={0}
        selectedDifficultyLevel={0}
        relicDiscount={0}
        characterId="scribe"
        cardDefs={cardDefs}
        rng={createRNG("locked-ally")}
        deck={[]}
        usableItems={[]}
        usableItemCapacity={3}
        rerollCount={0}
        allyIds={[]}
        allySlots={allySlots}
        oneRelicPerVisit
        visitRelicSold={false}
        onBuy={vi.fn()}
        onReroll={vi.fn()}
        onRemoveCard={vi.fn()}
        onLeave={vi.fn()}
      />
    </I18nextProvider>
  );
}

describe("closed ally slot at the merchant", () => {
  it.each([
    ["fr", /« Épopée de Soundiata » \(Savanes Africaines\)/],
    ["en", /“Epic of Sundiata” \(African Savannas\)/],
  ])(
    "names the story that opens it, and is not for sale (%s)",
    async (locale, text) => {
      await i18n.changeLanguage(locale);
      const { container } = renderShop(0);
      const tile = container.querySelector("[data-ally-locked]")!;
      expect(tile).toHaveTextContent(text);
      expect(tile.closest("button")).toBeNull();
      expect(tile.querySelector("button")).toBeNull();
    }
  );

  it("gives way to the ally for sale once a slot is open", async () => {
    await i18n.changeLanguage("fr");
    const { container } = renderShop(1);
    expect(container.querySelector("[data-ally-locked]")).toBeNull();
    expect(
      screen.getAllByText("Allié").some((label) => label.closest("button"))
    ).toBe(true);
  });
});
