"use client";

import { useTranslation } from "react-i18next";
import { ModalAutoFocus } from "@/components/ui/rogue/ModalAutoFocus";
import { RogueModal } from "@/components/ui/rogue/RogueModal";
import { MISBOUND_ID } from "@/game/data/misbound";
import { getEnemyImageSrc } from "@/lib/assets";
import { localizeEnemyName } from "@/lib/i18n/entity-text";
import { listBossNames } from "./boss-names";

interface CensorRisesProps {
  isOpen: boolean;
  /** The three bosses of the expedition, in the order he strikes. */
  bossIds: string[];
  onContinue: () => void;
}

/** In D5 he falls, and gets up with the stories the hero has beaten. */
export function CensorRises({ isOpen, bossIds, onContinue }: CensorRisesProps) {
  const { t, i18n } = useTranslation();
  const paragraphs = t("run.censor.rises.text", {
    bosses: listBossNames(bossIds, i18n.language),
  }).split("\n");
  return (
    <RogueModal
      open={isOpen}
      onCancel={onContinue}
      footer={null}
      centered
      width={860}
      title={localizeEnemyName(MISBOUND_ID, MISBOUND_ID)}
      className="[&_.ant-modal-content]:!rounded-xl [&_.ant-modal-content]:!border [&_.ant-modal-content]:!border-red-300/30 [&_.ant-modal-content]:!bg-slate-950 [&_.ant-modal-header]:!bg-transparent"
    >
      <ModalAutoFocus />
      <div data-censor-rises className="text-slate-100">
        <div className="grid max-h-[68dvh] gap-x-7 gap-y-4 overflow-y-auto pr-1 sm:grid-cols-[1fr_1.1fr] [@media(max-height:500px)]:max-h-[56dvh]">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getEnemyImageSrc(MISBOUND_ID)}
              alt=""
              className="aspect-[5/2] w-full rounded-xl border border-red-300/40 object-cover object-[50%_20%] sm:aspect-[3/2]"
            />
            <div className="mt-3 flex justify-center gap-3">
              {bossIds.map((id) => (
                <figure key={id} className="w-1/3 text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getEnemyImageSrc(id, "thumb")}
                    alt=""
                    className="aspect-[3/2] w-full rounded-lg border border-amber-300/40 object-cover"
                  />
                  <figcaption className="mt-1 text-xs text-amber-100">
                    {localizeEnemyName(id, id)}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-red-200">
              {t("run.censor.rises.kicker")}
            </p>
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-base leading-7">
                {paragraph}
              </p>
            ))}
            <p className="mt-4 border-t border-amber-200/20 pt-4 text-sm leading-6 text-amber-100">
              {t("run.censor.rises.rule")}
            </p>
          </div>
        </div>
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex min-h-11 items-center rounded-full border border-red-300/60 bg-red-800/50 px-7 py-2 font-serif text-sm font-semibold uppercase tracking-[0.2em] text-red-50 transition hover:bg-red-700/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-200"
          >
            {t("run.censor.rises.continue")}
          </button>
        </div>
      </div>
    </RogueModal>
  );
}
