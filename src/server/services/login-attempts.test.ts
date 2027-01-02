// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearLoginAttempts, reserveLoginAttempt } from "./login-attempts";

interface Row {
  identifier: string;
  token: string;
  expires: Date;
}
const table = vi.hoisted(() => ({ rows: [] as Row[] }));

vi.mock("@/lib/env", () => ({
  env: { NEXTAUTH_SECRET: "a-secret-that-only-serves-these-tests" },
}));
vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    verificationToken: {
      createMany: async ({ data }: { data: Row[] }) =>
        void table.rows.push(...data),
      count: async ({ where }: { where: { identifier: string } }) =>
        table.rows.filter((row) => row.identifier === where.identifier).length,
      deleteMany: async ({
        where,
      }: {
        where: {
          identifier?: { startsWith?: string; in?: string[] };
          token?: { in: string[] };
          expires?: { lt: Date };
        };
      }) => {
        table.rows = table.rows.filter(
          (row) =>
            !(
              row.identifier.startsWith(where.identifier?.startsWith ?? "") &&
              (where.identifier?.in?.includes(row.identifier) ?? true) &&
              (where.token?.in.includes(row.token) ?? true) &&
              (!where.expires || row.expires < where.expires.lt)
            )
        );
      },
    },
  },
}));

const source = { username: "Lectrice", address: "203.0.113.7" };
const tryTimes = async (times: number, from = source) => {
  const answers: boolean[] = [];
  for (let i = 0; i < times; i += 1)
    answers.push(await reserveLoginAttempt(from));
  return answers.filter(Boolean).length;
};

beforeEach(() => {
  table.rows = [];
  vi.useFakeTimers({ now: new Date("2027-01-05T10:00:00Z") });
  return () => vi.useRealTimers();
});

describe("password attempts", () => {
  it("stops after ten, then opens again a quarter of an hour later", async () => {
    expect(await tryTimes(14)).toBe(10);
    vi.advanceTimersByTime(15 * 60_000 + 1);
    expect(await reserveLoginAttempt(source)).toBe(true);
  });

  it("does not let attempts sent at once slip through", async () => {
    const answers = await Promise.all(
      Array.from({ length: 30 }, () => reserveLoginAttempt(source))
    );
    expect(answers.filter(Boolean).length).toBeLessThanOrEqual(10);
  });

  it("does not lock the player out from somewhere else", async () => {
    await tryTimes(14);
    expect(await tryTimes(1, { ...source, address: "198.51.100.2" })).toBe(1);
  });

  it("stops someone who changes address, or who tries many players", async () => {
    let allowed = 0;
    for (let i = 0; i < 9; i += 1)
      allowed += await tryTimes(10, { ...source, address: `address-${i}` });
    expect(allowed).toBe(50);

    table.rows = [];
    allowed = 0;
    for (let i = 0; i < 90; i += 1)
      allowed += await tryTimes(1, { ...source, username: `player-${i}` });
    expect(allowed).toBe(60);
  });

  it("forgets the mistakes once the password is right", async () => {
    await tryTimes(9);
    await clearLoginAttempts(source);
    expect(await tryTimes(10)).toBe(10);
  });

  it("stores neither the username nor the address", async () => {
    await reserveLoginAttempt(source);
    const stored = JSON.stringify(table.rows);
    expect(stored).not.toContain(source.username);
    expect(stored).not.toContain(source.address);
  });
});
