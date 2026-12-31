"use client";

import { useTranslation } from "react-i18next";
import { RoomArtwork } from "@/app/game/_components/shared/RoomArtwork";
import { LibraryKeys } from "@/components/shared/LibraryKeys";
import { getCensorEnding } from "@/game/engine/censor-fight";
import { LIBRARY_KEY_COUNT } from "@/game/engine/library-keys";
import {
  CENSOR_HP_PER_SCENE,
  getCensorHpShare,
  getScribeRecallTextKey,
  getScribeSceneKeys,
  SCRIBE_SCENE_IDS,
  type ScribeMemory,
  type ScribeResponse,
  type ScribeSceneId,
} from "@/game/engine/scribe-memory";
import { keepFrenchSpacing } from "@/lib/i18n/french-spacing";
import { cn } from "@/lib/utils/cn";

interface ScribeStoryClientProps {
  /** The first answer given to each meeting: it is the one that counts. */
  memory: ScribeMemory;
  hasMetCensor: boolean;
  /** null as long as he was never beaten. */
  bestCensorDifficulty: number | null;
  /** Keys of the last door, one for each difficulty won. */
  keys: number;
}

/** Place of each answer among the choices of a meeting (run-events.ts). */
const CHOICE_INDEX: Record<ScribeResponse, number> = { 1: 0, 0: 1, [-1]: 2 };
const ANSWER_TONES: Record<ScribeResponse, string> = {
  1: "border-emerald-400/35 bg-emerald-500/10 text-emerald-200",
  0: "border-slate-400/35 bg-slate-500/10 text-slate-200",
  [-1]: "border-rose-400/35 bg-rose-500/10 text-rose-200",
};
const SCENE_PERCENT = Math.round(CENSOR_HP_PER_SCENE * 100);

/** The story of the Erased Scribe, kept from one run to the next. */
export function ScribeStoryClient({
  memory,
  hasMetCensor,
  bestCensorDifficulty,
  keys,
}: ScribeStoryClientProps) {
  const { t } = useTranslation();
  const answers = Object.values(memory);
  const count = (response: ScribeResponse) =>
    answers.filter((answer) => answer === response).length;
  const nextIndex = SCRIBE_SCENE_IDS.findIndex(
    (id) => memory[id] === undefined
  );
  const percent = Math.round(
    (getCensorHpShare({ scribeMemory: memory }) - 1) * 100
  );
  const boss = t(hasMetCensor ? "scribeStory.censor" : "scribeStory.lastBoss");

  return (
    <div className="menu-page px-6 py-6 text-white">
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="menu-page-heading">
          <div>
            <h1 className="text-2xl font-black">{t("scribeStory.title")}</h1>
            <p className="text-sm text-slate-300">
              {t("scribeStory.met", {
                count: answers.length,
                total: SCRIBE_SCENE_IDS.length,
              })}
              {" · "}
              {t("scribeStory.intro")}
            </p>
          </div>
        </div>

        <section className="grid items-center gap-5 rounded-2xl border border-amber-300/20 bg-slate-950/70 p-4 sm:grid-cols-[14rem_1fr] sm:p-5">
          <RoomArtwork
            scene="scribe_1_first_meeting"
            className="block h-36 w-full overflow-hidden rounded-xl"
          />
          <div className="space-y-2">
            <h2 className="font-serif text-xl text-amber-100">
              {t("scribeStory.effectTitle")}
            </h2>
            <p data-scribe-effect className="text-base text-slate-100">
              {percent === 0
                ? t("scribeStory.effectNone", { boss })
                : t(
                    percent < 0
                      ? "scribeStory.effectWeaker"
                      : "scribeStory.effectStronger",
                    { boss, percent: Math.abs(percent) }
                  )}
            </p>
            <p className="text-sm text-slate-300">
              {t("scribeStory.answers", {
                helped: count(1),
                taken: count(-1),
                free: count(0),
              })}
            </p>
            <LibraryKeys count={keys} />
            <p className="text-sm text-amber-100/90">
              {bestCensorDifficulty !== null
                ? t("run.censor.beaten", { difficulty: bestCensorDifficulty })
                : t(
                    keys < LIBRARY_KEY_COUNT
                      ? "scribeStory.door"
                      : "scribeStory.doorOpen"
                  )}
            </p>
          </div>
        </section>

        <ol className="space-y-3">
          {SCRIBE_SCENE_IDS.map((sceneId, index) => {
            const answer = memory[sceneId];
            const missingKeys = getScribeSceneKeys(sceneId) > keys;
            return answer === undefined ? (
              <li
                key={sceneId}
                data-scribe-meeting="unknown"
                className="rounded-2xl border border-dashed border-slate-500/40 bg-slate-950/40 px-4 py-3 text-sm text-slate-300"
              >
                <strong className="font-semibold text-slate-100">
                  {t("scribeStory.meeting", { number: index + 1 })}
                </strong>
                {" · "}
                {missingKeys
                  ? t("scribeStory.keys", {
                      count: getScribeSceneKeys(sceneId),
                    })
                  : t(
                      index === 0
                        ? "scribeStory.first"
                        : index === nextIndex
                          ? "scribeStory.next"
                          : "scribeStory.later",
                      { number: index }
                    )}
              </li>
            ) : (
              <li key={sceneId} data-scribe-meeting="met">
                <Meeting
                  sceneId={sceneId}
                  number={index + 1}
                  answer={answer}
                  memory={memory}
                  // The last one told is the one to pick the story up from.
                  isOpen={index === nextIndex - 1}
                />
              </li>
            );
          })}
        </ol>

        {bestCensorDifficulty !== null && (
          <StoryEnding ending={getCensorEnding({ scribeMemory: memory })} />
        )}
      </div>
    </div>
  );
}

