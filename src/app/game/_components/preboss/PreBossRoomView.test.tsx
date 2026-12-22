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
