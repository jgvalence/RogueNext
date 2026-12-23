// @vitest-environment node
import { describe, expect, it } from "vitest";
import { buildCardDefsMap } from "@/game/data";
import { getCharacterById } from "@/game/data/characters";
import { deriveRunBuildArchetype } from "../engine/run-analytics";
import { getCardArchetypeTags } from "../engine/card-archetypes";

const cardDefs = buildCardDefsMap();
const deckOf = (ids: string[]) =>
  ids.map((definitionId, index) => ({
    instanceId: `c${index}`,
    definitionId,
    upgraded: false,
  }));
const starterIds = (hero: string) => getCharacterById(hero).starterDeckIds;
const poisonCard = [...cardDefs.values()].find(
  (card) =>
    !card.isStarterCard && getCardArchetypeTags(card).join() === "POISON"
);

describe("archétype de fin de partie (DATA-01)", () => {
  it("ignore les cartes inconnues et classe un deck vide en mixte", () => {
    expect(deriveRunBuildArchetype(deckOf([]), cardDefs)).toBe("mixed");
    expect(deriveRunBuildArchetype(deckOf(["carte_supprimee"]), cardDefs)).toBe(
      "mixed"
    );
  });

  it("reconnaît un deck dominé par un archétype ajouté en cours de partie", () => {
    expect(poisonCard).toBeDefined();
    const deck = deckOf([
      ...starterIds("scribe"),
      ...Array(8).fill(poisonCard!.id),
    ]);
    expect(deriveRunBuildArchetype(deck, cardDefs)).toBe("poison");
  });

  it.each(["scribe", "bibliothecaire", "griot", "fou"])(
    "classe le deck de départ seul de %s en mixte",
    (hero) => {
      expect(deriveRunBuildArchetype(deckOf(starterIds(hero)), cardDefs)).toBe(
        "mixed"
      );
    }
  );
});