function Meeting({
  sceneId,
  number,
  answer,
  memory,
  isOpen,
}: {
  sceneId: ScribeSceneId;
  number: number;
  answer: ScribeResponse;
  memory: ScribeMemory;
  isOpen: boolean;
}) {
  const { t } = useTranslation();
  const text = (key: string) => keepFrenchSpacing(t(key));
  const choice = `events.${sceneId}.choices.${CHOICE_INDEX[answer]}`;
  return (
    <details
      open={isOpen}
      className="group rounded-2xl border border-amber-300/20 bg-slate-950/70 open:border-amber-300/40"
    >
      <summary className="list-none px-4 py-3 [&::-webkit-details-marker]:hidden">
        <div className="flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1.5">
          <span
            aria-hidden="true"
            className="text-amber-300 transition-transform group-open:rotate-90"
          >
            ›
          </span>
          <span className="text-sm text-slate-300">
            {t("scribeStory.meeting", { number })}
          </span>
          <h3 className="!m-0 font-serif text-lg text-amber-100">
            {t(`events.${sceneId}.title`)}
          </h3>
          <span
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-xs font-semibold sm:ml-auto",
              ANSWER_TONES[answer]
            )}
          >
            {t(
              answer > 0
                ? "special.choiceSignals.bossWeakened"
                : answer < 0
                  ? "special.choiceSignals.bossStrengthened"
                  : "scribeStory.bossUnchanged",
              { percent: SCENE_PERCENT }
            )}
          </span>
        </div>
      </summary>
      <div className="max-w-3xl space-y-3 px-4 pb-4 text-base leading-7 text-slate-100 sm:pl-11">
        <p className="italic text-amber-200/90">
          {text(`events.${sceneId}.flavorText`)}
        </p>
        <p>
          {text(
            getScribeRecallTextKey({ scribeMemory: memory }, sceneId) ??
              `events.${sceneId}.description`
          )}
        </p>
        <p className="font-semibold text-amber-100">
          {t("scribeStory.yourAnswer", { answer: t(`${choice}.label`) })}
        </p>
        <p>{text(`${choice}.outcomeText`)}</p>
      </div>
    </details>
  );
}

function StoryEnding({
  ending,
}: {
  ending: ReturnType<typeof getCensorEnding>;
}) {
  const { t } = useTranslation();
  const key = `run.censor.endings.${ending}`;
  return (
    <section
      data-scribe-ending={ending}
      className="rounded-2xl border border-emerald-300/30 bg-emerald-950/30 p-4 sm:p-6"
    >
      <p className="text-sm text-emerald-200">{t("scribeStory.ending")}</p>
      <h2 className="mt-1 font-serif text-2xl text-emerald-50">
        {t(`${key}.title`)}
      </h2>
      <div className="mt-3 max-w-3xl space-y-3 text-base leading-7 text-slate-100">
        {t(`${key}.text`)
          .split("\n")
          .map((line) => (
            <p key={line}>{keepFrenchSpacing(line)}</p>
          ))}
      </div>
    </section>
  );
}
