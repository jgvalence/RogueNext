// @vitest-environment node
import { isDeepStrictEqual } from "node:util";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { applyEventChoice, EVENTS } from "@/game/engine/run-events";
import { createGameReducer } from "@/app/game/_providers/game-reducer";
import {
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
} from "@/game/data";
import { createRNG } from "@/game/engine/rng";
import type { RunState } from "@/game/schemas/run-state";
import { saveRunStateSchema } from "./run-validation";
import {
  createRunForUser,
  endRunForUser,
  getActiveRunSnapshotForUser,
} from "./run-lifecycle.service";
import { saveRunStateForUser } from "./run-persistence.service";

type StoredProgression = {
  userId: string;
  resources: Record<string, number>;
  unlockedStoryIds: string[];
  winsByDifficulty: Record<string, number>;
  totalRuns: number;
  wonRuns: number;
};

// Base en mémoire : runs et progression d'un seul compte, sans réseau.
const store = vi.hoisted(() => {
  type StoredRun = {
    id: string;
    userId: string;
    seed: string;
    status: string;
    state: unknown;
    createdAt: Date;
    endedAt?: Date;
  };
  const state = {
    runs: [] as StoredRun[],
    progression: null as StoredProgression | null,
    nextId: 1,
    stats: [] as string[],
  };
  return state;
});

const db = vi.hoisted(() => {
  const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));
  const matches = (
    run: { id: string; userId: string; status: string; state: unknown },
    where: Record<string, unknown>,
    deepEqual: (a: unknown, b: unknown) => boolean
  ) =>
    (where.id === undefined || run.id === where.id) &&
    (where.userId === undefined || run.userId === where.userId) &&
    (where.status === undefined || run.status === where.status) &&
    (where.state === undefined ||
      deepEqual(run.state, (where.state as { equals: unknown }).equals));
  const fake = {
    deepEqual: (_a: unknown, _b: unknown) => false,
    run: {
      findUnique: async ({ where }: { where: { id: string } }) =>
        store.runs.find((run) => run.id === where.id) ?? null,
      findMany: async ({ where }: { where: Record<string, unknown> }) =>
        store.runs.filter((run) => matches(run, where, fake.deepEqual)),
      findFirst: async ({ where }: { where: Record<string, unknown> }) =>
        [...store.runs]
          .reverse()
          .find((run) => matches(run, where, fake.deepEqual)) ?? null,
      updateMany: async ({
        where,
        data,
      }: {
        where: Record<string, unknown>;
        data: Record<string, unknown>;
      }) => {
        const targets = store.runs.filter((run) =>
          matches(run, where, fake.deepEqual)
        );
        for (const run of targets) {
          Object.assign(
            run,
            data.state ? { ...data, state: clone(data.state) } : data
          );
        }
        return { count: targets.length };
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: { state: unknown };
      }) => {
        const run = store.runs.find((entry) => entry.id === where.id)!;
        run.state = clone(data.state);
        return run;
      },
      create: async ({
        data,
      }: {
        data: { userId: string; seed: string; state: unknown; status: string };
      }) => {
        const run = {
          id: `run-${store.nextId++}`,
          userId: data.userId,
          seed: data.seed,
          status: data.status,
          state: clone(data.state),
          createdAt: new Date(),
        };
        store.runs.push(run);
        return run;
      },
    },
    userProgression: {
      findUnique: async () =>
        store.progression ? clone(store.progression) : null,
      upsert: async ({
        create,
        update,
      }: {
        create: Record<string, unknown>;
        update: Record<string, unknown>;
      }) => {
        store.progression = store.progression
          ? { ...store.progression, ...clone(update) }
          : ({
              resources: {},
              unlockedStoryIds: [],
              winsByDifficulty: {},
              totalRuns: 0,
              wonRuns: 0,
              ...clone(create),
            } as unknown as StoredProgression);
        return store.progression;
      },
    },
    runSummary: { create: async () => ({}) },
    pvpDeckSnapshot: { create: async () => ({}) },
  };
  return fake;
});

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    ...db,
    $transaction: async (callback: (tx: typeof db) => unknown) => callback(db),
  },
}));
vi.mock("@/server/services/progression-stats.service", () => ({
  incrementRunStatsInternal: async (_userId: string, status: string) => {
    store.stats.push(status);
    if (store.progression) store.progression.totalRuns += 1;
  },
}));

