"use client";

import { useTranslation } from "react-i18next";
import type { CensorEnding } from "@/game/engine/censor-fight";
import { COMBAT_BACKGROUNDS } from "@/lib/assets";

interface CensorEpilogueProps {
  won: boolean;
  ending: CensorEnding;
  difficulty: number;
  onContinue: () => void;
}

/** The last page of the game, or his farewell to a hero he has struck out. */
export function CensorEpilogue({
  won,
  ending,
  difficulty,
  onContinue,
}: CensorEpilogueProps) {
  const { t } = useTranslation();
  const key = won ? `run.censor.endings.${ending}` : "run.censor.lost";
  const paragraphs = t(`${key}.text`).split("\n");
  return (
    <section
      data-censor-ending={won ? ending : "LOST"}
      className="relative flex min-h-full flex-col items-center justify-center px-5 py-10 text-center"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={COMBAT_BACKGROUNDS.LIBRARY}
        alt=""
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${won ? "opacity-30" : "opacity-10 grayscale"}`}
      />
      <div className="relative max-w-2xl">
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
