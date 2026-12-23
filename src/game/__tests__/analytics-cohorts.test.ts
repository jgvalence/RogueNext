// @vitest-environment node
import { describe, expect, it } from "vitest";
import { parseRunAnalyticsLenient } from "../schemas/analytics";
import {
  summarizeAnalyticsCohorts,
  summarizeTelemetry,
} from "../engine/analytics-cohorts";

it("separates versions and unknown experience, excluding abandonments from completed-run win rates", () => {
  const base = {
    characterId: "scribe",
    difficultyLevel: 1,
    unlockedStoryCount: 12,
    analytics: { rulesVersion: "v2", totalRunsAtStart: 8 },
  };
  const groups = summarizeAnalyticsCohorts([
    { ...base, status: "VICTORY" },
    { ...base, status: "DEFEAT" },
    { ...base, status: "ABANDONED" },
    {
      ...base,
      status: "VICTORY",
      analytics: { rulesVersion: "v1", totalRunsAtStart: 8 },
    },
    { ...base, status: "VICTORY", analytics: {} },
    { ...base, status: "VICTORY", analytics: null },
  ]);
  expect(groups).toHaveLength(3);
  expect(groups[0]).toMatchObject({
    runs: 3,
    wins: 1,
    defeats: 1,
    abandoned: 1,
    winRate: 0.5,
  });
  expect(
    groups.some(
      (group) =>
        group.label.includes("legacy") && group.label.includes("inconnue")
    )
  ).toBe(true);
});

