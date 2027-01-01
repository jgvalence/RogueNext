"use client";

import { useTranslation } from "react-i18next";
import type { CensorEnding } from "@/game/engine/censor-fight";
import { MISBOUND_LEVEL } from "@/game/engine/elite-rules/the-misbound";
import { RoomArtwork } from "../shared/RoomArtwork";
import { listBossNames } from "./boss-names";

interface CensorEpilogueProps {
  won: boolean;
  ending: CensorEnding;
  difficulty: number;
  /** The three bosses of the expedition. */
  bossIds: string[];
  onContinue: () => void;
}

/** The last page of the game, or his farewell to a hero he has struck out. */
export function CensorEpilogue({
  won,
  ending,
  difficulty,
  bossIds,
  onContinue,
}: CensorEpilogueProps) {
  const { t, i18n } = useTranslation();
  const scene = won ? `censor_${ending.toLowerCase()}` : "censor_lost";
  const key = won ? `run.censor.endings.${ending}` : "run.censor.lost";
  const wasMisbound = difficulty >= MISBOUND_LEVEL;
  const paragraphs = t(`${key}.text`).split("\n");
  if (won && wasMisbound)
    paragraphs.unshift(
      t("run.censor.unsewn", { bosses: listBossNames(bossIds, i18n.language) })
    );
  return (
    <section
      data-censor-ending={won ? ending : "LOST"}
      className="relative flex min-h-full flex-col items-center justify-center px-5 py-10 text-center"
    >
      <RoomArtwork
        scene={scene}
        background
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-20 blur-sm"
      />
      <div className="relative max-w-2xl">
        <RoomArtwork
          scene={scene}
          // The whole painting, whatever the screen: each one tells the end.
          className="mx-auto mb-6 block aspect-[3/2] w-full max-w-[max(270px,69vh)] overflow-hidden rounded-2xl border border-amber-300/25 shadow-[0_18px_60px_#0008]"
        />
        <p className="text-xs uppercase tracking-widest text-red-200">
          {t(won ? "run.censor.wonKicker" : "run.censor.lostKicker")}
        </p>
        <h2 className="mt-4 font-serif text-3xl text-amber-50 sm:text-4xl">
          {t(`${key}.title`)}
        </h2>
        {paragraphs.map((paragraph) => (
          <p
            key={paragraph}
            className="mt-5 text-left text-base leading-8 text-slate-100 sm:text-lg"
          >
            {paragraph}
          </p>
        ))}
        {won && !wasMisbound && (
          <p className="mt-7 text-sm italic leading-6 text-slate-300">
            {t("run.censor.drawer")}
          </p>
        )}
        <p className="mt-7 border-t border-amber-200/20 pt-5 text-sm leading-6 text-amber-100">
          {t(won ? "run.censor.wonNote" : "run.censor.lostNote", {
            difficulty,
          })}
        </p>
        <button
          type="button"
          onClick={onContinue}
          className="mt-6 inline-flex min-h-11 items-center rounded-full border border-amber-300/60 bg-amber-500/25 px-7 py-3 font-serif text-sm font-semibold uppercase tracking-[0.2em] text-amber-50 transition hover:bg-amber-500/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200"
        >
          {t("run.censor.continue")}
        </button>
      </div>
    </section>
  );
}
