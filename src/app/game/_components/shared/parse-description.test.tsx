import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { getCardDefinitionById } from "@/game/data";
import { i18n } from "@/lib/i18n";
import { localizeCardDescription } from "@/lib/i18n/card-text";
import { parseDescriptionWithTooltips } from "./parse-description";

function renderCard(cardId: string) {
  const text = localizeCardDescription(getCardDefinitionById(cardId)!, i18n.t);
  return { text, ...render(parseDescriptionWithTooltips(text)) };
}

describe("keywords in a card's text", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("fr");
  });

  it("explains archiving, in every form of the word", () => {
    const { text, container } = renderCard("marque_page");
    expect(container).toHaveTextContent(text);
    fireEvent.mouseEnter(screen.getByText("Archive").parentElement!);
    expect(screen.getByText(/quitte votre main/)).toBeInTheDocument();

    renderCard("living_archive");
    expect(screen.getByText("archivée")).toHaveClass("cursor-help");
  });

  it("explains that spread stacks do not add up, beside the statuses", async () => {
    renderCard("iron_bard");
    fireEvent.mouseEnter(screen.getByText("Propage").parentElement!);
    expect(screen.getByText(/ne s’ajoutent pas/)).toBeInTheDocument();
    expect(screen.getAllByText("Saignement").length).toBeGreaterThan(1);

    await i18n.changeLanguage("en");
    renderCard("iron_bard");
    expect(screen.getByText("Spread")).toHaveClass("cursor-help");
  });
});
