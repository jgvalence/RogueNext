// @vitest-environment node
import { expect, it, vi } from "vitest";
import { createRunAction } from "./run";

const createRunForUser = vi.hoisted(() => vi.fn());
vi.mock("@/server/services/run/run-lifecycle.service", () => ({
  createRunForUser,
  endRunForUser: vi.fn(),
  getActiveRunSnapshotForUser: vi.fn(),
}));
vi.mock("@/lib/auth/helpers", () => ({
  requireAuth: async () => ({ id: "u" }),
}));
vi.mock("@/lib/db/prisma", () => ({ prisma: {} }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

it("starts a run on the server's own seed, whatever the browser sends", async () => {
  createRunForUser.mockResolvedValue({ runId: "r", state: {} });
  const forged = createRunAction as (input: unknown) => Promise<unknown>;
  await forged({ seed: "rehearsed" });
  expect(createRunForUser).toHaveBeenCalledWith("u");
});
