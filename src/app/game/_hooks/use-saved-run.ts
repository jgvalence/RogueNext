import { useQuery } from "@tanstack/react-query";
import { getActiveRunAction } from "@/server/actions/run";

/**
 * The run to resume, always read again from the server. The game saves without
 * touching this cache: a copy kept from the last visit would bring the player
 * back to where the page was opened, and the next save would erase the rest.
 */
export function useSavedRun(runId: string) {
  return useQuery({
    queryKey: ["game", "run", runId],
    queryFn: async () => {
      const result = await getActiveRunAction();
      if (!result.success) throw new Error(result.error.message);
      return result.data;
    },
    gcTime: 0,
  });
}
