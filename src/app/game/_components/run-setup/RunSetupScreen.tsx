"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  RogueButton,
  RogueCollapse,
  RogueTag,
  RogueTooltip,
} from "@/components/ui/rogue";
import { useTranslation } from "react-i18next";
import type { CardDefinition } from "@/game/schemas/cards";
import type { AllyDefinition } from "@/game/schemas/entities";
import type { RunState } from "@/game/schemas/run-state";
import {
  FIRST_CLEAR_RESOURCE_MULTIPLIER,
  hasFirstClearBonus,
} from "@/game/engine/difficulty";
import { getFloorFormat } from "@/game/engine/floor-format";
import { RESOURCES_PER_ELITE } from "@/game/engine/meta";
import {
  getKeysDuringRun,
  LIBRARY_KEY_COUNT,
} from "@/game/engine/library-keys";
import { getHeroTrait } from "@/game/engine/opening-traits";
import { createRNG } from "@/game/engine/rng";
import {
  addInitialCharacterCardUnlocks,
  computeUnlockedCardIds,
  onEnterBiome,
} from "@/game/engine/card-unlocks";
import { drawStartingUncommonCardChoices } from "@/game/engine/run";
import {
  generateStartMerchantOffers,
  getRemainingStartMerchantResources,
  type StartMerchantOffer,
} from "@/game/engine/merchant";
import {
  INFINITE_RUN_CONDITION_ID,
  VANILLA_RUN_CONDITION_ID,
  getRunConditionById,
  normalizeRunConditionId,
} from "@/game/engine/run-conditions";
import {
  localizeCardDescription,
  localizeCardName,
} from "@/lib/i18n/card-text";
import {
  describeAlly,
  localizeAllyName,
  localizeRelicDescription,
  localizeRelicName,
  localizeUsableItemDescription,
  localizeUsableItemName,
} from "@/lib/i18n/entity-text";
import { formatResourceAmount } from "@/lib/i18n/resource-text";
import {
  localizeRunConditionDescription,
  localizeRunConditionName,
} from "@/lib/i18n/run-condition-text";
import { characterDefinitions } from "@/game/data/characters";
import { KeyIcon } from "@/components/shared/LibraryKeys";
import { CharacterPortrait } from "../shared/CharacterPortrait";
import { useOpenAtTop } from "../shared/use-open-at-top";
import { usePointerContext } from "../../_hooks/use-media-query";
import { keepFrenchSpacing } from "@/lib/i18n/french-spacing";
import { relicDefinitions } from "@/game/data/relics";
import { buildNormalConditionChoices } from "./run-condition-choices";

interface RunSetupScreenProps {
  runState: RunState;
  cardDefs: Map<string, CardDefinition>;
  allyDefs: Map<string, AllyDefinition>;
  showFirstRunTutorial?: boolean;
  onContinue: (draft: RunSetupDraft) => void;
}

export interface RunSetupDraft {
  characterId: string;
  difficultyLevel: number | null;
  modeConditionId: string | null;
  normalConditionId: string | null;
  selectedStartingBonusCardId: string | null;
  selectedStartOffers: StartMerchantOffer[];
}

function canAfford(
  remaining: Record<string, number>,
  offer: StartMerchantOffer
): boolean {
  return Object.entries(offer.cost).every(
    ([resource, amount]) => (remaining[resource] ?? 0) >= (amount ?? 0)
  );
}

function getOfferTypeLabel(type: StartMerchantOffer["type"]): string {
  switch (type) {
    case "CARD":
      return "startMerchant.offerType.CARD";
    case "RELIC":
      return "startMerchant.offerType.RELIC";
    case "USABLE_ITEM":
      return "startMerchant.offerType.USABLE_ITEM";
    case "ALLY":
      return "startMerchant.offerType.ALLY";
    case "BONUS_GOLD":
      return "startMerchant.offerType.BONUS_GOLD";
    case "BONUS_MAX_HP":
      return "startMerchant.offerType.BONUS_MAX_HP";
    default:
      return "startMerchant.offerType.default";
  }
}

const START_MERCHANT_RESOURCE_KEYS = [
  "PAGES",
  "RUNES",
  "LAURIERS",
  "GLYPHES",
  "FRAGMENTS",
  "OBSIDIENNE",
  "AMBRE",
  "SCEAUX",
  "MASQUES",
] as const;

const FIRST_RUN_TUTORIAL_STEP_KEYS = [
  "chooseDifficulty",
  "pickMode",
  "planRoute",
  "combatFlow",
  "endOfRun",
] as const;

const FIRST_RUN_TUTORIAL_RESTRICTED_STEP_KEYS = [
  "chooseDifficulty",
  "planRoute",
  "combatFlow",
  "endOfRun",
] as const;

const PANLIBRARIUM_INTRO_STEPS = ["memory", "mission", "journey"] as const;

const DIFFICULTY_LEVELS = [0, 1, 2, 3, 4, 5] as const;

