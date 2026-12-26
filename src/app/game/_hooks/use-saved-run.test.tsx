import { renderHook, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { makeQueryClient } from "@/lib/query/client";
import { makeTestRunState } from "@/test/factories/game-state";
import { useSavedRun } from "./use-saved-run";

const { load } = vi.hoisted(() => ({ load: vi.fn() }));
vi.mock("@/server/actions/run", () => ({ getActiveRunAction: load }));

const serverHolds = (currentRoom: number) =>
  load.mockResolvedValue({
    success: true,
    data: { run: { state: makeTestRunState({ currentRoom }) } },
  });

describe("useSavedRun", () => {
  it("never resumes from the copy read during an earlier visit", async () => {
    const client = makeQueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const rooms: Array<number | undefined> = [];
    const visit = () =>
      renderHook(
        () => {
          const { data } = useSavedRun("run-1");
          rooms.push(data?.run?.state.currentRoom);
        },
        { wrapper }
      );

    serverHolds(0);
    const first = visit();
    await waitFor(() => expect(rooms.at(-1)).toBe(0));
    first.unmount();
    // Leaving through the home page takes at least one frame.
    await new Promise((resolve) => setTimeout(resolve, 10));

    rooms.length = 0;
    serverHolds(12);
    visit();
    await waitFor(() => expect(rooms.at(-1)).toBe(12));
    expect(rooms).not.toContain(0);
  });
});
