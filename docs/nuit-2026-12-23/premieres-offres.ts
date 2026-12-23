/**
 * REJ-01 : que voit un compte neuf en D0 avant son quatrième combat ?
 * Usage : npx tsx --no-cache docs/nuit-2026-12-23/premieres-offres.ts [départs]
 */
import { allCardDefinitions, buildCardDefsMap } from "../../src/game/data";
import { getCharacterById } from "../../src/game/data/characters";
import { matchesCardCharacter } from "../../src/game/engine/card-filters";
import { getCardArchetypeTags } from "../../src/game/engine/card-archetypes";
import { generateCombatRewards } from "../../src/game/engine/rewards";
import { addCardToRunDeck } from "../../src/game/engine/rewards";
import { applyDifficultyToRun, createNewRun } from "../../src/game/engine/run";
import { createRNG } from "../../src/game/engine/rng";
import { DEFAULT_META_BONUSES } from "../../src/game/schemas/meta";

const starts = Number(process.argv[2] ?? 1000);
const defs = buildCardDefsMap();
const pct = (n: number, d: number) => `${Math.round((100 * n) / d)} %`;

// Griot et Fou se débloquent après quelques parties : même compte neuf, à titre de comparaison.
for (const hero of ["scribe", "bibliothecaire", "griot", "fou"]) {
  const starters = getCharacterById(hero).starterDeckIds.map(
    (id) => defs.get(id)!
  );
  const starterTags = new Set(
    starters.flatMap((card) => getCardArchetypeTags(card))
  );
  const seen: Record<string, number> = {};
  const tagRuns: Record<string, number> = {};
  const offers: string[][] = [];
  const tagsPerOffer: number[] = [];
  let pool = 0,
    openings = 0;
  for (let i = 0; i < starts; i++) {
    const seed = `rej01-${hero}-${i}`;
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
    const eligible = allCardDefinitions.filter(
      (card) =>
        run.unlockedCardIds.includes(card.id) &&
        !card.isStarterCard &&
        matchesCardCharacter(card, hero)
    );
    pool = eligible.length;
    const runCards: string[] = [];
    const runTags = new Set<string>();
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
      const tags = new Set(
        cardChoices.flatMap((card) => getCardArchetypeTags(card))
      );
      tagsPerOffer.push(tags.size);
      for (const tag of tags) runTags.add(tag);
      for (const card of cardChoices) {
        runCards.push(card.id);
        seen[card.id] = (seen[card.id] ?? 0) + 1;
      }
      run = addCardToRunDeck(run, rng.pick(cardChoices).id);
    }
    if ([...runTags].some((tag) => !starterTags.has(tag as never))) openings++;
    for (const tag of runTags) tagRuns[tag] = (tagRuns[tag] ?? 0) + 1;
    offers.push(runCards);
  }
  let shared = 0,
    identical = 0,
    size = 0;
  for (let i = 1; i < offers.length; i++) {
    const before = new Set(offers[i - 1]);
    const now = new Set(offers[i]);
    const common = [...now].filter((id) => before.has(id)).length;
    shared += common;
    size += now.size;
    if (common === now.size) identical++;
  }
  const top = Object.entries(seen).sort((a, b) => b[1] - a[1]);
  console.log(`\n## ${hero} · ${starts} départs`);
  console.log(
    `Cartes possibles : ${pool} · cartes différentes vues : ${top.length}`
  );
  console.log(
    `Orientations du deck de départ : ${[...starterTags].join(", ")}`
  );
  console.log(
    `Orientations par récompense : ${(tagsPerOffer.reduce((a, b) => a + b, 0) / tagsPerOffer.length).toFixed(1)} · une seule ou aucune : ${pct(tagsPerOffer.filter((n) => n <= 1).length, tagsPerOffer.length)}`
  );
  console.log(
    `Départs où une orientation absente du deck de départ est proposée : ${pct(openings, starts)}`
  );
  console.log(
    `Cartes déjà vues à la tentative précédente : ${pct(shared, size)} · tentatives identiques : ${identical}`
  );
  console.log(
    `Orientation vue avant le 4e combat : ${Object.entries(tagRuns)
      .sort((a, b) => b[1] - a[1])
      .map(([tag, n]) => `${tag} ${pct(n, starts)}`)
      .join(", ")}`
  );
  console.log(
    `Plus proposées : ${top
      .slice(0, 8)
      .map(([id, n]) => `${id} ${pct(n, starts)}`)
      .join(", ")}`
  );
  console.log(
    `Moins proposées : ${top
      .slice(-5)
      .map(([id, n]) => `${id} ${pct(n, starts)}`)
      .join(", ")}`
  );
}
