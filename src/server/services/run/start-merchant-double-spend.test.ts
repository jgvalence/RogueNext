// @vitest-environment node
import { isDeepStrictEqual } from "node:util";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  applyStartMerchantOffer,
  completeStartMerchant,
  getStartMerchantReservedResources,
  getStartMerchantTransitionError,
  type StartMerchantOffer,
} from "@/game/engine/merchant";
import type { RunState } from "@/game/schemas/run-state";
import { saveRunStateSchema } from "./run-validation";
import { createRunForUser, endRunForUser } from "./run-lifecycle.service";
import { saveRunStateForUser } from "./run-persistence.service";
import {
  getProgressionAction,
  unlockStoryAction,
} from "@/server/actions/progression";

// TECH-03 · Les achats du marchand de départ ne sont débités qu'en fin de
// partie. La Bibliothèque ne doit pas pouvoir dépenser ces mêmes Pages.

type StoredProgression = {
  userId: string;
  resources: Record<string, number>;
  unlockedStoryIds: string[];
  winsByDifficulty: Record<string, number>;
  totalRuns: number;
  wonRuns: number;
};

const store = vi.hoisted(() => ({
  runs: [] as Array<{
    id: string;
    userId: string;
    seed: string;
    status: string;
    state: unknown;
    createdAt: Date;
  }>,
  progression: null as StoredProgression | null,
  nextId: 1,
  transactionOptions: [] as unknown[],
}));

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
      create: async ({ data }: { data: Record<string, unknown> }) => {
        store.progression = {
          resources: {},
          unlockedStoryIds: [],
          winsByDifficulty: {},
          totalRuns: 0,
          wonRuns: 0,
          ...clone(data),
        } as unknown as StoredProgression;
        return store.progression;
      },
      update: async ({ data }: { data: Record<string, unknown> }) => {
        store.progression = { ...store.progression!, ...clone(data) };
        return store.progression;
      },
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
    $transaction: async (
      callback: (tx: typeof db) => unknown,
      options?: unknown
    ) => {
      store.transactionOptions.push(options);
      return callback(db);
    },
  },
}));
vi.mock("@/server/services/progression-stats.service", () => ({
  incrementRunStatsInternal: async () => {
    if (store.progression) store.progression.totalRuns += 1;
  },
  normalizeDifficultyMap: (value: unknown) =>
    (value as Record<string, number> | null) ?? {},
}));
vi.mock("@/lib/auth/helpers", () => ({
  requireAuth: async () => ({ id: USER }),
}));

const USER = "user-merchant";
const STORY = "encyclopedie_du_savoir"; // 11 Pages, sans prérequis

const goldOffer: StartMerchantOffer = {
  id: "test-gold",
  type: "BONUS_GOLD",
  name: "Bourse",
  description: "",
  cost: { PAGES: 15 },
  goldAmount: 20,
};

function storedState(runId: string): RunState {
  return store.runs.find((run) => run.id === runId)!.state as RunState;
}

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

/** Achète l'offre au marchand de départ puis le quitte, comme le client. */
async function buyAndLeaveStartMerchant(runId: string) {
  const bought = applyStartMerchantOffer(storedState(runId), goldOffer);
  expect(bought.startMerchantSpentResources).toEqual({ PAGES: 15 });
  expect(await save(runId, completeStartMerchant(bought))).toBe(true);
}

beforeEach(() => {
  store.runs = [];
  store.nextId = 1;
  store.transactionOptions = [];
  store.progression = {
    userId: USER,
    resources: { PAGES: 20 },
    unlockedStoryIds: [],
    winsByDifficulty: {},
    totalRuns: 3,
    wonRuns: 0,
  };
  db.deepEqual = isDeepStrictEqual;
});

