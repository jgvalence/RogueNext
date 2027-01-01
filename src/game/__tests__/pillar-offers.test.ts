// @vitest-environment node
import { describe, expect, it } from "vitest";
import { allCardDefinitions, buildCardDefsMap } from "../data";
import { characterDefinitions } from "../data/characters";
import { pillarCardDefinitions } from "../data/pillar-cards";
import {
  ENOUGH_SERVANTS,
  PILLAR_CARD_IDS,
  countServants,
  findPillarToServe,
  isPillarCard,
  servesPillar,
} from "../engine/pillar-offers";
import { generateCombatRewards } from "../engine/rewards";
import { createRNG } from "../engine/rng";

const cardDefs = buildCardDefsMap();
const deckOf = (...ids: string[]) =>
  ids.map((definitionId, index) => ({
    instanceId: `${definitionId}-${index}`,
    definitionId,
    upgraded: false,
  }));

interface Draw {
  seed: string;
  hero?: string;
  floor?: number;
  room?: number;
  kind?: "normal" | "elite" | "boss";
  deck?: string[];
  offered?: string[];
}

const draw = ({
  seed,
  hero = "scribe",
  floor = 1,
  room = 0,
  kind = "normal",
  deck = ["strike"],
  offered = [],
}: Draw) =>
  generateCombatRewards(
    floor,
    room,
    kind === "boss",
    kind === "elite",
    1,
    allCardDefinitions,
    createRNG(seed),
    "GREEK",
    [],
    undefined,
    [],
    0,
    0,
    undefined,
    0,
    0,
    0,
    undefined,
    1,
    false,
    hero,
    deckOf(...deck),
    60,
    70,
    0,
    [],
    { offeredCardIds: offered }
  ).cardChoices;

const seeds = Array.from({ length: 60 }, (_, index) => `pillar-${index}`);
const isOwnPillar = (hero: string) => (card: { id: string }) =>
  isPillarCard(card.id) && cardDefs.get(card.id)?.characterId === hero;

describe("the cards a deck is built around", () => {
  it("only names cards of the game, with the twelve new ones", () => {
    for (const id of PILLAR_CARD_IDS) expect(cardDefs.has(id), id).toBe(true);
    for (const { id } of pillarCardDefinitions)
      expect(isPillarCard(id), id).toBe(true);
  });

  it("finds at least four cards that serve each of them", () => {
    for (const id of PILLAR_CARD_IDS.filter((id) => id !== "travel_journal"))
      for (const { id: hero } of characterDefinitions) {
        const owner = cardDefs.get(id)!.characterId;
        if (owner && owner !== hero) continue;
        const servants = allCardDefinitions.filter(
          (card) =>
            !card.isStarterCard &&
            card.isCollectible !== false &&
            (!card.characterId || card.characterId === hero) &&
            servesPillar(id, card)
        );
        expect(servants.length, `${id} ${hero}`).toBeGreaterThanOrEqual(4);
      }
  });

  it("counts a card once, whatever it serves, and no starting card", () => {
    const deck = deckOf("book_pyre", "odin_script", "strike", "pacte_final");
    // Odin's script burns nothing itself but feeds on what is exhausted.
    expect(countServants(deck, cardDefs)).toBe(
      deck.filter(
        ({ definitionId }) =>
          !cardDefs.get(definitionId)!.isStarterCard &&
          ["book_pyre", "odin_script"].some((id) =>
            servesPillar(id, cardDefs.get(definitionId)!)
          )
      ).length
    );
    expect(countServants(deckOf("strike", "defend"), cardDefs)).toBe(0);
  });
});

describe("rewards before the deck has a pillar", () => {
  it.each(characterDefinitions.map(({ id }) => id))(
    "shows %s one of their own before the end of the first floor",
    (hero) => {
      for (const seed of seeds) {
        expect(
          draw({ seed, hero, room: 5 }).some(isOwnPillar(hero)),
          seed
        ).toBe(true);
        expect(
          draw({ seed, hero, room: 7, kind: "boss" }).some(isOwnPillar(hero)),
          seed
        ).toBe(true);
      }
    }
  );

  it("does not count a card for everyone as one of the hero's own", () => {
    for (const seed of seeds)
      expect(
        draw({ seed, room: 5, offered: ["lectern", "bramble_hedge"] }).some(
          isOwnPillar("scribe")
        ),
        seed
      ).toBe(true);
  });

  it("leaves it to chance once one was shown, and on the next floors", () => {
    const shown = (options: Omit<Draw, "seed">) =>
      seeds.filter((seed) =>
        draw({ seed, ...options }).some(isOwnPillar("scribe"))
      ).length;
    expect(shown({ room: 5, offered: ["scriptorium"] })).toBeLessThan(30);
    expect(shown({ floor: 2, room: 5 })).toBeLessThan(30);
  });

  it("keeps the number of cards and never shows one twice", () => {
    for (const seed of seeds)
      for (const hero of ["griot", "fou"]) {
        const choices = draw({ seed, hero, room: 4 });
        expect(choices).toHaveLength(3);
        expect(new Set(choices.map(({ id }) => id)).size).toBe(3);
        expect(
          choices.filter(({ energyCost }) => energyCost >= 4).length
        ).toBeLessThan(2);
      }
  });
});

