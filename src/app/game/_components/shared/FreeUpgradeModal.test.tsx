import { fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { expect, it, vi } from "vitest";
import { buildCardDefsMap } from "@/game/data";
import { applyFreeUpgradeInDeck } from "@/game/engine/run";
import { i18n } from "@/lib/i18n";
import { makeTestRunState } from "@/test/factories/game-state";
import { FreeUpgradeModal } from "./FreeUpgradeModal";

it("lets the player choose upgrade B at the start of an expedition", async () => {
  await i18n.changeLanguage("fr");
  const run = {
    ...makeTestRunState(),
    freeUpgradeUsed: false,
    deck: [{ instanceId: "a", definitionId: "strike", upgraded: false }],
  };
  const onUpgrade = vi.fn();
  render(
    <I18nextProvider i18n={i18n}>
      <FreeUpgradeModal
        deck={run.deck}
        cardDefs={buildCardDefsMap()}
        onUpgrade={onUpgrade}
        onSkip={vi.fn()}
      />
    </I18nextProvider>
  );
  fireEvent.click(document.querySelector("[data-card-reading]")!);
  fireEvent.click(screen.getByRole("button", { name: /^\S+ B$/ }));
  fireEvent.click(
    screen.getByRole("button", {
      name: `${i18n.t("special.upgradeAction")} B`,
    })
  );
  expect(onUpgrade).toHaveBeenCalledWith("a", "B");

  const next = applyFreeUpgradeInDeck(run, "a", "B");
  expect(next.deck[0]).toMatchObject({ upgraded: true, upgradeBranch: "B" });
  expect(next.freeUpgradeUsed).toBe(true);
});
