import type { TFunction } from "i18next";
import { enemyDefinitions } from "@/game/data/enemies";
import { buildHistoireDefsMap } from "@/game/data/histoires";
import type { CardUnlockRule } from "@/game/engine/card-unlocks";
import { localizeEnemyName } from "./entity-text";
import { localizeStoryTitle } from "./stories";

const enemyNames = new Map(enemyDefinitions.map(({ id, name }) => [id, name]));
const stories = buildHistoireDefsMap();

/** What a player has to do to unlock a card, in the language of the page. */
export function describeCardUnlock(
  rule: CardUnlockRule,
  characterId: string | undefined,
  t: TFunction
): string {
  const inBiome = (key: "elites" | "bosses" | "runs") => {
    if (!("biome" in rule)) return "";
    const condition = t(`collection.cardUnlock.${key}`, {
      count: rule.count,
      biome: t(`biome.${rule.biome}`),
    });
    return characterId
      ? t("collection.cardUnlock.withHero", {
          condition,
          hero: t(`characters.${characterId}.name`),
        })
      : condition;
  };
  switch (rule.type) {
    case "ALWAYS":
      return t("collection.alwaysUnlocked");
    case "BIOME_ELITE_KILLS":
      return inBiome("elites");
    case "BIOME_BOSS_KILLS":
      return inBiome("bosses");
    case "BIOME_RUNS_COMPLETED":
      return inBiome("runs");
    case "ENEMY_KILLS":
      return t("collection.cardUnlock.kills", {
        count: rule.count,
        enemy: localizeEnemyName(
          rule.enemyId,
          enemyNames.get(rule.enemyId) ?? rule.enemyId
        ),
      });
    case "STORY_UNLOCK": {
      const story = stories.get(rule.storyId);
      return t("collection.cardUnlock.story", {
        story: story ? localizeStoryTitle(story, t) : rule.storyId,
      });
    }
    case "ALL_OF":
      return rule.rules
        .map((part) => describeCardUnlock(part, characterId, t))
        .join(" + ");
  }
}
