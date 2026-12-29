import { afterEach, describe, expect, it } from "vitest";
import { allCardDefinitions } from "@/game/data";
import {
  getCardUnlockDetails,
  readUnlockProgressFromResources,
} from "@/game/engine/card-unlocks";
import { i18n } from "@/lib/i18n";
import { describeCardUnlock } from "./card-unlock-text";

const details = getCardUnlockDetails(
  allCardDefinitions,
  readUnlockProgressFromResources({}),
  []
);
const textOf = (id: string) =>
  describeCardUnlock(
    details[id]!.rule,
    allCardDefinitions.find((card) => card.id === id)!.characterId,
    i18n.t
  );

describe("how to unlock a card", () => {
  afterEach(() => i18n.changeLanguage("fr"));

  it.each(["fr", "en"])("never shows a technical name (%s)", async (locale) => {
    await i18n.changeLanguage(locale);
    for (const id of Object.keys(details)) {
      expect(textOf(id), id).not.toMatch(
        /undefined|\{\{|collection\.|\w_\w|\(s\)/
      );
    }
  });

  it("says it in the language of the page", async () => {
    expect(textOf("meditation")).toBe(
      "Terminer 1 expédition passée par : La Bibliothèque (avec La Bibliothécaire) + Restaurer l’histoire « Grimoire des Index »"
    );
    await i18n.changeLanguage("en");
    expect(textOf("void_touch")).toMatch(/^Defeat \d elites?: /);
  });
});
