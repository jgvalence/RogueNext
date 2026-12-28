"use client";

import { getStoryBonusGain } from "@/game/engine/meta";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ModalAutoFocus,
  RogueAlert,
  RogueButton,
  RogueModal,
  RogueTag,
} from "@/components/ui/rogue";
import { BIOME_THEMES, VISUEL_ICONS, TIER_LABELS } from "./constants";
import { formatStoryGain } from "./format-bonus";
import { keepFrenchSpacing } from "@/lib/i18n/french-spacing";
import type { SlotState } from "./constants";
import {
  getMissingResources,
  getStoryExchange,
  leadsToBonus,
} from "./story-state";
import type { Histoire, MetaProgress } from "@/game/schemas/meta";
import { unlockStoryAction } from "@/server/actions/progression";
import { formatResourceAmount } from "@/lib/i18n/resource-text";
import {
  localizeStoryAuthor,
  localizeStoryDescription,
  localizeStoryTitle,
} from "@/lib/i18n/stories";

interface HistoireModalProps {
  histoire: Histoire;
  histoires: Histoire[];
  progression: MetaProgress;
  slotState: SlotState;
  showFirstRunGuidedStoryTutorial?: boolean;
  /** Story this one was opened from, as one of its prerequisites. */
  previousStory?: Histoire;
  onBack?: () => void;
  onClose: () => void;
  onSelectStory: (story: Histoire) => void;
  onUnlocked: (updatedProgression: MetaProgress) => void;
}

