import { localizeEnemyName } from "@/lib/i18n/entity-text";

/** "Medusa, Fenrir and Anansi", in the language of the page. */
export const listBossNames = (bossIds: string[], language: string): string =>
  new Intl.ListFormat(language, { type: "conjunction" }).format(
    bossIds.map((id) => localizeEnemyName(id, id))
  );
