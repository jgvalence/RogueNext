import { describe, expect, it } from "vitest";
import { allCardDefinitions, buildCardDefsMap } from "../data";
import { getCharacterById } from "../data/characters";
import { addCardToRunDeck, generateCombatRewards } from "../engine/rewards";
import { applyDifficultyToRun, createNewRun } from "../engine/run";
import { createRNG } from "../engine/rng";
import { DEFAULT_META_BONUSES } from "../schemas/meta";

const cardDefs = buildCardDefsMap();

/** How often each card is offered in the first three rewards of a new account. */
function countEarlyOffers(hero: string, starts: number) {
  const starters = getCharacterById(hero).starterDeckIds.map(
    (id) => cardDefs.get(id)!
  );
  const seen = new Map<string, number>();
  for (let start = 0; start < starts; start++) {
    const seed = `early-${hero}-${start}`;
    const rng = createRNG(seed);
    let run = applyDifficultyToRun(
      createNewRun(
        seed,
        seed,
        starters,
        rng,
        DEFAULT_META_BONUSES,
        [],
        undefined,
        allCardDefinitions,
        [],
        [0],
        0,
        null,
        {},
        {},
        [],
        {},
        [hero]
      ),
      0
    );
    for (let fight = 0; fight < 3; fight++) {
      const { cardChoices } = generateCombatRewards(
        1,
        fight,
        false,
        false,
        1,
        allCardDefinitions,
        rng,
        "LIBRARY",
        run.relicIds,
        run.unlockedCardIds,
        [],
        0,
        0,
        undefined,
        0,
        0,
        0,
        [],
        1,
        false,
        hero,
        run.deck,
        70,
        80
      );
      expect(new Set(cardChoices.map((card) => card.id)).size).toBe(3);
      for (const card of cardChoices) {
        seen.set(card.id, (seen.get(card.id) ?? 0) + 1);
      }
      run = addCardToRunDeck(run, rng.pick(cardChoices).id);
    }
  }
  return seen;
}

describe("first rewards of a new account", () => {
  // Before 2026-12-23, one card filled 70% of the Librarian's first rewards.
  it.each(["scribe", "bibliothecaire", "griot"])(
    "does not keep offering the same card to %s",
    (hero) => {
      const starts = 200;
      const seen = countEarlyOffers(hero, starts);
      expect(seen.size).toBeGreaterThanOrEqual(18);
      for (const [cardId, count] of seen) {
        expect(count / starts, cardId).toBeLessThan(1.25);
      }
    }
  );
});
