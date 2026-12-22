import { relicDefinitions } from "@/game/data/relics";
import {
  normalizeEntityFallbackText,
  normalizeRelicFallbackName,
} from "@/lib/i18n/fallback-text";
import { RELIC_TEXTS } from "@/lib/i18n/relic-texts";

export type RelicTextLocale = "en" | "fr";

export interface LocalizedRelicTextEntry {
  name: string;
  description: string;
}

function buildRelicTexts(
  locale: RelicTextLocale
): Record<string, LocalizedRelicTextEntry> {
  return Object.fromEntries(
    relicDefinitions.map((relic) => {
      const text = RELIC_TEXTS[relic.id]?.[locale];
      return [
        relic.id,
        {
          name:
            text?.[0] ??
            normalizeRelicFallbackName(relic.id, relic.name, locale),
          description:
            text?.[1] ?? normalizeEntityFallbackText(relic.description, locale),
        },
      ];
    })
  );
}

const RELIC_TEXT_RESOURCES: Record<
  RelicTextLocale,
  Record<string, LocalizedRelicTextEntry>
> = { en: buildRelicTexts("en"), fr: buildRelicTexts("fr") };

export function getRelicTextEntry(
  locale: RelicTextLocale,
  relicId: string
): LocalizedRelicTextEntry | undefined {
  return RELIC_TEXT_RESOURCES[locale][relicId];
}

export function getAllRelicTextEntries(
  locale: RelicTextLocale
): Record<string, LocalizedRelicTextEntry> {
  return RELIC_TEXT_RESOURCES[locale];
}