const USER = "user-scribe";
const scene1 = EVENTS.find((event) => event.id === "scribe_1_first_meeting")!;
const scene2 = EVENTS.find((event) => event.id === "scribe_2_lost_words")!;

function storedState(runId: string): RunState {
  return store.runs.find((run) => run.id === runId)!.state as RunState;
}

function scribeResources() {
  return Object.fromEntries(
    Object.entries(store.progression?.resources ?? {}).filter(([key]) =>
      key.startsWith("__SCRIBE_")
    )
  );
}

/** Sauvegarde client : passe par le schéma strict de l'action serveur. */
async function save(runId: string, state: RunState) {
  const validated = saveRunStateSchema.parse({
    runId,
    state: JSON.parse(JSON.stringify(state)),
  });
  return saveRunStateForUser({
    userId: USER,
    runId,
    state: validated.state as RunState,
  });
}

async function playScene(runId: string, event = scene1, choiceIndex = 1) {
  const before = storedState(runId);
  const after = applyEventChoice(before, event, choiceIndex);
  expect(await save(runId, after)).toBe(true);
  return storedState(runId);
}

beforeEach(() => {
  store.runs = [];
  store.nextId = 1;
  store.stats = [];
  // Compte ayant déjà joué : pas de partie guidée.
  store.progression = {
    userId: USER,
    resources: { PAGES: 5 },
    unlockedStoryIds: [],
    winsByDifficulty: {},
    totalRuns: 3,
    wonRuns: 0,
  };
  db.deepEqual = isDeepStrictEqual;
});

