import { parseRunAnalyticsLenient } from "../schemas/analytics";
import { isInfiniteRunConditionId } from "./run-conditions";

export interface AnalyticsCohortRow {
  characterId: string;
  difficultyLevel: number;
  status: string;
  unlockedStoryCount: number;
  analytics: unknown;
  /**
   * Source of the run. Omit it when the caller did not select the column:
   * the label then keeps its former shape. `null` means no run condition.
   */
  runConditionId?: string | null;
}

function describeSource(row: AnalyticsCohortRow): string | null {
  if (row.runConditionId === undefined) return null;
  if (row.runConditionId === null) return "sans condition";
  return isInfiniteRunConditionId(row.runConditionId)
    ? "mode infini"
    : "avec condition";
}

function describeExperience(totalRunsAtStart: number | undefined): string {
  if (totalRunsAtStart == null) return "exp. inconnue";
  // The first run is scripted (guided map, forced elite): keep it apart.
  if (totalRunsAtStart === 0) return "1re partie";
  if (totalRunsAtStart < 5) return "1–4 runs";
  if (totalRunsAtStart < 20) return "5–19 runs";
  return "20+ runs";
}

export function summarizeAnalyticsCohorts(rows: AnalyticsCohortRow[]) {
  const groups = new Map<
    string,
    {
      label: string;
      runs: number;
      wins: number;
      defeats: number;
      abandoned: number;
      /** Runs whose stored analytics were missing or partly unreadable. */
      incompleteAnalytics: number;
      offers: number;
      skipped: number;
      cardless: number;
      unusedItems: number;
      alliesLost: number;
    }
  >();
  for (const row of rows) {
    // Never drop a run: missing statistics of older accounts still count
    // toward runs and win rate, and are reported as incomplete.
    const { analytics, complete } = parseRunAnalyticsLenient(row.analytics);
    const meta =
      row.unlockedStoryCount < 10
        ? "0–9 histoires"
        : row.unlockedStoryCount < 30
          ? "10–29 histoires"
          : "30+ histoires";
    const source = describeSource(row);
    const label = [
      analytics.rulesVersion ?? "legacy",
      row.characterId,
      `D${row.difficultyLevel}`,
      meta,
      describeExperience(analytics.totalRunsAtStart),
      ...(source ? [source] : []),
    ].join(" · ");
    const group = groups.get(label) ?? {
      label,
      runs: 0,
      wins: 0,
      defeats: 0,
      abandoned: 0,
      incompleteAnalytics: 0,
      offers: 0,
      skipped: 0,
      cardless: 0,
      unusedItems: 0,
      alliesLost: 0,
    };
    group.runs++;
    if (row.status === "VICTORY") group.wins++;
    if (row.status === "DEFEAT") group.defeats++;
    if (row.status === "ABANDONED") group.abandoned++;
    if (!complete) group.incompleteAnalytics++;
    group.offers += analytics.rewardOffers?.length ?? 0;
    group.skipped +=
      analytics.rewardOffers?.filter((offer) => offer.skipped).length ?? 0;
    group.cardless += analytics.cardlessTurnStarts;
    group.unusedItems += analytics.unusedItemsAtEnd ?? 0;
    group.alliesLost += analytics.alliesLost;
    groups.set(label, group);
  }
  return [...groups.values()]
    .sort((a, b) => b.runs - a.runs)
    .map((group) => ({
      ...group,
      winRate:
        group.wins + group.defeats > 0
          ? group.wins / (group.wins + group.defeats)
          : null,
    }));
}

type Counts = Record<string, number>;

function addCounts(target: Counts, source: Counts) {
  for (const [key, count] of Object.entries(source))
    target[key] = (target[key] ?? 0) + count;
}

const byCount = (counts: Counts) =>
  Object.entries(counts).sort((a, b) => b[1] - a[1]);

// Usage totals over every run, keeping the readable part of damaged summaries.
export function summarizeTelemetry(rows: { analytics: unknown }[]) {
  const telemetryTotals = {
    inkGenerated: 0,
    inkSpent: 0,
    inkedCardsPlayed: 0,
  };
  const inkPowerUses: Counts = {};
  const cardPlays: Counts = {};
  const cardModePlays: Counts = {};
  const upgradeBranchChoices: Counts = {};
  const cardsAdded: Counts = {};
  const cardsRemoved: Counts = {};
  const offers = {
    cards: new Map<string, { offered: number; chosen: number }>(),
    relics: new Map<string, { offered: number; chosen: number }>(),
  };
  let incompleteRuns = 0;

  for (const row of rows) {
    const { analytics, complete } = parseRunAnalyticsLenient(row.analytics);
    if (!complete) incompleteRuns++;
    telemetryTotals.inkGenerated += analytics.inkGenerated;
    telemetryTotals.inkSpent += analytics.inkSpent;
    telemetryTotals.inkedCardsPlayed += analytics.inkedCardsPlayed;
    addCounts(inkPowerUses, analytics.inkPowerUses);
    addCounts(cardPlays, analytics.cardPlays);
    addCounts(cardModePlays, analytics.cardModePlays);
    addCounts(upgradeBranchChoices, analytics.upgradeBranchChoices);
    addCounts(cardsAdded, analytics.cardsAdded);
    addCounts(cardsRemoved, analytics.cardsRemovedById);
    for (const offer of analytics.rewardOffers ?? []) {
      // The run stopped on this reward: nobody chose or refused anything.
      if (!offer.skipped && offer.chosen.length === 0) continue;
      for (const kind of ["cards", "relics"] as const) {
        for (const id of new Set(offer[kind])) {
          const entry = offers[kind].get(id) ?? { offered: 0, chosen: 0 };
          entry.offered++;
          if (offer.chosen.includes(id)) entry.chosen++;
          offers[kind].set(id, entry);
        }
      }
    }
  }

  const offerRows = (kind: keyof typeof offers) =>
    [...offers[kind]]
      .map(([id, entry]) => ({ id, ...entry }))
      .sort((a, b) => b.offered - a.offered || a.id.localeCompare(b.id));

  return {
    incompleteRuns,
    telemetryTotals,
    inkPowerUses: byCount(inkPowerUses),
    topCardPlays: byCount(cardPlays).slice(0, 15),
    cardModePlays: byCount(cardModePlays),
    upgradeBranchChoices: byCount(upgradeBranchChoices),
    cardAcquisitionStats: [
      ...new Set([...Object.keys(cardsAdded), ...Object.keys(cardsRemoved)]),
    ]
      .map((cardId) => ({
        cardId,
        added: cardsAdded[cardId] ?? 0,
        removed: cardsRemoved[cardId] ?? 0,
        played: cardPlays[cardId] ?? 0,
      }))
      .sort((left, right) => right.added - left.added),
    offerStats: { cards: offerRows("cards"), relics: offerRows("relics") },
  };
}