// DATA-01 : les statistiques manquantes ou abîmées d'anciens comptes ne
// doivent ni faire planter la lecture ni retirer la partie des cohortes.
describe("lecture tolérante des statistiques (DATA-01)", () => {
  const validCombat = {
    biome: "LIBRARY",
    floor: 1,
    room: 0,
    encounterType: "NORMAL",
    enemyIds: ["ink_slime"],
    won: true,
    turns: 3,
    hpBefore: 80,
    hpAfter: 72,
    damageTaken: 8,
    inkGenerated: 2,
    inkSpent: 1,
    inkedCardsPlayed: 1,
    inkPowerUses: {},
  };

  it("lit sans perte un résumé moderne", () => {
    const parsed = parseRunAnalyticsLenient({
      rulesVersion: "v3",
      combatsWon: 4,
      combats: [validCombat],
    });
    expect(parsed.complete).toBe(true);
    expect(parsed.droppedFields).toEqual([]);
    expect(parsed.analytics.combatsWon).toBe(4);
    expect(parsed.analytics.combats[0]!.cardModePlays).toEqual({});
  });

  it.each([null, undefined])(
    "remplace une valeur absente (%s) par des compteurs vides",
    (value) => {
      const parsed = parseRunAnalyticsLenient(value);
      expect(parsed.complete).toBe(false);
      expect(parsed.droppedFields).toEqual([]);
      expect(parsed.analytics.rulesVersion).toBeUndefined();
      expect(parsed.analytics.combatsStarted).toBe(0);
    }
  );

  it.each(["texte", 42, [1, 2]])(
    "ignore une valeur qui n'est pas un objet (%j)",
    (value) => {
      const parsed = parseRunAnalyticsLenient(value);
      expect(parsed.complete).toBe(false);
      expect(parsed.droppedFields).toEqual(["$"]);
      expect(parsed.analytics.cardPlays).toEqual({});
    }
  );

  it("garde les champs lisibles et les entrées valides d'une liste abîmée", () => {
    const parsed = parseRunAnalyticsLenient({
      rulesVersion: "v1",
      totalRunsAtStart: 7,
      combatsWon: -3, // compteur négatif d'un ancien client
      cardPlays: { strike: 12 },
      combats: [validCombat, { ...validCombat, inkPowerUses: undefined }],
      rewardOffers: [
        {
          key: "1:0:initial",
          floor: 1,
          room: 0,
          cards: ["a"],
          relics: [],
          chosen: [],
          skipped: true,
        },
        { key: "cassée" },
      ],
    });
    expect(parsed.complete).toBe(false);
    expect(parsed.droppedFields.sort()).toEqual([
      "combats",
      "combatsWon",
      "rewardOffers",
    ]);
    expect(parsed.analytics).toMatchObject({
      rulesVersion: "v1",
      totalRunsAtStart: 7,
      combatsWon: 0,
      cardPlays: { strike: 12 },
    });
    expect(parsed.analytics.combats).toHaveLength(1);
    expect(parsed.analytics.rewardOffers).toHaveLength(1);
  });

  const row = {
    characterId: "scribe",
    difficultyLevel: 0,
    unlockedStoryCount: 2,
  };

  it("compte encore une partie dont les statistiques sont illisibles", () => {
    const groups = summarizeAnalyticsCohorts([
      {
        ...row,
        status: "VICTORY",
        analytics: { rulesVersion: "v2", combatsWon: -1 },
      },
      { ...row, status: "DEFEAT", analytics: { rulesVersion: "v2" } },
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({
      runs: 2,
      wins: 1,
      defeats: 1,
      incompleteAnalytics: 1,
      winRate: 0.5,
    });
  });

  it("isole la première partie scriptée et la source quand elle est fournie", () => {
    const groups = summarizeAnalyticsCohorts([
      {
        ...row,
        status: "DEFEAT",
        analytics: { rulesVersion: "v2", totalRunsAtStart: 0 },
        runConditionId: null,
      },
      {
        ...row,
        status: "VICTORY",
        analytics: { rulesVersion: "v2", totalRunsAtStart: 2 },
        runConditionId: null,
      },
      {
        ...row,
        status: "VICTORY",
        analytics: { rulesVersion: "v2", totalRunsAtStart: 2 },
        runConditionId: "quiet_pockets",
      },
      {
        ...row,
        status: "VICTORY",
        analytics: { rulesVersion: "v2", totalRunsAtStart: 2 },
      },
      {
        ...row,
        status: "DEFEAT",
        analytics: { rulesVersion: "v2", totalRunsAtStart: 2 },
        runConditionId: "infinite_mode",
      },
    ]);
    const labels = groups.map((group) => group.label);
    expect(labels).toHaveLength(5);
    expect(labels).toEqual(
      expect.arrayContaining([
        "v2 · scribe · D0 · 0–9 histoires · 1–4 runs",
        "v2 · scribe · D0 · 0–9 histoires · 1–4 runs · avec condition",
        "v2 · scribe · D0 · 0–9 histoires · 1–4 runs · sans condition",
        "v2 · scribe · D0 · 0–9 histoires · 1–4 runs · mode infini",
        "v2 · scribe · D0 · 0–9 histoires · 1re partie · sans condition",
      ])
    );
  });
});

describe("totaux de la page d'administration (DATA-01)", () => {
  const offer = {
    key: "f1-r1",
    floor: 1,
    room: 1,
    cards: ["a", "b"],
    relics: ["r"],
    chosen: [] as string[],
    skipped: false,
  };

  it("garde la partie lisible d'un résumé abîmé", () => {
    const totals = summarizeTelemetry([
      { analytics: { inkGenerated: 5, cardPlays: { a: 2 } } },
      { analytics: { inkGenerated: 3, cardPlays: "illisible" } },
      { analytics: null },
    ]);
    expect(totals.telemetryTotals.inkGenerated).toBe(8);
    expect(totals.topCardPlays).toEqual([["a", 2]]);
    expect(totals.incompleteRuns).toBe(2);
  });

  it("compte les offres prises et refusées, pas celles restées sans réponse", () => {
    const { offerStats } = summarizeTelemetry([
      {
        analytics: {
          rewardOffers: [
            { ...offer, chosen: ["a", "r"] },
            { ...offer, key: "f1-r2", skipped: true },
            { ...offer, key: "f1-r3" },
          ],
        },
      },
    ]);
    expect(offerStats.cards).toEqual([
      { id: "a", offered: 2, chosen: 1 },
      { id: "b", offered: 2, chosen: 0 },
    ]);
    expect(offerStats.relics).toEqual([{ id: "r", offered: 2, chosen: 1 }]);
  });
});
