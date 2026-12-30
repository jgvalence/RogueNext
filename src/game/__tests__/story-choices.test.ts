import { describe, expect, it } from "vitest";
import {
  allCardDefinitions,
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
} from "../data";
import { histoireDefinitions } from "../data/histoires";
import { computeMetaBonuses, getStoryBonusGain } from "../engine/meta";
import { generateCombatRewards } from "../engine/rewards";
import { createRNG } from "../engine/rng";
import {
  applyDifficultyToRun,
  createNewRun,
  drawNextBiomeChoices,
  drawRandomBiomeChoices,
} from "../engine/run";
import { createGameReducer } from "../../app/game/_providers/game-reducer";
import {
  deriveInitialPhase,
  getOpeningChoicePhase,
} from "../../app/game/_services/run-phase";
import { RunStateSchema, type RunState } from "../schemas/run-state";

/*
 * Stories that give a choice rather than strength, and the rule that no story
 * is ever restored for nothing.
 */

const starters = allCardDefinitions.filter((card) => card.isStarterCard);
const newRun = (stories: string[], seed = "story-choices"): RunState =>
  createNewRun(
    seed,
    seed,
    starters,
    createRNG(seed),
    computeMetaBonuses(stories),
    stories
  );
const reducer = createGameReducer({
  cardDefs: buildCardDefsMap(),
  enemyDefs: buildEnemyDefsMap(),
  allyDefs: buildAllyDefsMap(),
  rng: createRNG("story-choices"),
});

describe("no story is restored for nothing", () => {
  it("adds something whatever the order of the purchases", () => {
    for (let seed = 0; seed < 60; seed++) {
      const rng = createRNG(`order-${seed}`);
      const owned: string[] = [];
      while (owned.length < histoireDefinitions.length) {
        const open = histoireDefinitions.filter(
          (story) =>
            !owned.includes(story.id) &&
            story.prerequis.every((id) => owned.includes(id))
        );
        const story = rng.pick(open);
        const gain = getStoryBonusGain(owned, story);
        if ("value" in gain)
          expect(gain.value, `${story.id} after ${owned}`).toBeGreaterThan(0);
        expect(computeMetaBonuses([...owned, story.id])).not.toEqual(
          computeMetaBonuses(owned)
        );
        owned.push(story.id);
      }
    }
  });

  it("gives the same bonuses in the end, in any order", () => {
    const all = histoireDefinitions.map((story) => story.id);
    const rng = createRNG("shuffle");
    expect(computeMetaBonuses(rng.shuffle([...all]))).toEqual(
      computeMetaBonuses(all)
    );
  });
});

describe("The Poem of Beowulf", () => {
  const rewards = (stories: string[], isBoss = false) => {
    const run = newRun(stories);
    return generateCombatRewards(
      1,
      3,
      isBoss,
      !isBoss,
      1,
      allCardDefinitions,
      createRNG("elite"),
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
      run.unlockedRelicIds,
      1,
      false,
      "scribe",
      run.deck,
      70,
      80,
      0,
      [],
      { metaBonuses: run.metaBonuses }
    );
  };

  it("offers two different relics after an elite", () => {
    expect(rewards([]).relicChoices).toHaveLength(1);
    const ids = rewards(["le_poeme_de_beowulf"]).relicChoices.map(
      (relic) => relic.id
    );
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
  });

  it("leaves the bosses as they are", () => {
    expect(rewards(["le_poeme_de_beowulf"], true).relicChoices).toHaveLength(3);
  });
});