export function RunSetupScreen({
  runState,
  cardDefs,
  allyDefs,
  showFirstRunTutorial = false,
  onContinue,
}: RunSetupScreenProps) {
  const { t } = useTranslation();
  const pointerContext = usePointerContext();
  const [introStepIndex, setIntroStepIndex] = useState(0);
  const [introCompleted, setIntroCompleted] = useState(false);

  const initialCharacterId = runState.characterId ?? "scribe";
  const initialDifficulty = runState.selectedDifficultyLevel;
  const initialSelectedOfferIds = useMemo(
    () => runState.startMerchantPurchasedOfferIds ?? [],
    [runState.startMerchantPurchasedOfferIds]
  );
  const [draftCharacterId, setDraftCharacterId] = useState(initialCharacterId);
  const [draftDifficulty, setDraftDifficulty] = useState<number | null>(
    initialDifficulty
  );
  const savedConditionId =
    normalizeRunConditionId(runState.selectedRunConditionId) ??
    VANILLA_RUN_CONDITION_ID;
  const isInfiniteSaved = savedConditionId === INFINITE_RUN_CONDITION_ID;
  const initialModeConditionId = isInfiniteSaved
    ? INFINITE_RUN_CONDITION_ID
    : VANILLA_RUN_CONDITION_ID;
  const initialNormalConditionId = isInfiniteSaved
    ? VANILLA_RUN_CONDITION_ID
    : savedConditionId;
  const [draftModeConditionId, setDraftModeConditionId] = useState<string>(
    initialModeConditionId
  );
  const [draftNormalConditionId, setDraftNormalConditionId] = useState<string>(
    initialNormalConditionId
  );
  const [
    draftSelectedStartingBonusCardId,
    setDraftSelectedStartingBonusCardId,
  ] = useState<string | null>(null);
  const [draftSelectedOfferIds, setDraftSelectedOfferIds] = useState<string[]>(
    initialSelectedOfferIds
  );
  const isFirstRunSetupRestricted =
    showFirstRunTutorial || Boolean(runState.firstRunScript?.enabled);
  const showRunTypeChoice = !isFirstRunSetupRestricted;
  const tutorialStepKeys = isFirstRunSetupRestricted
    ? FIRST_RUN_TUTORIAL_RESTRICTED_STEP_KEYS
    : FIRST_RUN_TUTORIAL_STEP_KEYS;
  const draftUnlockProgress = useMemo(
    () =>
      onEnterBiome(
        runState.cardUnlockProgress ?? {
          enteredBiomes: {},
          biomeRunsCompleted: {},
          eliteKillsByBiome: {},
          bossKillsByBiome: {},
          byCharacter: {},
        },
        runState.currentBiome ?? "LIBRARY",
        draftCharacterId
      ),
    [runState.cardUnlockProgress, runState.currentBiome, draftCharacterId]
  );
  const draftUnlockedCardIds = useMemo(
    () =>
      addInitialCharacterCardUnlocks(
        computeUnlockedCardIds(
          [...cardDefs.values()],
          draftUnlockProgress,
          runState.unlockedStoryIdsSnapshot ?? [],
          runState.enemyKillCounts ?? {}
        ),
        draftCharacterId
      ),
    [
      cardDefs,
      draftCharacterId,
      draftUnlockProgress,
      runState.unlockedStoryIdsSnapshot,
      runState.enemyKillCounts,
    ]
  );
  const offers = useMemo(
    () =>
      generateStartMerchantOffers(
        {
          ...runState,
          cardUnlockProgress: draftUnlockProgress,
          unlockedCardIds: draftUnlockedCardIds,
        },
        [...cardDefs.values()],
        [...allyDefs.values()],
        createRNG(`${runState.seed}-start-merchant`),
        draftCharacterId
      ),
    [
      runState,
      cardDefs,
      allyDefs,
      draftCharacterId,
      draftUnlockProgress,
      draftUnlockedCardIds,
    ]
  );

  useEffect(() => {
    setDraftCharacterId(initialCharacterId);
    setDraftDifficulty(initialDifficulty);
    setDraftModeConditionId(initialModeConditionId);
    setDraftNormalConditionId(initialNormalConditionId);
    setDraftSelectedStartingBonusCardId(null);
    setDraftSelectedOfferIds([...initialSelectedOfferIds]);
  }, [
    initialCharacterId,
    initialDifficulty,
    initialModeConditionId,
    initialNormalConditionId,
    initialSelectedOfferIds,
  ]);

  const startingStoryCardChoices = useMemo(() => {
    if (
      !runState.metaBonuses?.startingUncommonCardChoice ||
      runState.startingBonusCardApplied
    ) {
      return [];
    }
    return drawStartingUncommonCardChoices(
      [...cardDefs.values()],
      createRNG(
        `${runState.seed}-starting-uncommon-choice-${draftCharacterId}`
      ),
      draftCharacterId,
      draftUnlockedCardIds
    );
  }, [
    cardDefs,
    draftCharacterId,
    draftUnlockedCardIds,
    runState.metaBonuses?.startingUncommonCardChoice,
    runState.seed,
    runState.startingBonusCardApplied,
  ]);

  useEffect(() => {
    setDraftSelectedStartingBonusCardId((current) =>
      current && startingStoryCardChoices.some((card) => card.id === current)
        ? current
        : null
    );
  }, [startingStoryCardChoices]);

  const fallbackCharacterChoices = useMemo(() => {
    const knownChoices = Object.keys(runState.difficultyMaxByCharacter ?? {});
    if (knownChoices.length === 0) return [initialCharacterId];
    const knownSet = new Set(knownChoices);
    return characterDefinitions
      .map((character) => character.id)
      .filter((characterId) => knownSet.has(characterId));
  }, [runState.difficultyMaxByCharacter, initialCharacterId]);

  const characterChoices = useMemo(() => {
    const pendingCharacterChoices = runState.pendingCharacterChoices ?? [];
    if (pendingCharacterChoices.length > 0) return pendingCharacterChoices;
    return fallbackCharacterChoices;
  }, [runState.pendingCharacterChoices, fallbackCharacterChoices]);

  const difficultyChoices = useMemo(() => {
    const difficultyMaxByCharacter = runState.difficultyMaxByCharacter ?? {};
    const characterMax = difficultyMaxByCharacter[draftCharacterId];
    if (typeof characterMax === "number" && Number.isFinite(characterMax)) {
      const max = Math.max(0, Math.floor(characterMax));
      return Array.from({ length: max + 1 }, (_, index) => index);
    }
    const fallback = runState.pendingDifficultyLevels ?? [0];
    return fallback.length > 0 ? fallback : [0];
  }, [
    draftCharacterId,
    runState.difficultyMaxByCharacter,
    runState.pendingDifficultyLevels,
  ]);

  // A level this hero cannot play is dropped; a single one needs no choice.
  const selectedDifficulty =
    draftDifficulty !== null && difficultyChoices.includes(draftDifficulty)
      ? draftDifficulty
      : difficultyChoices.length === 1
        ? difficultyChoices[0]!
        : null;
  // One key for each difficulty won, whoever the hero (library-keys.ts).
  const accountKeys = getKeysDuringRun({
    unlockedDifficultyLevelSnapshot: Math.max(
      0,
      ...Object.values(runState.difficultyMaxByCharacter ?? {})
    ),
    winsByDifficultySnapshot: runState.winsByDifficultySnapshot,
  });
  const lockedDifficulties = DIFFICULTY_LEVELS.filter(
    (level) => !difficultyChoices.includes(level)
  );

  // The offered order stays fixed: picking a card must not move it.
  const normalConditionChoices = useMemo(
    () =>
      buildNormalConditionChoices(
        runState.pendingRunConditionChoices ?? [],
        draftNormalConditionId
      ),
    [runState.pendingRunConditionChoices, draftNormalConditionId]
  );

  const draftSelectedOfferIdSet = useMemo(
    () => new Set(draftSelectedOfferIds),
    [draftSelectedOfferIds]
  );
  const draftSelectedOffers = useMemo(
    () => offers.filter((offer) => draftSelectedOfferIdSet.has(offer.id)),
    [offers, draftSelectedOfferIdSet]
  );
  const remainingResources = useMemo(() => {
    const base = getRemainingStartMerchantResources(runState);
    const remaining: Record<string, number> = {};
    for (const resource of START_MERCHANT_RESOURCE_KEYS) {
      remaining[resource] = base[resource] ?? 0;
    }
    for (const offer of draftSelectedOffers) {
      for (const [resource, amount] of Object.entries(offer.cost)) {
        remaining[resource] = Math.max(
          0,
          (remaining[resource] ?? 0) - (amount ?? 0)
        );
      }
    }
    return remaining;
  }, [runState, draftSelectedOffers]);

  const missingChoiceKey =
    selectedDifficulty === null
      ? "runSetup.missingDifficulty"
      : startingStoryCardChoices.length > 0 &&
          draftSelectedStartingBonusCardId === null
        ? "runSetup.missingStartingCard"
        : null;

  const visibleResources = Object.entries(remainingResources).filter(
    ([, amount]) => amount > 0
  );

  const toggleDraftStartOffer = (offer: StartMerchantOffer): void => {
    const isSelected = draftSelectedOfferIdSet.has(offer.id);
    if (isSelected) {
      setDraftSelectedOfferIds((prev) =>
        prev.filter((offerId) => offerId !== offer.id)
      );
      return;
    }
    if (!canAfford(remainingResources, offer)) return;
    setDraftSelectedOfferIds((prev) => [...prev, offer.id]);
  };

  const handleContinue = (): void => {
    if (missingChoiceKey) return;
    onContinue({
      characterId: draftCharacterId,
      difficultyLevel: selectedDifficulty,
      modeConditionId: isFirstRunSetupRestricted
        ? VANILLA_RUN_CONDITION_ID
        : draftModeConditionId,
      normalConditionId: isFirstRunSetupRestricted
        ? VANILLA_RUN_CONDITION_ID
        : draftModeConditionId === VANILLA_RUN_CONDITION_ID
          ? draftNormalConditionId
          : null,
      selectedStartingBonusCardId: draftSelectedStartingBonusCardId,
      selectedStartOffers: draftSelectedOffers,
    });
  };

  const showPanlibrariumIntro = showFirstRunTutorial && !introCompleted;
  const introStep = PANLIBRARIUM_INTRO_STEPS[introStepIndex] ?? "memory";
  const isLastIntroStep =
    introStepIndex === PANLIBRARIUM_INTRO_STEPS.length - 1;
  const screenRef = useRef<HTMLDivElement>(null);
  useOpenAtTop(screenRef, showPanlibrariumIntro ? introStep : "setup");

  const getOfferName = (offer: StartMerchantOffer): string => {
    switch (offer.type) {
      case "CARD": {
        const card = offer.cardId ? cardDefs.get(offer.cardId) : undefined;
        return card ? localizeCardName(card, t) : offer.name;
      }
      case "RELIC":
        return localizeRelicName(offer.relicId, offer.name);
      case "USABLE_ITEM":
        return localizeUsableItemName(offer.usableItemId, offer.name);
      case "ALLY":
        return localizeAllyName(offer.allyId, offer.name);
      case "BONUS_GOLD":
        return t("startMerchant.bonusGoldName");
      case "BONUS_MAX_HP":
        return t("startMerchant.bonusMaxHpName");
      default:
        return offer.name;
    }
  };

  const getOfferDescription = (offer: StartMerchantOffer): string => {
    switch (offer.type) {
      case "CARD": {
        const card = offer.cardId ? cardDefs.get(offer.cardId) : undefined;
        return card ? localizeCardDescription(card, t) : offer.description;
      }
      case "RELIC":
        return localizeRelicDescription(offer.relicId, offer.description);
      case "USABLE_ITEM":
        return localizeUsableItemDescription(
          offer.usableItemId,
          offer.description
        );
      case "ALLY": {
        const ally = offer.allyId ? allyDefs.get(offer.allyId) : undefined;
        return ally ? describeAlly(ally, t) : offer.description;
      }
      case "BONUS_GOLD":
        return t("startMerchant.bonusGoldDescription", {
          amount: offer.goldAmount ?? 0,
        });
      case "BONUS_MAX_HP":
        return t("startMerchant.bonusMaxHpDescription", {
          amount: offer.maxHpAmount ?? 0,
        });
      default:
        return offer.description;
    }
  };

  if (showPanlibrariumIntro) {
    return (
      <div
        ref={screenRef}
        className="panlibrarium-intro relative flex min-h-[calc(100dvh-3rem)] items-center justify-center overflow-hidden bg-[#03070c] px-4 py-8 text-amber-50"
      >
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-[18%] h-80 w-80 -translate-x-1/2 rounded-full bg-amber-500/12 blur-[110px]" />
          <div className="absolute inset-x-[8%] bottom-[8%] h-[38%] rounded-[50%] border-t border-amber-200/10 bg-[radial-gradient(ellipse_at_center,rgba(120,53,15,0.16),transparent_70%)] [transform:perspective(500px)_rotateX(58deg)]" />
          <div className="absolute inset-0 opacity-[0.055] [background-image:linear-gradient(rgba(251,191,36,0.25)_1px,transparent_1px),linear-gradient(90deg,rgba(251,191,36,0.25)_1px,transparent_1px)] [background-size:42px_42px]" />
        </div>

        <section className="relative z-10 w-full max-w-3xl overflow-hidden rounded-[2rem] border border-amber-300/20 bg-slate-950/88 shadow-[0_30px_100px_rgba(0,0,0,0.65)] backdrop-blur-md">
          <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,rgba(251,191,36,0.16),transparent_70%)]" />
          <div className="relative px-6 py-8 text-center sm:px-12 sm:py-12">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.45em] text-amber-300/60">
              {t("runSetup.intro.kicker")}
            </p>
            <div className="mx-auto mt-6 flex h-20 w-20 items-center justify-center rounded-full border border-amber-300/25 bg-amber-500/10 text-4xl text-amber-200 shadow-[0_0_45px_rgba(245,158,11,0.14)]">
              {t(`runSetup.intro.steps.${introStep}.symbol`)}
            </div>
            <h1 className="mt-6 text-3xl font-black uppercase tracking-[0.1em] text-amber-100 sm:text-5xl">
              {t(`runSetup.intro.steps.${introStep}.title`)}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-amber-50/70 sm:text-base sm:leading-8">
              {t(`runSetup.intro.steps.${introStep}.text`)}
            </p>

            <div className="mx-auto mt-7 grid max-w-xl gap-2 text-left sm:grid-cols-3">
              {(["explore", "recover", "return"] as const).map((goal) => (
                <div
                  key={goal}
                  className="rounded-xl border border-amber-200/12 bg-amber-950/20 px-3 py-3"
                >
                  <p className="text-[0.58rem] font-bold uppercase tracking-[0.18em] text-amber-300/60">
                    {t(`runSetup.intro.goals.${goal}.label`)}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-amber-50/65">
                    {t(`runSetup.intro.goals.${goal}.text`)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center justify-center gap-2">
              {PANLIBRARIUM_INTRO_STEPS.map((step, index) => (
                <span
                  key={step}
                  className={`h-1.5 rounded-full transition-all ${
                    index === introStepIndex
                      ? "w-10 bg-amber-300"
                      : index < introStepIndex
                        ? "w-5 bg-amber-500/60"
                        : "w-5 bg-slate-700"
                  }`}
                />
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              {introStepIndex > 0 && (
                <RogueButton
                  onClick={() => setIntroStepIndex((index) => index - 1)}
                  className="!h-auto !rounded-full !border !border-slate-600 !bg-transparent !px-5 !py-2 !text-xs !font-semibold !uppercase !tracking-widest !text-slate-300"
                >
                  {t("runSetup.intro.previous")}
                </RogueButton>
              )}
              <RogueButton
                onClick={() => {
                  if (isLastIntroStep) {
                    setIntroCompleted(true);
                    return;
                  }
                  setIntroStepIndex((index) => index + 1);
                }}
                className="!h-auto !rounded-full !border !border-amber-300/50 !bg-amber-500/15 !px-6 !py-2.5 !text-xs !font-black !uppercase !tracking-[0.18em] !text-amber-100 hover:!bg-amber-500/25"
              >
                {isLastIntroStep
                  ? t("runSetup.intro.begin")
                  : t("runSetup.intro.next")}
              </RogueButton>
              <RogueButton
                onClick={() => setIntroCompleted(true)}
                type="text"
                className="!h-auto !px-3 !py-2 !text-[0.65rem] !uppercase !tracking-widest !text-slate-500 hover:!text-slate-300"
              >
                {t("runSetup.intro.skip")}
              </RogueButton>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const modeName = t(
    draftModeConditionId === INFINITE_RUN_CONDITION_ID
      ? "runSetup.modeInfinite"
      : "runSetup.modeNormal"
  );
  const modifierName =
    draftModeConditionId === VANILLA_RUN_CONDITION_ID &&
    draftNormalConditionId !== VANILLA_RUN_CONDITION_ID
      ? localizeRunConditionName(draftNormalConditionId, t)
      : null;
  const expeditionSummary = [
    t(`characters.${draftCharacterId}.name`, draftCharacterId),
    selectedDifficulty !== null &&
      t(`runDifficulty.levels.${selectedDifficulty}.name`),
    showRunTypeChoice && modeName,
    showRunTypeChoice && modifierName,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      ref={screenRef}
      className="expedition-setup relative min-h-[calc(100dvh-3rem)] bg-[#05090F] px-4 pb-3 pt-8 text-amber-50 sm:px-6 sm:pt-10"
    >
      {/* Clipped here and not above: the launch bar must stick to the screen. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-28 top-8 h-72 w-72 rounded-full bg-amber-700/15 blur-[100px]" />
        <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-sky-700/10 blur-[110px]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,10,0.55),rgba(2,6,10,0.95))]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl space-y-5">
        <header className="rounded-2xl border border-amber-100/15 bg-[#0A1118]/85 p-5 shadow-[0_18px_60px_rgba(0,0,0,0.45)] backdrop-blur-sm">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-amber-100/60">
            {t("runSetup.kicker")}
          </p>
          <h2 className="mt-2 text-2xl font-black uppercase tracking-[0.08em] text-amber-100 sm:text-4xl">
            {t("runSetup.title")}
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-amber-100/70 sm:text-base">
            {t("runSetup.subtitle")}
          </p>
        </header>

        {showFirstRunTutorial && (
          <section className="rounded-2xl border border-sky-300/30 bg-sky-950/30 p-4 shadow-[0_16px_40px_rgba(0,0,0,0.25)] sm:p-5">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-sky-100/70">
              {t("runSetup.firstRunTutorial.kicker")}
            </p>
            <h3 className="mt-2 text-lg font-black uppercase tracking-[0.08em] text-sky-50 sm:text-xl">
              {t("runSetup.firstRunTutorial.title")}
            </h3>
            <p className="mt-2 max-w-4xl text-sm text-sky-100/80">
              {t("runSetup.firstRunTutorial.subtitle")}
            </p>
            <ol className="mt-4 grid gap-2 sm:grid-cols-2">
              {tutorialStepKeys.map((stepKey, index) => (
                <li
                  key={stepKey}
                  className="flex items-start gap-2 rounded-lg border border-sky-200/20 bg-sky-900/35 px-3 py-2 text-sm text-sky-50/90"
                >
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-sky-200/40 bg-sky-300/20 text-[0.68rem] font-bold text-sky-100">
                    {index + 1}
                  </span>
                  <span>
                    {keepFrenchSpacing(
                      t(`runSetup.firstRunTutorial.steps.${stepKey}`, {
                        context: pointerContext,
                      })
                    )}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Character selection \u2014 always shows all characters, locked ones grayed out */}
        <section className="rounded-2xl border border-amber-100/15 bg-[#0A1118]/80 p-4 shadow-[0_16px_40px_rgba(0,0,0,0.3)] sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-100/80">
              {t("runSetup.sections.character")}
            </h3>
            <RogueTag
              bordered
              className="!m-0 rounded border-violet-300/35 bg-violet-300/15 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-violet-100"
            >
              {t(`characters.${draftCharacterId}.name`, draftCharacterId)}
            </RogueTag>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {characterDefinitions.map((charDef) => {
              const charId = charDef.id;
              const isUnlocked = characterChoices.includes(charId);
              const isSelected = draftCharacterId === charId;
              const slots = runState.metaBonuses?.unlockedPowerSlots ?? [1];
              return (
                <RogueButton
                  key={charId}
                  type="text"
                  disabled={!isUnlocked}
                  onClick={
                    isUnlocked ? () => setDraftCharacterId(charId) : undefined
                  }
                  className={`character-choice !relative !flex !h-auto !w-full !flex-col !items-start !justify-start !whitespace-normal !rounded-xl !border !p-4 !text-left !transition disabled:!cursor-not-allowed ${
                    isSelected && isUnlocked
                      ? "!border-violet-300/55 !bg-violet-300/10"
                      : isUnlocked
                        ? "!border-amber-100/15 !bg-amber-100/5 hover:!border-amber-300/45"
                        : "!border-slate-700 !bg-slate-900/60"
                  }`}
                >
                  <CharacterPortrait
                    identity={charId}
                    className="character-choice-art"
                  />
                  {isUnlocked ? (
                    <>
                      <p className="text-base font-bold text-amber-50">
                        {t(`characters.${charId}.name`, charId)}
                      </p>
                      <p className="mt-1 text-xs italic text-amber-100/60">
                        {t(`characters.${charId}.description`, "")}
                      </p>
                      {getHeroTrait(charId) && (
                        <RogueTag
                          bordered={false}
                          className="!m-0 !mr-1.5 !mt-3 rounded bg-cyan-300/15 px-2 py-0.5 text-[0.62rem] font-semibold text-cyan-100"
                        >
                          {t(`heroTrait.${getHeroTrait(charId)}.title`)} ·{" "}
                          {t(`heroTrait.${getHeroTrait(charId)}.name`)}
                        </RogueTag>
                      )}
                      {(() => {
                        const starterRelic = relicDefinitions.find(
                          (relic) => relic.id === charDef.starterRelicId
                        );
                        if (!starterRelic) return null;
                        const name = localizeRelicName(
                          starterRelic.id,
                          starterRelic.name
                        );
                        const description = localizeRelicDescription(
                          starterRelic.id,
                          starterRelic.description
                        );
                        return (
                          <RogueTooltip title={`${name}: ${description}`}>
                            <RogueTag
                              bordered={false}
                              className="!m-0 !mt-3 rounded bg-amber-300/15 px-2 py-0.5 text-[0.62rem] font-semibold text-amber-100"
                            >
                              {name}
                            </RogueTag>
                          </RogueTooltip>
                        );
                      })()}
                      <p className="mt-3 text-xs font-semibold text-cyan-100">
                        {t("runSetup.inkReserve", {
                          value: charDef.startingInkMax,
                        })}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {charDef.powers.map((power, i) => {
                          const unlocked = slots.includes(i + 1);
                          const powerLabel = t(
                            `inkGauge.powers.${power}.label`,
                            power
                          );
                          const powerDescription = t(
                            `inkGauge.powers.${power}.desc`,
                            ""
                          );
                          const powerTooltip = powerDescription
                            ? `${powerLabel}: ${powerDescription}`
                            : powerLabel;
                          const tooltip = unlocked
                            ? powerTooltip
                            : `${t("playerStats.inkPowerLocked")} - ${powerTooltip}`;
                          return (
                            <RogueTooltip key={power} title={tooltip}>
                              <RogueTag
                                bordered={false}
                                aria-label={tooltip}
                                className={`!m-0 rounded px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wider ${
                                  unlocked
                                    ? "bg-violet-400/20 text-violet-200"
                                    : "bg-slate-800 text-slate-300"
                                }`}
                              >
                                {unlocked
                                  ? t(`inkGauge.powers.${power}.label`, power)
                                  : "\uD83D\uDD12"}
                              </RogueTag>
                            </RogueTooltip>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <span className="text-base" aria-hidden="true">
                          🔒
                        </span>
                        <p className="text-base font-bold text-slate-200">
                          {t(`characters.${charId}.name`, charId)}
                        </p>
                      </div>
                      <p className="mt-1 text-xs italic text-slate-400">
                        {t(`characters.${charId}.description`, "")}
                      </p>
                      {charDef.unlockCondition && (
                        <p className="mt-2 text-xs font-semibold text-amber-200">
                          {t("runSetup.unlockAtRuns", {
                            count: charDef.unlockCondition.totalRuns,
                          })}
                        </p>
                      )}
                    </>
                  )}
                </RogueButton>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-amber-100/15 bg-[#0A1118]/80 p-4 shadow-[0_16px_40px_rgba(0,0,0,0.3)] sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-100/80">
              {t("runSetup.sections.difficulty")}
            </h3>
            {selectedDifficulty !== null && (
              <RogueTag
                bordered
                className="!m-0 rounded border-emerald-300/35 bg-emerald-300/15 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-emerald-100"
              >
                {t(`runDifficulty.levels.${selectedDifficulty}.chapter`)}
              </RogueTag>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {difficultyChoices.map((level) => (
              <RogueButton
                key={level}
                type="text"
                aria-pressed={selectedDifficulty === level}
                onClick={() => setDraftDifficulty(level)}
                className={`!flex !h-auto !w-full !flex-col !items-start !justify-start !whitespace-normal !rounded-xl !border !p-4 !text-left !transition ${
                  selectedDifficulty === level
                    ? "!border-emerald-300/55 !bg-emerald-300/10"
                    : "!border-amber-100/15 !bg-amber-100/5 hover:!border-amber-300/45"
                }`}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-100/70">
                  {t(`runDifficulty.levels.${level}.chapter`)}
                </p>
                <p className="mt-1 text-base font-bold text-amber-50">
                  {t(`runDifficulty.levels.${level}.name`)}
                </p>
                <p className="text-xs italic text-amber-200/80">
                  {t(`runDifficulty.levels.${level}.subtitle`)}
                </p>
                <p className="mt-1 text-xs text-amber-100/70">
                  {t(`runDifficulty.levels.${level}.description`)}
                </p>
                <p className="mt-2 text-xs font-semibold text-emerald-200/90">
                  {t("runSetup.difficultyResources", {
                    elite: RESOURCES_PER_ELITE[level],
                    boss: getFloorFormat(runState.map).resourcesPerBoss[level],
                  })}
                  {hasFirstClearBonus(
                    runState.startMerchantResourcePool ?? {},
                    draftCharacterId,
                    level
                  ) && (
                    <span className="block text-amber-200/90">
                      {t("runSetup.difficultyFirstWin", {
                        percent: Math.round(
                          (FIRST_CLEAR_RESOURCE_MULTIPLIER - 1) * 100
                        ),
                      })}
                    </span>
                  )}
                </p>
                {accountKeys > 0 &&
                  level >= accountKeys &&
                  level < LIBRARY_KEY_COUNT && (
                    <p
                      data-key-to-find
                      className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-amber-200"
                    >
                      <KeyIcon className="h-4 w-4" />
                      {t("libraryKeys.toFind")}
                    </p>
                  )}
              </RogueButton>
            ))}
          </div>
          {lockedDifficulties.length > 0 && (
            <RogueCollapse
              className="expedition-locked-levels"
              items={[
                {
                  key: "locked",
                  label: (
                    <>
                      <span className="block text-sm font-semibold text-slate-200">
                        <span aria-hidden="true">🔒 </span>
                        {t("runSetup.lockedLevels", {
                          count: lockedDifficulties.length,
                        })}
                      </span>
                      <span className="block text-xs text-slate-400">
                        {t("runSetup.difficultyLockedHint")}
                      </span>
                    </>
                  ),
                  children: (
                    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {lockedDifficulties.map((level) => (
                        <li
                          key={level}
                          className="rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2"
                        >
                          <p className="text-xs text-slate-400">
                            {t(`runDifficulty.levels.${level}.chapter`)}
                          </p>
                          <p className="text-sm font-bold text-slate-200">
                            {t(`runDifficulty.levels.${level}.name`)}
                          </p>
                          <p className="text-xs italic text-slate-400">
                            {t(`runDifficulty.levels.${level}.subtitle`)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ),
                },
              ]}
            />
          )}
        </section>

        {showRunTypeChoice && (
          <section className="rounded-2xl border border-amber-100/15 bg-[#0A1118]/80 p-4 shadow-[0_16px_40px_rgba(0,0,0,0.3)] sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-100/80">
                {t("runSetup.sections.runType")}
              </h3>
              <RogueTag
                bordered
                className="!m-0 rounded border-cyan-300/35 bg-cyan-300/15 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-cyan-100"
              >
                {modeName}
              </RogueTag>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[VANILLA_RUN_CONDITION_ID, INFINITE_RUN_CONDITION_ID].map(
                (modeConditionId) => {
                  const isSelected = draftModeConditionId === modeConditionId;
                  const title =
                    modeConditionId === INFINITE_RUN_CONDITION_ID
                      ? t("runSetup.modeInfinite")
                      : t("runSetup.modeNormal");
                  const description =
                    modeConditionId === INFINITE_RUN_CONDITION_ID
                      ? t("runSetup.modeInfiniteDescription")
                      : t("runSetup.modeNormalDescription");
                  return (
                    <RogueButton
                      key={modeConditionId}
                      type="text"
                      aria-pressed={isSelected}
                      onClick={() => setDraftModeConditionId(modeConditionId)}
                      className={`!flex !h-auto !w-full !flex-col !items-start !justify-start !whitespace-normal !rounded-xl !border !p-4 !text-left !transition ${
                        isSelected
                          ? "!border-cyan-300/60 !bg-cyan-300/10"
                          : "!border-amber-100/15 !bg-amber-100/5 hover:!border-amber-300/45"
                      }`}
                    >
                      <RogueTag
                        bordered
                        className="!m-0 rounded border-cyan-300/35 bg-cyan-300/15 px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-cyan-100"
                      >
                        {t("runSetup.modeType")}
                      </RogueTag>
                      <p className="mt-2 text-base font-bold text-amber-50">
                        {title}
                      </p>
                      <p className="mt-1 text-xs text-amber-100/70">
                        {description}
                      </p>
                    </RogueButton>
                  );
                }
              )}
            </div>
          </section>
        )}

        {startingStoryCardChoices.length > 0 && (
          <section className="rounded-2xl border border-amber-100/15 bg-[#0A1118]/80 p-4 shadow-[0_16px_40px_rgba(0,0,0,0.3)] sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-100/80">
                {t("runSetup.sections.startingStoryCard")}
              </h3>
              {draftSelectedStartingBonusCardId && (
                <RogueTag
                  bordered
                  className="!m-0 rounded border-sky-300/35 bg-sky-300/15 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-sky-100"
                >
                  {t("runSetup.selected")}
                </RogueTag>
              )}
            </div>
            <p className="mb-3 text-xs text-amber-100/65">
              {t("runSetup.startingStoryCardHint")}
            </p>
            <div className="grid gap-3 md:grid-cols-3">
              {startingStoryCardChoices.map((card) => {
                const isSelected = draftSelectedStartingBonusCardId === card.id;
                return (
                  <RogueButton
                    key={card.id}
                    type="text"
                    onClick={() => setDraftSelectedStartingBonusCardId(card.id)}
                    className={`!flex !h-auto !w-full !flex-col !items-start !justify-start !whitespace-normal !rounded-xl !border !p-4 !text-left !transition ${
                      isSelected
                        ? "!border-sky-300/60 !bg-sky-300/10"
                        : "!border-amber-100/15 !bg-amber-100/5 hover:!border-amber-300/45"
                    }`}
                  >
                    <RogueTag
                      bordered
                      className="!m-0 rounded border-sky-300/35 bg-sky-300/15 px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-sky-100"
                    >
                      {t("gameCard.rarity.UNCOMMON")}
                    </RogueTag>
                    <p className="mt-2 text-sm font-bold text-amber-50">
                      {localizeCardName(card, t)}
                    </p>
                    <p className="mt-1 text-xs text-amber-100/70">
                      {localizeCardDescription(card, t)}
                    </p>
                    <p className="mt-2 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-amber-200/75">
                      {isSelected
                        ? t("runSetup.selected")
                        : t("reward.pickThisCard")}
                    </p>
                  </RogueButton>
                );
              })}
            </div>
          </section>
        )}

        {!isFirstRunSetupRestricted &&
          draftModeConditionId === VANILLA_RUN_CONDITION_ID && (
            <section className="rounded-2xl border border-amber-100/15 bg-[#0A1118]/80 p-4 shadow-[0_16px_40px_rgba(0,0,0,0.3)] sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-100/80">
                  {t("runSetup.sections.runCondition")}
                </h3>
                <RogueTag
                  bordered
                  className="!m-0 rounded border-cyan-300/35 bg-cyan-300/15 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-cyan-100"
                >
                  {localizeRunConditionName(draftNormalConditionId, t)}
                </RogueTag>
              </div>
              <p className="mb-3 text-xs text-amber-100/65">
                {t("runCondition.select.subtitle", {
                  count: normalConditionChoices.length,
                })}
              </p>
              <div
                className={`grid gap-3 ${
                  normalConditionChoices.length === 4
                    ? "sm:grid-cols-2"
                    : "md:grid-cols-3"
                }`}
              >
                {normalConditionChoices.map((conditionId) => {
                  const condition = getRunConditionById(conditionId);
                  if (!condition) return null;
                  const conditionName = localizeRunConditionName(
                    condition.id,
                    t
                  );
                  const conditionDescription = localizeRunConditionDescription(
                    condition.id,
                    t
                  );
                  const isSelected = draftNormalConditionId === condition.id;
                  return (
                    <RogueButton
                      key={condition.id}
                      type="text"
                      aria-pressed={isSelected}
                      onClick={() => setDraftNormalConditionId(condition.id)}
                      className={`!flex !h-auto !w-full !flex-col !items-start !justify-start !whitespace-normal !rounded-xl !border !p-4 !text-left !transition ${
                        isSelected
                          ? "!border-cyan-300/60 !bg-cyan-300/10"
                          : "!border-amber-100/15 !bg-amber-100/5 hover:!border-amber-300/45"
                      }`}
                    >
                      <RogueTag
                        bordered
                        className="!m-0 rounded border-cyan-300/35 bg-cyan-300/15 px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-cyan-100"
                      >
                        {t(`runCondition.category.${condition.category}`)}
                      </RogueTag>
                      <p className="mt-2 text-base font-bold text-amber-50">
                        {conditionName}
                      </p>
                      <p className="mt-1 text-xs text-amber-100/70">
                        {conditionDescription}
                      </p>
                      <p className="mt-2 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-amber-200/75">
                        {isSelected
                          ? t("runSetup.selected")
                          : t("runCondition.select.pickAction")}
                      </p>
                    </RogueButton>
                  );
                })}
              </div>
            </section>
          )}

        <section className="rounded-2xl border border-amber-100/15 bg-[#0A1118]/80 p-4 shadow-[0_16px_40px_rgba(0,0,0,0.3)] sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-100/80">
              {t("runSetup.sections.preGameOptions")}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {visibleResources.length === 0 ? (
                <RogueTag
                  bordered
                  className="!m-0 rounded border-amber-100/20 bg-amber-100/5 px-2 py-0.5 text-[0.65rem] text-amber-100/65"
                >
                  {t("startMerchant.noResources")}
                </RogueTag>
              ) : (
                visibleResources.map(([resource, amount]) => (
                  <RogueTag
                    key={resource}
                    bordered
                    className="!m-0 rounded border-emerald-300/35 bg-emerald-300/15 px-2 py-0.5 text-[0.65rem] font-semibold text-emerald-100"
                  >
                    {t(`reward.resources.${resource}`, resource)}: {amount}
                  </RogueTag>
                ))
              )}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => {
              const isSelected = draftSelectedOfferIdSet.has(offer.id);
              const affordable = canAfford(remainingResources, offer);
              const isOutOfReach = !isSelected && !affordable;
              return (
                <RogueButton
                  key={offer.id}
                  type="text"
                  disabled={isOutOfReach}
                  onClick={() => toggleDraftStartOffer(offer)}
                  className={`!flex !h-auto !w-full !flex-col !items-start !justify-start !whitespace-normal !rounded-xl !border !p-4 !text-left !transition disabled:!cursor-not-allowed ${
                    isSelected
                      ? "!border-emerald-300/60 !bg-emerald-300/10"
                      : isOutOfReach
                        ? "!border-slate-700 !bg-slate-900/60"
                        : "!border-amber-100/15 !bg-amber-100/5 hover:!border-amber-300/45"
                  }`}
                >
                  <RogueTag
                    bordered
                    className="!m-0 rounded border-amber-300/30 bg-amber-300/10 px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-amber-100"
                  >
                    {t(getOfferTypeLabel(offer.type))}
                  </RogueTag>
                  <p
                    className={`mt-2 text-sm font-bold ${isOutOfReach ? "text-slate-300" : "text-amber-50"}`}
                  >
                    {getOfferName(offer)}
                  </p>
                  <p
                    className={`mt-1 text-xs ${isOutOfReach ? "text-slate-400" : "text-amber-100/70"}`}
                  >
                    {getOfferDescription(offer)}
                  </p>
                  <p
                    className={`mt-2 text-[0.7rem] ${isOutOfReach ? "text-slate-400" : "text-amber-100/75"}`}
                  >
                    {t("startMerchant.cost")}:{" "}
                    {Object.entries(offer.cost)
                      .map(([resource, amount]) =>
                        formatResourceAmount(t, resource, amount)
                      )
                      .join(" + ")}
                  </p>
                  <p className="mt-2 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-amber-200/75">
                    {isSelected
                      ? t("runSetup.selected")
                      : affordable
                        ? t("startMerchant.trade")
                        : t("startMerchant.insufficient")}
                  </p>
                </RogueButton>
              );
            })}
          </div>
        </section>

        <div className="expedition-launch-bar">
          <p
            aria-live="polite"
            className={missingChoiceKey ? "text-amber-200" : "text-amber-50"}
          >
            {missingChoiceKey ? t(missingChoiceKey) : expeditionSummary}
          </p>
          <RogueButton
            type="primary"
            onClick={handleContinue}
            disabled={missingChoiceKey !== null}
            className="!h-auto !rounded-lg !px-6 !py-2 !text-sm !font-bold !uppercase !tracking-[0.12em]"
          >
            {t("runSetup.continue")}
          </RogueButton>
        </div>
      </div>
    </div>
  );
}
