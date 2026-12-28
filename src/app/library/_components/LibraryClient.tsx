"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { BIOME_ORDER } from "./constants";
import {
  getSlotState,
  isWithinExchange,
  isWorthRestoring,
} from "./story-state";
import { ResourceBar } from "./ResourceBar";
import { BiomeSection } from "./BiomeSection";
import { HistoireModal } from "./HistoireModal";
import { LibraryIntroTutorial } from "./LibraryIntroTutorial";
import type { Histoire, MetaProgress } from "@/game/schemas/meta";
import {
  hasPendingFirstRunGuidedStoryTutorial,
  hasSeenLibraryIntroTutorial,
  markLibraryIntroTutorialSeen,
} from "@/game/engine/library-tutorial";
import { dismissLibraryIntroTutorialAction } from "@/server/actions/progression";
import type { BiomeType } from "@/game/schemas/enums";
import { useMenuPreference } from "@/components/shared/use-menu-preference";
import { formatResourceAmount } from "@/lib/i18n/resource-text";
import { localizeStoryTitle } from "@/lib/i18n/stories";
import { FIRST_RUN_GUIDED_STORY_ID } from "@/game/engine/first-run-script";
import { STORY_EXCHANGE_RATE } from "@/game/engine/meta";

interface LibraryClientProps {
  initialProgression: MetaProgress;
  histoires: Histoire[];
}

