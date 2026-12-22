import { afterAll, describe, expect, it } from "vitest";
import { allCardDefinitions, getCardDefinitionById } from "@/game/data";
import { i18n } from "@/lib/i18n";
import { localizeEnemyName } from "@/lib/i18n/entity-text";
import { localizeCardName } from "./card-text";

const t = i18n.t.bind(i18n);

function nameIn(_locale: "fr" | "en", cardId: string): string {
  const definition = getCardDefinitionById(cardId);
  if (!definition) throw new Error(`Unknown card ${cardId}`);
  return localizeCardName(definition, t);
}

describe("localizeCardName", () => {
  afterAll(async () => {
    await i18n.changeLanguage("fr");
  });

  it("names bestiary cards from the localized enemy name", async () => {
    await i18n.changeLanguage("fr");
    const frenchDraugr = localizeEnemyName("draugr", "Draugr");
    expect(nameIn("fr", "bestiary_normal_draugr")).toBe(
      `Dossier : ${frenchDraugr}`
    );
    expect(nameIn("fr", "bestiary_elite_valkyrie")).toMatch(/^Trophée : /);
    expect(nameIn("fr", "bestiary_elite_valkyrie")).not.toMatch(/Trophy/);

    await i18n.changeLanguage("en");
    expect(nameIn("en", "bestiary_normal_draugr")).toBe("Draugr Dossier");
    expect(nameIn("en", "bestiary_elite_valkyrie")).toMatch(/ Trophy$/);
  });

  it("never shows a French catalogue name in English or an English one in French", async () => {
    await i18n.changeLanguage("en");
    expect(nameIn("en", "marque_page")).toBe("Page Marker");
    expect(nameIn("en", "tempete_d_encre")).toBe("Ink Storm");

    await i18n.changeLanguage("fr");
    expect(nameIn("fr", "recursive_scratch")).toBe("Griffure Récursive");
    expect(nameIn("fr", "eagle_knight_sun_dive")).toBe("Plongeon Solaire");
    expect(nameIn("fr", "defend")).toBe("Défense");
  });

  it("gives every collectible card a non-empty name in both languages", async () => {
    for (const locale of ["fr", "en"] as const) {
      await i18n.changeLanguage(locale);
      for (const card of allCardDefinitions) {
        expect(
          localizeCardName(card, t).trim().length,
          card.id
        ).toBeGreaterThan(0);
      }
    }
  });
});
