"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CENSOR_DOOR_LEVEL,
  getCensorFirstCopy,
  type CensorDoor,
} from "@/game/engine/censor-fight";
import { getCensorHpShare } from "@/game/engine/scribe-memory";
import type { CensorFight, RunState } from "@/game/schemas/run-state";

interface CensorDoorPanelProps {
  door: Exclude<CensorDoor, "NONE">;
  run: RunState;
  /** Set once the fight is over. */
  fight: CensorFight | null;
  difficulty: number;
  /** Resolves to false when the victory could not be saved first. */
  onEnter: () => Promise<boolean>;
}

/** Behind the last boss of a won run: closed up to D3, one fight from D4 on. */
export function CensorDoorPanel({
  door,
  run,
  fight,
  difficulty,
  onEnter,
}: CensorDoorPanelProps) {
  const { t } = useTranslation();
  const [isOpening, setIsOpening] = useState(false);
  const hpPercent = Math.round((getCensorHpShare(run) - 1) * 100);

  if (fight)
    return (
      <p
        data-censor-result
        className="mt-6 rounded-[24px] border border-red-300/30 bg-red-950/40 px-6 py-4 text-center font-serif text-lg text-red-50"
      >
        {t(fight.won ? "run.censor.beaten" : "run.censor.stillThere", {
          difficulty,
          count: fight.turns,
        })}
      </p>
    );

  return (
    <section
      data-censor-door={door}
      className="relative mt-6 grid items-center gap-x-10 gap-y-5 overflow-hidden rounded-[24px] border border-red-300/30 bg-gradient-to-br from-red-950/60 via-slate-950 to-slate-950 p-6 sm:p-8 lg:grid-cols-[1.4fr_1fr]"
    >
      <div>
        <p className="text-xs uppercase tracking-widest text-red-200">
          {t("run.censor.kicker")}
        </p>
        <h3 className="mt-3 font-serif text-2xl text-red-50">
          {t(door === "OPEN" ? "run.censor.title" : "run.censor.closedTitle")}
        </h3>
        <p className="mt-4 text-base leading-7 text-slate-200">
          {door === "OPEN" ? (
            t("run.censor.open")
          ) : (
            <>
              {t(`run.censor.closed.${Math.max(0, difficulty)}`)}{" "}
              <strong className="font-semibold text-red-100">
                {t("run.censor.opensAt", { level: CENSOR_DOOR_LEVEL })}
              </strong>
            </>
          )}
        </p>
      </div>
      {door === "OPEN" && (
        <div>
          <p className="text-base leading-7 text-red-100">
            {t("run.censor.read", {
              style: t(`run.censor.style.${getCensorFirstCopy(run)}`),
            })}
          </p>
          {hpPercent !== 0 && (
            <p
              data-censor-memory
              className="mt-2 text-base leading-7 text-amber-100"
            >
              {t(hpPercent < 0 ? "run.censor.helped" : "run.censor.taken", {
                percent: Math.abs(hpPercent),
              })}
            </p>
          )}
          <button
            type="button"
            disabled={isOpening}
            onClick={async () => {
              setIsOpening(true);
              if (!(await onEnter())) setIsOpening(false);
            }}
            className="mt-3 inline-flex min-h-11 items-center rounded-full border border-red-300/60 bg-red-800/50 px-7 py-3 font-serif text-sm font-semibold uppercase tracking-[0.2em] text-red-50 transition hover:-translate-y-0.5 hover:bg-red-700/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-200 disabled:opacity-60"
          >
            {t(isOpening ? "run.censor.opening" : "run.censor.enter")}
          </button>
          <p className="mt-4 text-sm leading-6 text-slate-300">
            {t("run.censor.stakes")}
          </p>
        </div>
      )}
    </section>
  );
}
