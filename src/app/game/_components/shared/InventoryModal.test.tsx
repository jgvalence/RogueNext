// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import type { CombatState } from "@/game/schemas/combat-state";
import { i18n } from "@/lib/i18n";
import { makeTestCombat } from "@/test/factories/game-state";
import { InventoryModal } from "./InventoryModal";

afterEach(cleanup);

const base = {
  items: [{ instanceId: "i", definitionId: "potion_ink" }],
  itemCapacity: 3,
  relics: [],
  deckSize: 15,
  characterId: "scribe",
  onOpenDeck: vi.fn(),
  onClose: vi.fn(),
};
const show = (onUseItems?: () => void) =>
  render(
    <I18nextProvider i18n={i18n}>
      <InventoryModal {...base} onUseItems={onUseItems} />
    </I18nextProvider>
  );

it("lists the items and leads to their use only during a fight", () => {
  show();
  expect(screen.getByText(i18n.t("layout.itemsCombatOnly"))).toBeTruthy();
  expect(screen.getByText(/\(1\/3\)/)).toBeTruthy();
  cleanup();
  const onUseItems = vi.fn();
  show(onUseItems);
  fireEvent.click(
    screen.getByRole("button", { name: i18n.t("layout.useItem") })
  );
  expect(onUseItems).toHaveBeenCalledOnce();
});

it("gives access to the deck", () => {
  show();
  fireEvent.click(screen.getByRole("button", { name: /\(15\)/ }));
  expect(base.onOpenDeck).toHaveBeenCalledOnce();
});

it("shows the hero's passive power and whether it was spent", () => {
  const view = (characterId: string, combat?: CombatState) => (
    <I18nextProvider i18n={i18n}>
      <InventoryModal {...base} characterId={characterId} combat={combat} />
    </I18nextProvider>
  );
  const { rerender } = render(view("scribe"));
  expect(screen.getByText("Première encre")).toBeTruthy();
  expect(screen.queryByText("Prêt")).toBeNull();
  rerender(view("scribe", makeTestCombat({ openingTrait: "SCRIBE_INK" })));
  expect(screen.getByText("Prêt")).toBeTruthy();
  rerender(view("scribe", makeTestCombat({ openingTrait: undefined })));
  expect(screen.getByText("Utilisé ce combat")).toBeTruthy();
  rerender(
    view("griot", makeTestCombat({ openingTrait: "GRIOT_REFRAIN_ACTIVE" }))
  );
  expect(screen.getByText("Actif ce tour")).toBeTruthy();
  rerender(view("fou", makeTestCombat({ openingTrait: "FOU_DEBT" })));
  expect(screen.getByText("Ardoise effacée")).toBeTruthy();
  expect(screen.getByText("Prêt")).toBeTruthy();
  rerender(view("bibliothecaire", makeTestCombat()));
  expect(screen.getByText("Dépôt légal")).toBeTruthy();
  rerender(view("inconnu", makeTestCombat()));
  expect(screen.queryByText(/^Pouvoir d/)).toBeNull();
});