export function HistoireModal({
  histoire,
  histoires,
  progression,
  slotState,
  showFirstRunGuidedStoryTutorial = false,
  previousStory,
  onBack,
  onClose,
  onSelectStory,
  onUnlocked,
}: HistoireModalProps) {
  const { t } = useTranslation();
  const [isPending, setIsPending] = useState(false);
  const unlocking = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const theme = BIOME_THEMES[histoire.biome];
  const storyById = new Map(histoires.map((h) => [h.id, h]));
  const storyTitle = localizeStoryTitle(histoire, t);
  const storyAuthor = localizeStoryAuthor(histoire, t);
  const storyDescription = localizeStoryDescription(histoire, t);
  const alreadyOwned = progression.unlockedStoryIds.includes(histoire.id);
  const gain = alreadyOwned
    ? histoire.bonus
    : getStoryBonusGain(progression.unlockedStoryIds, histoire);
  const opensUsefulStory = leadsToBonus(
    histoire,
    progression.unlockedStoryIds,
    histoires
  );
  const missingResources = getMissingResources(histoire, progression)
    .map(({ resource, amount }) => formatResourceAmount(t, resource, amount))
    .join(", ");
  const exchange =
    gain || opensUsefulStory ? getStoryExchange(histoire, progression) : null;

  async function handleUnlock() {
    if (unlocking.current || (slotState !== "AVAILABLE" && !exchange)) return;
    unlocking.current = true;
    setIsPending(true);
    setError(null);
    try {
      const result = await unlockStoryAction({
        storyId: histoire.id,
        ...(exchange && { exchange: true }),
      });
      if (!result.success) {
        setError(result.error.message);
        return;
      }
      onUnlocked({
        ...progression,
        resources: result.data.resources,
        unlockedStoryIds: result.data.unlockedStoryIds,
      });
    } catch {
      setError(t("library.genericError"));
    } finally {
      unlocking.current = false;
      setIsPending(false);
    }
  }

  return (
    <RogueModal
      open
      onCancel={() => {
        if (!isPending) onClose();
      }}
      closable={!isPending}
      maskClosable={!isPending}
      keyboard={!isPending}
      footer={null}
      centered
      destroyOnClose
      width={640}
      title={
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">{VISUEL_ICONS[histoire.visuel]}</span>
            <RogueTag
              bordered
              className={`rounded-sm border px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${theme.accent} ${theme.border}`}
            >
              {t(`biome.${histoire.biome}`)} - {t("library.tier")}{" "}
              {TIER_LABELS[histoire.tier]}
            </RogueTag>
          </div>
          <h2 className="mt-1.5 text-lg font-bold leading-tight text-white">
            {storyTitle}
          </h2>
          {storyAuthor && (
            <p className={`text-xs ${theme.accent} opacity-80`}>
              - {storyAuthor}
            </p>
          )}
        </div>
      }
      className="story-modal"
    >
      <ModalAutoFocus />
      <div className="space-y-4">
        {previousStory && onBack && (
          <button className="story-back" onClick={onBack} disabled={isPending}>
            <span aria-hidden="true">←</span>{" "}
            {t("menu.backToStory", {
              title: localizeStoryTitle(previousStory, t),
            })}
          </button>
        )}
        {showFirstRunGuidedStoryTutorial && (
          <div className="rounded-lg border border-cyan-500/45 bg-cyan-950/35 p-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-200/90">
              {t("library.guidedStoryTutorial.kicker")}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-cyan-50">
              {t("library.guidedStoryTutorial.description")}
            </p>
          </div>
        )}

        <p className="text-sm leading-relaxed text-slate-300">
          {storyDescription}
        </p>

        <div className={`rounded-lg border p-3 ${theme.border} ${theme.bg}`}>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-slate-300">
            {t("menu.effectiveBonus")}
          </p>
          <p className={`!mb-0 text-sm font-semibold ${theme.accent}`}>
            {gain
              ? keepFrenchSpacing(formatStoryGain(histoire, gain, t))
              : t("library.noBonusGain")}
          </p>
        </div>

        {!gain && (
          <p className="text-sm text-amber-200">
            {t("library.bonusCapReached")}
            {opensUsefulStory && ` ${t("library.stillOpensNext")}`}
          </p>
        )}

        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-slate-300">
            {t("library.cost")}
          </p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(histoire.cout).map(([resource, cost]) => {
              const resTheme = Object.values(BIOME_THEMES).find(
                (entry) => entry.resource === resource
              );
              const available = progression.resources[resource] ?? 0;
              const canAfford = available >= (cost as number);
              return (
                <RogueTag
                  key={resource}
                  bordered
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm font-semibold ${
                    canAfford
                      ? "border-slate-600 text-white"
                      : "border-red-800 text-red-300"
                  }`}
                >
                  <span>
                    {resTheme?.icon}{" "}
                    {t(`reward.resources.${resource}`, resource)}
                  </span>
                  <span>
                    {cost as number}{" "}
                    <span
                      className={`text-xs font-normal ${canAfford ? "text-slate-300" : "text-red-300"}`}
                    >
                      ({available} {t("library.availableAmount")})
                    </span>
                  </span>
                </RogueTag>
              );
            })}
          </div>
        </div>

        {histoire.prerequis.length > 0 && (
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-slate-300">
              {t("library.prerequisites")}
            </p>
            <div className="flex flex-col gap-1">
              {histoire.prerequis.map((prereqId) => {
                const unlocked =
                  progression.unlockedStoryIds.includes(prereqId);
                const prereqStory = storyById.get(prereqId);
                const prereqLabel = prereqStory
                  ? localizeStoryTitle(prereqStory, t)
                  : prereqId.replace(/_/g, " ");
                return (
                  <button
                    key={prereqId}
                    className="story-prerequisite"
                    disabled={!prereqStory || isPending}
                    onClick={() => {
                      if (prereqStory) onSelectStory(prereqStory);
                    }}
                    aria-label={`${prereqLabel} — ${t("menu.viewPrerequisite")}`}
                  >
                    <span aria-hidden="true">{unlocked ? "\u2713" : "⊡"}</span>
                    <span>{prereqLabel}</span>
                    <span aria-hidden="true">↗</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {error && (
          <RogueAlert
            showIcon
            type="error"
            message={error}
            className="!rounded-lg !border !border-red-800 !bg-red-950/50"
          />
        )}

        {slotState === "UNLOCKED" ? (
          <RogueAlert
            type="success"
            showIcon
            message={t("library.ownedStory")}
            className={`!rounded-lg !border ${theme.border} !bg-transparent ${theme.accent}`}
          />
        ) : slotState === "AVAILABLE" ? (
          <RogueButton
            type={gain ? "primary" : "default"}
            block
            onClick={handleUnlock}
            loading={isPending}
            className={`!h-auto !rounded-lg !border !py-3 !text-sm !font-bold ${theme.border} ${theme.bg} ${theme.accent} hover:!brightness-125`}
          >
            {isPending
              ? t("library.unlocking")
              : t(gain ? "library.unlock" : "library.unlockWithoutBonus")}
          </RogueButton>
        ) : (
          <RogueAlert
            type="warning"
            showIcon
            message={
              <>
                {slotState === "LOCKED_PREREQS" &&
                  `${t("library.missingPrereqs")}. `}
                {missingResources &&
                  t("library.missingAmount", { list: missingResources })}
                {exchange &&
                  ` ${t("library.exchangeOffer", {
                    list: Object.entries(exchange.exchanged)
                      .map(([resource, amount]) =>
                        formatResourceAmount(t, resource, amount)
                      )
                      .join(", "),
                  })}`}
              </>
            }
            className="!rounded-lg !border !border-slate-700 !bg-slate-900 !text-slate-300"
          />
        )}
        {exchange && (
          <RogueButton
            block
            data-exchange
            onClick={handleUnlock}
            loading={isPending}
            className="!h-auto !rounded-lg !py-3 !text-sm !font-bold"
          >
            {t(isPending ? "library.unlocking" : "library.exchangeUnlock")}
          </RogueButton>
        )}
      </div>
    </RogueModal>
  );
}