describe("échange de ressources à la Bibliothèque", () => {
  const resources = () => store.progression?.resources;

  it("complète ce qui manque à deux pour une, sur demande seulement", async () => {
    store.progression!.resources = { PAGES: 7, RUNES: 9, __COMPTEUR: 50 };
    expect((await unlockStoryAction({ storyId: STORY })).success).toBe(false);
    expect(resources()?.PAGES).toBe(7);

    const result = await unlockStoryAction({ storyId: STORY, exchange: true });
    expect(result.success).toBe(true);
    expect(store.progression?.unlockedStoryIds).toEqual([STORY]);
    expect(resources()).toMatchObject({ PAGES: 0, RUNES: 1, __COMPTEUR: 50 });
  });

  it("refuse un échange qui ne suffit pas, sans rien débiter", async () => {
    store.progression!.resources = { PAGES: 7, RUNES: 7, __COMPTEUR: 50 };
    const result = await unlockStoryAction({ storyId: STORY, exchange: true });
    expect(result.success).toBe(false);
    expect(store.progression?.unlockedStoryIds).toEqual([]);
    expect(resources()).toEqual({ PAGES: 7, RUNES: 7, __COMPTEUR: 50 });
  });

  it("n'échange pas des Pages déjà engagées au marchand de départ", async () => {
    store.progression!.resources = { PAGES: 20, RUNES: 11 };
    const { runId } = await createRunForUser(USER, "exchange");
    await buyAndLeaveStartMerchant(runId);
    // Cinq Pages libres : il en manque six, soit douze Runes.
    const result = await unlockStoryAction({ storyId: STORY, exchange: true });
    expect(result.success).toBe(false);
    expect(resources()).toMatchObject({ PAGES: 20, RUNES: 11 });
  });
});

describe("TECH-03 · double dépense du marchand de départ", () => {
  it("refuse une histoire payée avec des Pages déjà engagées au marchand", async () => {
    const { runId } = await createRunForUser(USER, "merchant-first");
    await buyAndLeaveStartMerchant(runId);

    const result = await unlockStoryAction({ storyId: STORY });

    expect(result.success).toBe(false);
    expect(store.progression?.unlockedStoryIds).toEqual([]);
    expect(store.progression?.resources.PAGES).toBe(20);

    await endRunForUser({ userId: USER, runId, status: "ABANDONED" });
    expect(store.progression?.resources.PAGES).toBe(5);
  });

  it("garde tout le budget réservé tant que le marchand de départ est ouvert", async () => {
    await createRunForUser(USER, "merchant-open");

    const view = await getProgressionAction();
    expect(view.success && view.data.progression.resources.PAGES).toBe(0);
    expect(view.success && view.data.progression.reservedResources).toEqual({
      PAGES: 20,
    });
    expect((await unlockStoryAction({ storyId: STORY })).success).toBe(false);
  });

  it("autorise le reliquat et débite chaque achat une seule fois", async () => {
    store.progression!.resources.PAGES = 31;
    const { runId } = await createRunForUser(USER, "merchant-then-library");
    await buyAndLeaveStartMerchant(runId);

    const view = await getProgressionAction();
    expect(view.success && view.data.progression.resources.PAGES).toBe(16);

    store.transactionOptions = [];
    const unlocked = await unlockStoryAction({ storyId: STORY });
    expect(unlocked.success).toBe(true);
    expect(unlocked.success && unlocked.data.resources.PAGES).toBe(5);
    expect(store.progression?.resources.PAGES).toBe(20);
    // Lecture, contrôle et débit dans une seule transaction sérialisable.
    expect(store.transactionOptions).toEqual([
      expect.objectContaining({ isolationLevel: "Serializable" }),
    ]);

    await endRunForUser({ userId: USER, runId, status: "ABANDONED" });
    // 31 − 15 (marchand) − 11 (histoire) : rien n'est offert ni payé deux fois.
    expect(store.progression?.resources.PAGES).toBe(5);
    expect(store.progression?.unlockedStoryIds).toEqual([STORY]);
  });

  it("débite l'achat sauvegardé même si le client envoie une valeur périmée", async () => {
    const { runId } = await createRunForUser(USER, "stale-client");
    await buyAndLeaveStartMerchant(runId);

    await endRunForUser({
      userId: USER,
      runId,
      status: "ABANDONED",
      startMerchantSpentResources: {},
    });

    expect(store.progression?.resources.PAGES).toBe(5);
  });

  it("refuse une sauvegarde qui efface un achat, change le budget ou rouvre le marchand", async () => {
    const { runId } = await createRunForUser(USER, "tampered-client");
    await buyAndLeaveStartMerchant(runId);
    const saved = storedState(runId);

    await expect(
      save(runId, { ...saved, startMerchantSpentResources: {} })
    ).rejects.toThrow("Start merchant spending cannot decrease");
    await expect(
      save(runId, { ...saved, startMerchantResourcePool: { PAGES: 0 } })
    ).rejects.toThrow("Start merchant pool cannot change");
    await expect(
      save(runId, { ...saved, startMerchantCompleted: false })
    ).rejects.toThrow("Start merchant cannot reopen");
    expect(storedState(runId)).toEqual(saved);

    // Une sauvegarde ordinaire passe toujours, et les Pages restent réservées.
    expect(await save(runId, { ...saved, gold: saved.gold + 1 })).toBe(true);
    expect((await unlockStoryAction({ storyId: STORY })).success).toBe(false);
  });

  it("accepte la première sauvegarde d'une partie antérieure au marchand", async () => {
    const { runId } = await createRunForUser(USER, "legacy-save");
    const run = store.runs.find((entry) => entry.id === runId)!;
    const legacy = JSON.parse(JSON.stringify(run.state)) as Record<
      string,
      unknown
    >;
    for (const key of [
      "startMerchantResourcePool",
      "startMerchantSpentResources",
      "startMerchantPurchasedOfferIds",
      "startMerchantCompleted",
    ]) {
      delete legacy[key];
    }
    run.state = legacy;

    // Le chargeur complète ces champs ; le client les renvoie tels quels.
    const resumed = {
      ...(legacy as unknown as RunState),
      startMerchantResourcePool: { PAGES: 20 },
      startMerchantSpentResources: {},
      startMerchantPurchasedOfferIds: [],
      startMerchantCompleted: true,
    };
    expect(await save(runId, resumed)).toBe(true);
    await expect(
      save(runId, { ...storedState(runId), startMerchantCompleted: false })
    ).rejects.toThrow("Start merchant cannot reopen");
  });

  it("ne débite que des monnaies de biome en fin de partie", async () => {
    // Drapeau de compte que la validation accepte aussi dans les dépenses
    // (la même liste sert aux gains de partie).
    const lootFlag = "__RUN_CONDITION_CARD__strike";
    store.progression!.resources[lootFlag] = 1;
    const { runId } = await createRunForUser(USER, "account-flags");
    const saved = storedState(runId);
    expect(
      await save(runId, {
        ...saved,
        startMerchantSpentResources: { [lootFlag]: 1 },
      })
    ).toBe(true);

    await endRunForUser({ userId: USER, runId, status: "ABANDONED" });

    expect(store.progression?.resources[lootFlag]).toBe(1);
    expect(store.progression?.resources.PAGES).toBe(20);
  });

  it("ne réserve rien sans partie ni après la fin de partie", async () => {
    let view = await getProgressionAction();
    expect(view.success && view.data.progression.reservedResources).toBe(
      undefined
    );

    const { runId } = await createRunForUser(USER, "ended");
    await buyAndLeaveStartMerchant(runId);
    await endRunForUser({ userId: USER, runId, status: "ABANDONED" });

    view = await getProgressionAction();
    expect(view.success && view.data.progression.resources.PAGES).toBe(5);
    expect(view.success && view.data.progression.reservedResources).toBe(
      undefined
    );
  });
});

