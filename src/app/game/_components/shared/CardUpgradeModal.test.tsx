import { fireEvent, render, screen, within } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCardDefinitionById } from "@/game/data";
import { i18n } from "@/lib/i18n";
import { CardUpgradeModal } from "./CardUpgradeModal";

function open() {
  const onUpgrade = vi.fn();
  const onCancel = vi.fn();
  render(
    <I18nextProvider i18n={i18n}>
      <CardUpgradeModal
        card={getCardDefinitionById("strike")!}
        actionLabel="Améliorer"
        onUpgrade={onUpgrade}
        onCancel={onCancel}
      />
    </I18nextProvider>
  );
  return { onUpgrade, onCancel };
}

beforeEach(() => i18n.changeLanguage("fr"));

describe("CardUpgradeModal", () => {
  it("shows both upgrades at once, each with what it changes", () => {
    open();
    const a = screen.getByRole("region", { name: "Améliorée A" });
    const b = screen.getByRole("region", { name: "Améliorée B" });
    expect(within(a).getByText("Inflige 8 → 12 dégâts")).toBeInTheDocument();
    const listOf = (region: HTMLElement) =>
      within(region)
        .getAllByRole("listitem")
        .map((item) => item.textContent);
    expect(listOf(a)).not.toEqual(listOf(b));
    for (const name of ["Améliorée A", "Améliorée B"])
      expect(
        screen
          .getByRole("figure", { name })
          .querySelector("[data-card-reading]")
      ).not.toBeNull();
  });

  it.each(["A", "B"])("upgrades with %s in one press", (branch) => {
    const { onUpgrade } = open();
    fireEvent.click(
      screen.getByRole("button", { name: `Améliorer ${branch}` })
    );
    expect(onUpgrade.mock.calls).toEqual([[branch]]);
  });

  it("goes back without upgrading anything", () => {
    const { onUpgrade, onCancel } = open();
    fireEvent.click(screen.getByRole("button", { name: "Retour" }));
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onUpgrade).not.toHaveBeenCalled();
  });
});
