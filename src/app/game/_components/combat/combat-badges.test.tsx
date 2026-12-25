import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { beforeAll, describe, expect, it } from "vitest";
import { i18n } from "@/lib/i18n";
import { PlayerForecast } from "./combat-badges";

const wrapper = ({ children }: { children: ReactNode }) => (
  <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
);
beforeAll(async () => {
  await i18n.changeLanguage("fr");
});

const box = () => document.querySelector("[data-incoming-damage]");

describe("PlayerForecast", () => {
  it("says that a covered attack costs no HP and where the Armor comes from", () => {
    render(
      <PlayerForecast incoming={{ total: 8, hpLoss: 0 }} blockGain={5} />,
      { wrapper }
    );
    expect(screen.getByText("Prévu : 0 PV perdu")).toBeInTheDocument();
    expect(screen.getByText("+5 Armure en fin de tour")).toBeInTheDocument();
    expect(box()).toHaveAttribute("data-level", "covered");
  });

  it("gives the HP about to be lost", () => {
    render(<PlayerForecast incoming={{ total: 15, hpLoss: 11 }} />, {
      wrapper,
    });
    expect(box()).toHaveTextContent("Prévu : −11 PV");
    expect(box()).not.toHaveTextContent("fin de tour");
  });

  it("stays hidden without an attack and warns about a hidden one", () => {
    const none = { total: 0, hpLoss: 0 };
    const { rerender } = render(<PlayerForecast incoming={none} />, {
      wrapper,
    });
    expect(box()).toBeNull();
    rerender(<PlayerForecast incoming={none} uncertain />);
    expect(box()).toHaveTextContent("Prévu : ?");
    rerender(<PlayerForecast incoming={{ total: 8, hpLoss: 0 }} uncertain />);
    expect(box()).toHaveTextContent("Prévu : 0 PV perdu + ?");
    expect(box()).toHaveAttribute("data-level", "unknown");
  });
});
