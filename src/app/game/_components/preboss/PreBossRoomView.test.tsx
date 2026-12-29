// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { i18n } from "@/lib/i18n";
import { allCardDefinitions } from "@/game/data";
import { PreBossRoomView } from "./PreBossRoomView";

afterEach(cleanup);

it("can always be left without fighting, even at full HP with nothing to upgrade", () => {
  const onHeal = vi.fn();
  render(
    <I18nextProvider i18n={i18n}>
      <PreBossRoomView
        playerCurrentHp={80}
        playerMaxHp={80}
        relicIds={[]}
        deck={[{ instanceId: "a", definitionId: "strike", upgraded: true }]}
        cardDefs={new Map(allCardDefinitions.map((card) => [card.id, card]))}
        hasToughGuardians
        onHeal={onHeal}
        onUpgrade={vi.fn()}
        onFight={vi.fn()}
      />
    </I18nextProvider>
  );
  const [heal, upgrade] = screen.getAllByRole("button") as HTMLButtonElement[];
  expect(upgrade!.disabled).toBe(true);
  fireEvent.click(heal!);
  expect(onHeal).toHaveBeenCalledOnce();
});

it.each([
  [true, /Une fois sur deux/],
  [false, /fragment de relique/],
])(
  "announces the odds of a strong guardian only where they exist (%s)",
  async (hasToughGuardians, text) => {
    await i18n.changeLanguage("fr");
    render(
      <I18nextProvider i18n={i18n}>
        <PreBossRoomView
          playerCurrentHp={80}
          playerMaxHp={80}
          relicIds={[]}
          deck={[]}
          cardDefs={new Map()}
          hasToughGuardians={hasToughGuardians}
          onHeal={vi.fn()}
          onUpgrade={vi.fn()}
          onFight={vi.fn()}
        />
      </I18nextProvider>
    );
    expect(screen.getByText(text)).toBeInTheDocument();
  }
);

it("says what the guardian of the last floor brings to the Library", async () => {
  await i18n.changeLanguage("fr");
  const view = (guardianResources?: string) => (
    <I18nextProvider i18n={i18n}>
      <PreBossRoomView
        playerCurrentHp={80}
        playerMaxHp={80}
        relicIds={[]}
        deck={[]}
        cardDefs={new Map()}
        hasToughGuardians
        guardianResources={guardianResources}
        onHeal={vi.fn()}
        onUpgrade={vi.fn()}
        onFight={vi.fn()}
      />
    </I18nextProvider>
  );
  const { rerender } = render(view("6 Ambre"));
  expect(screen.getByText("Affronter le gardien (+6 Ambre)")).toBeVisible();
  // The odds stay in the text, the gain is on the badge only.
  expect(screen.getByText(/Une fois sur deux/)).not.toHaveTextContent(/Ambre/);
  rerender(view());
  expect(screen.getByText("Affronter le gardien")).toBeVisible();
});
