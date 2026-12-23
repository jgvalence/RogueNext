// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { i18n } from "@/lib/i18n";
import { buildCardDefsMap } from "@/game/data";
import { UpgradePicker } from "./UpgradePicker";

afterEach(cleanup);

it("opens the comparison from one tap and upgrades with the chosen branch", () => {
  const onUpgrade = vi.fn();
  const { container } = render(
    <I18nextProvider i18n={i18n}>
      <UpgradePicker
        deck={[
          { instanceId: "done", definitionId: "defend", upgraded: true },
          { instanceId: "curse", definitionId: "dazed", upgraded: false },
          { instanceId: "a", definitionId: "strike", upgraded: false },
        ]}
        cardDefs={buildCardDefsMap()}
        actionLabel="Parfaire"
        onUpgrade={onUpgrade}
      />
    </I18nextProvider>
  );
  const cards = container.querySelectorAll("[data-card-reading]");
  expect(cards).toHaveLength(1);
  fireEvent.click(cards[0]!);
  expect(onUpgrade).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: / B$/ }));
  fireEvent.click(screen.getByRole("button", { name: "Parfaire B" }));
  expect(onUpgrade.mock.calls).toEqual([["a", "B"]]);
});