describe("rewards once the deck has a pillar", () => {
  const countServed = (pillar: string, options: Omit<Draw, "seed">) =>
    seeds.filter((seed) =>
      draw({ seed, offered: ["scriptorium"], ...options }).some((card) =>
        servesPillar(pillar, card)
      )
    ).length;

  it("brings cards that serve it more often, above all to a late deck", () => {
    const count = (...deck: string[]) =>
      countServed("scriptorium", { floor: 2, room: 1, deck });
    const servants = allCardDefinitions
      .filter(
        (card) =>
          !card.isStarterCard &&
          card.characterId === "scribe" &&
          !isPillarCard(card.id) &&
          servesPillar("scriptorium", card)
      )
      .map(({ id }) => id);
    const plain = count("strike");
    const onTime = count("scriptorium", ...servants.slice(0, 3));
    const late = count("scriptorium");
    expect(onTime).toBeGreaterThan(plain);
    expect(late).toBeGreaterThan(onTime);
    // On time, some rewards hold nothing for the deck.
    expect(onTime).toBeLessThan(seeds.length * 0.9);
  });

  it("adds one card at most, and leaves the others as they were", () => {
    for (const seed of seeds) {
      const options = { seed, floor: 2, room: 1, offered: ["scriptorium"] };
      const plain = draw({ ...options, deck: ["strike"] });
      const bent = draw({ ...options, deck: ["strike", "great_work"] });
      const changed = bent.filter(({ id }) =>
        plain.every((card) => card.id !== id)
      );
      expect(changed.length, seed).toBeLessThan(2);
      expect(bent[0]!.id).toBe(plain[0]!.id);
    }
  });

  it("stops once the deck has enough of them", () => {
    const servant = allCardDefinitions.filter(
      (card) =>
        !card.isStarterCard &&
        card.characterId === "scribe" &&
        servesPillar("scriptorium", card)
    );
    const full = [
      "scriptorium",
      ...servant.slice(0, ENOUGH_SERVANTS).map(({ id }) => id),
    ];
    for (const seed of seeds) {
      const options = { seed, floor: 3, room: 1, offered: ["scriptorium"] };
      // The draw of a deck that no pillar bends, with the same cards.
      const withoutPillar = draw({ ...options, deck: full.slice(1) });
      expect(draw({ ...options, deck: full }).map(({ id }) => id)).toEqual(
        withoutPillar.map(({ id }) => id)
      );
    }
  });

  it("takes turns between two pillars", () => {
    const deck = deckOf("book_pyre", "misfortune_collection");
    const burns = "pacte_final";
    const clogs = allCardDefinitions.find(
      (card) =>
        servesPillar("misfortune_collection", card) &&
        !servesPillar("book_pyre", card)
    )!.id;
    expect(findPillarToServe(deck, cardDefs, [])).toBe("book_pyre");
    expect(findPillarToServe(deck, cardDefs, [burns])).toBe(
      "misfortune_collection"
    );
    expect(findPillarToServe(deck, cardDefs, [burns, clogs])).toBe("book_pyre");
    // Every deck serves the Travel Journal: its turn never comes.
    expect(
      findPillarToServe(deckOf("travel_journal", "book_pyre"), cardDefs, [
        burns,
      ])
    ).toBe("book_pyre");
  });

  it("does not fill a deck with costly cards for the Lectern", () => {
    const costly = allCardDefinitions.filter(
      (card) => servesPillar("lectern", card) && !card.characterId
    );
    const deck = (count: number) =>
      deckOf("lectern", ...costly.slice(0, count).map(({ id }) => id));
    expect(findPillarToServe(deck(3), cardDefs, [])).toBe("lectern");
    expect(findPillarToServe(deck(4), cardDefs, [])).toBeUndefined();
  });

  it("leaves elites alone", () => {
    for (const seed of seeds.slice(0, 20)) {
      const options = { seed, floor: 2, kind: "elite" as const };
      expect(draw({ ...options, deck: ["scriptorium"] })).toEqual(
        draw({ ...options, deck: ["strike"] })
      );
    }
  });
});
