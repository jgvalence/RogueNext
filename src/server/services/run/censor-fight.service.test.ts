// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestRunState } from "@/test/factories/game-state";
import { readBestCensorDifficulty } from "@/game/engine/censor-fight";

const db = vi.hoisted(() => {
  const store = {
    run: null as null | {
      id: string;
      userId: string;
      status: string;
      state: Record<string, unknown>;
    },
    resources: {} as Record<string, number>,
  };
  const client = {
    run: {
      findUnique: async () => store.run,
      update: async ({ data }: { data: { state: Record<string, unknown> } }) =>
        Object.assign(store.run!, data),
    },
    userProgression: {
      findUnique: async () => ({ resources: store.resources }),
      update: async ({
        data,
      }: {
        data: { resources: Record<string, number> };
      }) => Object.assign(store, data),
    },
  };
  return {
    store,
    prisma: {
      ...client,
      $transaction: (work: (tx: typeof client) => unknown) => work(client),
    },
  };
});
vi.mock("@/lib/db/prisma", () => ({ prisma: db.prisma }));

import { recordCensorFightForUser } from "./censor-fight.service";

const won = { won: true, turns: 9, hpLeft: 21 };
const record = (fight = won, userId = "hero") =>
  recordCensorFightForUser({ userId, runId: "run-1", fight });

beforeEach(() => {
  db.store.resources = { PAGES: 5 };
  db.store.run = {
    id: "run-1",
    userId: "hero",
    status: "VICTORY",
    state: { ...makeTestRunState({ selectedDifficultyLevel: 2 }) },
  };
});

describe("recording the last fight", () => {
  it("writes it on the run and on the account, once", async () => {
    const before = structuredClone(db.store.run!.state);
    expect(await record()).toBe(true);
    expect(db.store.run).toMatchObject({
      status: "VICTORY",
      state: { ...before, censorFight: won },
    });
    expect(readBestCensorDifficulty(db.store.resources)).toBe(2);

    expect(await record({ won: false, turns: 1, hpLeft: 0 })).toBe(false);
    expect(db.store.run!.state.censorFight).toEqual(won);
  });

  it("refuses a run that is not won, a D0 run and the run of another", async () => {
    db.store.run!.status = "DEFEAT";
    expect(await record()).toBe(false);
    db.store.run!.status = "VICTORY";
    db.store.run!.state.selectedDifficultyLevel = 0;
    expect(await record()).toBe(false);
    db.store.run!.state.selectedDifficultyLevel = 1;
    await expect(record(won, "someone else")).rejects.toThrow();
    expect(db.store.resources).toEqual({ PAGES: 5 });
  });
});