describe("NAR-02d · reprise et intégrité du souvenir du Scribe", () => {
  it("garde une sauvegarde avant choix sans souvenir et la reprend telle quelle", async () => {
    const { runId } = await createRunForUser(USER, "before-choice");
    const resumed = await getActiveRunSnapshotForUser(USER);
    expect(resumed.run?.state.scribeChoices).toEqual({});
    expect(resumed.run?.state.scribeMemory).toEqual({});
    // Fermeture avant le choix : abandon par un nouveau départ.
    await createRunForUser(USER, "after-close");
    expect(store.runs.find((run) => run.id === runId)?.status).toBe(
      "ABANDONED"
    );
    expect(scribeResources()).toEqual({});
  });

  it("reprend une sauvegarde après choix sans perdre la réponse", async () => {
    const { runId } = await createRunForUser(USER, "after-choice");
    await playScene(runId, scene1, 2);
    const resumed = await getActiveRunSnapshotForUser(USER);
    expect(resumed.run?.state.scribeChoices).toEqual({
      scribe_1_first_meeting: -1,
    });
    expect(resumed.run?.state.currentRoom).toBe(1);
    // Rien n'est écrit au compte tant que la partie continue.
    expect(scribeResources()).toEqual({});
  });

  it("enregistre une seule fois malgré une seconde validation et une seconde clôture", async () => {
    const { runId } = await createRunForUser(USER, "double");
    const played = await playScene(runId, scene1, 1);
    expect(applyEventChoice(played, scene1, 2)).toBe(played);

    expect(
      await endRunForUser({ userId: USER, runId, status: "ABANDONED" })
    ).toBe(true);
    const afterFirst = structuredClone(store.progression);
    expect(scribeResources()).toEqual({ __SCRIBE_1_ATT: 3 });

    expect(
      await endRunForUser({ userId: USER, runId, status: "ABANDONED" })
    ).toBe(true);
    expect(store.progression).toEqual(afterFirst);
    expect(store.stats).toEqual(["ABANDONED"]);
  });

  it("refuse une synchronisation tardive après la clôture", async () => {
    const { runId } = await createRunForUser(USER, "late");
    const beforeChoice = storedState(runId);
    await playScene(runId, scene1, 1);
    await endRunForUser({ userId: USER, runId, status: "ABANDONED" });

    // Un onglet resté ouvert renvoie une autre réponse après la fin.
    const stale = applyEventChoice(beforeChoice, scene1, 2);
    expect(await save(runId, stale)).toBe(false);
    expect(scribeResources()).toEqual({ __SCRIBE_1_ATT: 3 });
  });

  it("refuse une sauvegarde concurrente qui remplacerait la réponse", async () => {
    const { runId } = await createRunForUser(USER, "concurrent");
    const beforeChoice = storedState(runId);
    await playScene(runId, scene1, 1);
    const stale = applyEventChoice(beforeChoice, scene1, 2);
    expect(await save(runId, stale)).toBe(false);
    expect(storedState(runId).scribeChoices).toEqual({
      scribe_1_first_meeting: 1,
    });
  });

  it("conserve la réponse après une défaite et la relit au départ suivant", async () => {
    const { runId } = await createRunForUser(USER, "defeat");
    const played = await playScene(runId, scene1, 0);
    const defeated = { ...played, status: "DEFEAT" as const };
    expect(
      await endRunForUser({
        userId: USER,
        runId,
        status: "DEFEAT",
        finalState: defeated,
      })
    ).toBe(true);
    expect(scribeResources()).toEqual({ __SCRIBE_1_ATT: 2 });

    const next = await createRunForUser(USER, "after-defeat");
    expect(next.state.scribeMemory).toEqual({ scribe_1_first_meeting: 0 });
    expect(scene1.condition?.(next.state)).toBe(false);
    expect(scene2.condition?.(next.state)).toBe(true);
  });

  it("abandonne la partie précédente au départ et lit aussitôt son souvenir", async () => {
    const { runId } = await createRunForUser(USER, "implicit-abandon");
    await playScene(runId, scene1, 1);
    const next = await createRunForUser(USER, "next");
    expect(store.runs.find((run) => run.id === runId)?.status).toBe(
      "ABANDONED"
    );
    expect(next.state.scribeMemory).toEqual({ scribe_1_first_meeting: 1 });
  });

  it("ne retient pas un choix jamais sauvegardé (limite connue)", async () => {
    const { runId } = await createRunForUser(USER, "unsaved");
    // Le choix existe côté client mais la sauvegarde n'est pas partie.
    applyEventChoice(storedState(runId), scene1, 1);
    const next = await createRunForUser(USER, "unsaved-next");
    expect(scribeResources()).toEqual({});
    expect(next.state.scribeMemory).toEqual({});
    expect(scene1.condition?.(next.state)).toBe(true);
  });

  it("garde le souvenir quand le joueur change de héros", async () => {
    store.progression!.resources = { __SCRIBE_1_ATT: 3 };
    store.progression!.totalRuns = 20;
    const { state } = await createRunForUser(USER, "hero");
    expect(state.pendingCharacterChoices?.length ?? 0).toBeGreaterThan(1);
    const reducer = createGameReducer({
      cardDefs: buildCardDefsMap(),
      enemyDefs: buildEnemyDefsMap(),
      allyDefs: buildAllyDefsMap(),
      rng: createRNG("hero"),
    });
    const other = state.pendingCharacterChoices!.find(
      (id) => id !== state.characterId
    )!;
    const chosen = reducer(state, {
      type: "CHOOSE_CHARACTER",
      payload: { characterId: other },
    });
    expect(chosen.characterId).toBe(other);
    expect(chosen.scribeMemory).toEqual({ scribe_1_first_meeting: 1 });
  });

  it("lit les clés d'un ancien compte et ne les écrase pas avec une ancienne partie en cours", async () => {
    // Ancien compte : valeurs écrites par l'ancienne règle « dernière réponse ».
    store.progression!.resources = { __SCRIBE_1_ATT: 1, __SCRIBE_2_ATT: 3 };
    const { runId } = await createRunForUser(USER, "legacy");
    // Partie en cours créée avant le champ scribeMemory.
    const legacy = { ...storedState(runId) } as Partial<RunState>;
    delete legacy.scribeMemory;
    store.runs.find((run) => run.id === runId)!.state = legacy;

    const resumed = await getActiveRunSnapshotForUser(USER);
    expect(resumed.run?.state.scribeMemory).toBeUndefined();
    // Comportement d'avant : la chaîne repart de la scène 1 dans cette partie.
    expect(scene1.condition?.(resumed.run!.state)).toBe(true);

    await playScene(runId, scene1, 1);
    await endRunForUser({ userId: USER, runId, status: "ABANDONED" });
    expect(scribeResources()).toEqual({ __SCRIBE_1_ATT: 1, __SCRIBE_2_ATT: 3 });

    const next = await createRunForUser(USER, "legacy-next");
    expect(next.state.scribeMemory).toEqual({
      scribe_1_first_meeting: -1,
      scribe_2_lost_words: 1,
    });
  });
});