describe("getStartMerchantTransitionError", () => {
  it("laisse le marchand avancer et ignore les clés de compte du budget", () => {
    const before = {
      startMerchantResourcePool: { PAGES: 20, __TUTORIAL_FLAG: 1 },
      startMerchantSpentResources: { PAGES: 5 },
      startMerchantCompleted: false,
    };
    expect(
      getStartMerchantTransitionError(before, {
        startMerchantResourcePool: { PAGES: 20 },
        startMerchantSpentResources: { PAGES: 9, RUNES: 1 },
        startMerchantCompleted: true,
      })
    ).toBeNull();
    expect(getStartMerchantTransitionError({}, before)).toBeNull();
    expect(
      getStartMerchantTransitionError(before, {
        ...before,
        startMerchantResourcePool: undefined,
      })
    ).toBe("Start merchant pool cannot change");
  });
});

describe("getStartMerchantReservedResources", () => {
  it("réserve le budget entier quand le marchand est ouvert, sinon les achats", () => {
    const open = {
      startMerchantResourcePool: { PAGES: 20, RUNES: 3 },
      startMerchantSpentResources: { PAGES: 5 },
      startMerchantCompleted: false,
    };
    expect(getStartMerchantReservedResources(open)).toEqual({
      PAGES: 20,
      RUNES: 3,
    });
    expect(
      getStartMerchantReservedResources({
        ...open,
        startMerchantCompleted: true,
      })
    ).toEqual({ PAGES: 5 });
  });

  it("reprend la déduction du chargeur pour les anciennes sauvegardes", () => {
    const account = { PAGES: 12, __TUTORIAL_FLAG: 1 };
    expect(
      getStartMerchantReservedResources(
        { floor: 1, currentRoom: 0, combat: null },
        account
      )
    ).toEqual({ PAGES: 12 });
    expect(
      getStartMerchantReservedResources(
        { floor: 1, currentRoom: 3, combat: null },
        account
      )
    ).toEqual({});
    expect(getStartMerchantReservedResources(null, account)).toEqual({});
  });
});
