// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { i18n } from "@/lib/i18n";
import { InventoryModal } from "./InventoryModal";

afterEach(cleanup);

const base = {
  items: [{ instanceId: "i", definitionId: "potion_ink" }],
  itemCapacity: 3,
  relics: [],
  deckSize: 15,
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
