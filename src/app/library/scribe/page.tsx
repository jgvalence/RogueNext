import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { getProgressionAction } from "@/server/actions/progression";
import { CENSOR_ID } from "@/game/data/censor";
import { readEncounteredEnemiesFromResources } from "@/game/engine/bestiary";
import { readBestCensorDifficulty } from "@/game/engine/censor-fight";
import { readLibraryKeys } from "@/game/engine/library-keys";
import { readScribeMemoryFromResources } from "@/game/engine/scribe-memory";
import { LibraryLoadError } from "../_components/LibraryLoadError";
import { ScribeStoryClient } from "../_components/ScribeStoryClient";

export default async function ScribeStoryPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth/signin?callbackUrl=/library/scribe");

  const result = await getProgressionAction();
  if (!result.success) {
    return <LibraryLoadError scope="library" message={result.error.message} />;
  }

  const { resources, winsByDifficulty } = result.data.progression;
  return (
    <ScribeStoryClient
      memory={readScribeMemoryFromResources(resources)}
      hasMetCensor={Boolean(
        readEncounteredEnemiesFromResources(resources)[CENSOR_ID]
      )}
      bestCensorDifficulty={readBestCensorDifficulty(resources)}
      keys={readLibraryKeys(resources, winsByDifficulty)}
    />
  );
}