export function LibraryClient({
  initialProgression,
  histoires,
}: LibraryClientProps) {
  const { t } = useTranslation();
  const [savedBiome, setActiveBiome] = useMenuPreference<BiomeType>(
    "library-chapter",
    "LIBRARY"
  );
  const activeBiome = BIOME_ORDER.includes(savedBiome) ? savedBiome : "LIBRARY";
  const [restoredTitle, setRestoredTitle] = useState("");
  const [libraryIntroError, setLibraryIntroError] = useState<string | null>(
    null
  );
  const [progression, setProgression] =
    useState<MetaProgress>(initialProgression);
  const [selected, setSelected] = useState<Histoire | null>(null);
  // Stories left open to read one of their prerequisites, oldest first.
  const [trail, setTrail] = useState<Histoire[]>([]);
  const [isLibraryIntroVisible, setIsLibraryIntroVisible] = useState(
    () =>
      initialProgression.totalRuns > 0 &&
      !hasSeenLibraryIntroTutorial(initialProgression.resources)
  );
  const [isDismissingLibraryIntro, setIsDismissingLibraryIntro] =
    useState(false);

  const histoiresByBiome = BIOME_ORDER.reduce<Record<string, Histoire[]>>(
    (acc, biome) => {
      acc[biome] = histoires.filter((h) => h.biome === biome);
      return acc;
    },
    {}
  );

  const totalUnlocked = progression.unlockedStoryIds.length;
  const reservedSummary = Object.entries(progression.reservedResources ?? {})
    .filter(([, amount]) => amount > 0)
    .map(([resource, amount]) => formatResourceAmount(t, resource, amount))
    .join(", ");
  const totalHistoires = histoires.length;
  const firstRunGuidedStory = histoires.find(
    (story) => story.id === FIRST_RUN_GUIDED_STORY_ID
  );
  const isFirstRunGuidedStoryTutorialVisible =
    hasPendingFirstRunGuidedStoryTutorial(progression.resources) &&
    !progression.unlockedStoryIds.includes(FIRST_RUN_GUIDED_STORY_ID);

  useEffect(() => {
    if (isLibraryIntroVisible) return;
    if (!isFirstRunGuidedStoryTutorialVisible) return;
    if (!firstRunGuidedStory) return;
    if (selected?.id === firstRunGuidedStory.id) return;
    setSelected(firstRunGuidedStory);
  }, [
    firstRunGuidedStory,
    isFirstRunGuidedStoryTutorialVisible,
    isLibraryIntroVisible,
    selected,
  ]);

  async function handleDismissLibraryIntro() {
    if (isDismissingLibraryIntro) return;
    setIsDismissingLibraryIntro(true);
    setLibraryIntroError(null);
    try {
      const result = await dismissLibraryIntroTutorialAction();
      if (!result.success) {
        setLibraryIntroError(result.error.message);
        return;
      }
      setProgression((current) => ({
        ...current,
        resources: markLibraryIntroTutorialSeen(current.resources),
      }));
      setIsLibraryIntroVisible(false);
    } catch {
      setLibraryIntroError(t("library.genericError"));
    } finally {
      setIsDismissingLibraryIntro(false);
    }
  }

  const worthRestoring = histoires.filter(
    (h) =>
      isWorthRestoring(h, progression, histoires) ||
      isWithinExchange(h, progression)
  );
  function showStory(story: Histoire) {
    setActiveBiome(story.biome);
    setSelected(story);
  }
  function goBackToStory() {
    const previous = trail[trail.length - 1];
    if (!previous) return;
    setTrail(trail.slice(0, -1));
    showStory(previous);
  }
  function closeStory() {
    const origin = trail[0] ?? selected;
    const id = origin?.id;
    if (origin) setActiveBiome(origin.biome);
    setTrail([]);
    setSelected(null);
    requestAnimationFrame(() =>
      document.getElementById("story-" + id)?.focus()
    );
  }
  return (
    <main className="menu-page">
      <div className="library-atrium">
        <header className="library-hero">
          <span className="library-eyebrow">{t("menu.libraryKicker")}</span>
          <h1>{t("library.title")}</h1>
          <p>{t("menu.libraryIntro")}</p>
          <div className="library-summary">
            <span>
              <strong>
                {totalUnlocked}/{totalHistoires}
              </strong>
              {t("menu.restored")}
            </span>
            <span>
              <strong>{worthRestoring.length}</strong>
              {t("menu.available")}
            </span>
            <span>
              <strong>{totalHistoires - totalUnlocked}</strong>
              {t("menu.remaining")}
            </span>
            <span>
              <strong>{BIOME_ORDER.length}</strong>
              {t("menu.chapters")}
            </span>
          </div>
        </header>
        <div role="status" aria-live="polite">
          {restoredTitle && (
            <p className="library-restored">
              {t("menu.storyRestored", { title: restoredTitle })}
            </p>
          )}
        </div>
        <section aria-label={t("menu.resources")}>
          <ResourceBar resources={progression.resources} />
          <p className="mt-2 text-sm text-slate-300">
            {t("library.exchangeHint", { rate: STORY_EXCHANGE_RATE })}
          </p>
          {reservedSummary && (
            <p className="library-restored" role="note">
              {t("library.reservedByActiveRun", { list: reservedSummary })}
            </p>
          )}
        </section>
        <h2 className="library-eyebrow">{t("menu.chooseChapter")}</h2>
        <nav className="library-index" aria-label={t("menu.chooseChapter")}>
          {BIOME_ORDER.map((biome) => {
            const available = worthRestoring.filter(
              (h) => h.biome === biome
            ).length;
            return (
              <button
                key={biome}
                aria-pressed={activeBiome === biome}
                onClick={() => setActiveBiome(biome)}
              >
                {t("biome." + biome)}
                {available > 0 && (
                  <small
                    aria-label={t("menu.availableCount", { count: available })}
                  >
                    +{available}
                  </small>
                )}
              </button>
            );
          })}
        </nav>
        <BiomeSection
          biome={activeBiome}
          histoires={histoiresByBiome[activeBiome] ?? []}
          progression={progression}
          onSelect={setSelected}
        />
      </div>
      {selected && (
        <HistoireModal
          key={selected.id}
          histoire={selected}
          histoires={histoires}
          progression={progression}
          slotState={getSlotState(selected, progression)}
          showFirstRunGuidedStoryTutorial={
            isFirstRunGuidedStoryTutorialVisible &&
            selected.id === FIRST_RUN_GUIDED_STORY_ID
          }
          onClose={closeStory}
          previousStory={trail[trail.length - 1]}
          onBack={goBackToStory}
          onSelectStory={(story) => {
            setTrail([...trail, selected]);
            showStory(story);
          }}
          onUnlocked={(updated) => {
            setRestoredTitle(localizeStoryTitle(selected, t));
            setProgression(updated);
            if (trail.length > 0) goBackToStory();
            else closeStory();
          }}
        />
      )}
      {isLibraryIntroVisible && (
        <LibraryIntroTutorial
          error={libraryIntroError}
          isPending={isDismissingLibraryIntro}
          onDismiss={handleDismissLibraryIntro}
        />
      )}
    </main>
  );
}