describe("The Cosmic Sacrifice", () => {
  const ready = (stories: string[]): RunState => ({
    ...applyDifficultyToRun(newRun(stories), 0),
    selectedRunConditionId: "vanilla_run",
    startMerchantCompleted: true,
  });

  it("removes one card, once, before the first map", () => {
    const run = ready(["le_sacrifice_cosmique"]);
    expect(deriveInitialPhase(run)).toBe("RUN_CARD_REMOVAL");
    const card = run.deck[0]!;
    const next = reducer(run, {
      type: "APPLY_STARTING_CARD_REMOVAL",
      payload: { cardInstanceId: card.instanceId },
    });
    expect(next.deck).toEqual(run.deck.slice(1));
    expect(next.analytics.cardsRemoved).toBe(1);
    expect(next.analytics.cardsRemovedById).toEqual({
      [card.definitionId]: 1,
    });
    expect(getOpeningChoicePhase(next)).toBeNull();
    const again = reducer(next, {
      type: "APPLY_STARTING_CARD_REMOVAL",
      payload: { cardInstanceId: next.deck[0]!.instanceId },
    });
    expect(again.deck).toEqual(next.deck);
  });

  it("may be turned down, and is not offered again after a reload", () => {
    const run = ready(["le_sacrifice_cosmique"]);
    const next = reducer(run, {
      type: "APPLY_STARTING_CARD_REMOVAL",
      payload: { cardInstanceId: null },
    });
    expect(next.deck).toEqual(run.deck);
    expect(next.analytics.cardsRemoved).toBe(0);
    const reloaded = RunStateSchema.parse(JSON.parse(JSON.stringify(next)));
    expect(getOpeningChoicePhase(reloaded)).toBeNull();
  });

  it("comes before the free upgrade", () => {
    const run = ready(["le_sacrifice_cosmique", "manuel_de_revision"]);
    expect(getOpeningChoicePhase(run)).toBe("RUN_CARD_REMOVAL");
    expect(
      getOpeningChoicePhase({ ...run, startingCardRemovalUsed: true })
    ).toBe("RUN_FREE_UPGRADE");
    expect(getOpeningChoicePhase(ready([]))).toBeNull();
  });
});

describe("Rite of the Black Sun", () => {
  const skip = (stories: string[], refusedCards: boolean) => {
    const run = newRun(stories);
    const next = reducer(run, {
      type: "SKIP_CARD_REWARD",
      payload: { refusedCards },
    });
    return next.gold - run.gold;
  };

  it("pays for the cards left behind, not for an empty reward", () => {
    expect(skip(["rite_du_soleil_noir"], true)).toBe(8);
    expect(skip(["rite_du_soleil_noir"], false)).toBe(0);
    expect(skip([], true)).toBe(0);
  });
});

describe("choices offered before and between floors", () => {
  it("gives one random item with the Tales of Baba Yaga", () => {
    expect(newRun([]).usableItems).toHaveLength(0);
    const items = Array.from({ length: 12 }, (_, i) => {
      const run = newRun(["contes_de_baba_yaga"], `items-${i}`);
      expect(run.usableItems).toHaveLength(1);
      return run.usableItems[0]!.definitionId;
    });
    expect(new Set(items).size).toBeGreaterThan(1);
  });

  it("offers one more starting option with Domovoi", () => {
    const offered = (stories: string[]) =>
      newRun(stories).pendingRunConditionChoices;
    expect(offered([])).toHaveLength(3);
    expect(offered(["domovoi"])).toHaveLength(4);
    // The first ones do not change: the story only adds to them.
    expect(offered(["domovoi"]).slice(0, 3)).toEqual(offered([]));
  });

  it("offers three realms with the Welsh Triads", () => {
    const { realmChoices } = computeMetaBonuses(["les_triades_galloises"]);
    const rng = () => createRNG("realms");
    for (const [two, three] of [
      [drawRandomBiomeChoices(rng()), drawRandomBiomeChoices(rng(), 1)],
      [
        drawNextBiomeChoices(rng(), 1, "VIKING"),
        drawNextBiomeChoices(rng(), 1, "VIKING", realmChoices),
      ],
    ] as const) {
      expect(two).toHaveLength(2);
      expect(new Set(three).size).toBe(3);
      expect(three.slice(0, 2)).toEqual(two);
    }
    const saved = {
      ...newRun([]),
      pendingBiomeChoices: drawRandomBiomeChoices(rng(), 1),
    };
    expect(
      RunStateSchema.parse(JSON.parse(JSON.stringify(saved)))
        .pendingBiomeChoices
    ).toHaveLength(3);
  });
});
