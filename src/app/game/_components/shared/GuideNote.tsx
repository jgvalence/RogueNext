"use client";

import { useTranslation } from "react-i18next";
import { RogueButton } from "@/components/ui/rogue";
import { keepFrenchSpacing } from "@/lib/i18n/french-spacing";

interface GuideNoteProps {
  /** Where its `kicker`, `title`, `description`, `tip` and `gotIt` are. */
  textKey: "map.firstMapTutorial" | "reward.firstRewardTutorial";
  values?: Record<string, string | number>;
  onClose: () => void;
}

/** A first-time explanation, placed in the page above what it is about. */
export function GuideNote({ textKey, values, onClose }: GuideNoteProps) {
  const { t } = useTranslation();
  return (
    <aside className="flex w-full max-w-3xl flex-col gap-3 rounded-xl border border-cyan-400/45 bg-slate-950/90 p-4 text-left shadow-[0_16px_50px_rgba(8,145,178,0.2)] sm:flex-row">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-cyan-300">
          {t(`${textKey}.kicker`)}
        </p>
        <h3 className="mt-1 text-base font-bold text-amber-100">
          {keepFrenchSpacing(t(`${textKey}.title`))}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-100">
          {keepFrenchSpacing(t(`${textKey}.description`, values))}
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-cyan-100">
          {keepFrenchSpacing(t(`${textKey}.tip`, values))}
        </p>
      </div>
      <RogueButton
        className="!h-auto !min-h-11 self-end !px-4"
        onClick={onClose}
      >
        {t(`${textKey}.gotIt`)}
      </RogueButton>
    </aside>
  );
}
