"use client";

import { RogueButton } from "@/components/ui/rogue";
import type { BiomeType } from "@/game/schemas/enums";
import { BIOME_METADATA } from "@/game/data/biomes";
import { enemyDefinitions } from "@/game/data/enemies";
import { COMBAT_BACKGROUNDS } from "@/lib/assets";
import { localizeEnemyName } from "@/lib/i18n/entity-text";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils/cn";
import { SaveAndQuitButton } from "../shared/SaveAndQuitButton";

interface BiomeSelectScreenProps {
  choices: BiomeType[];
  /** Null when the expedition starts: no floor is cleared yet. */
  clearedFloor: number | null;
  /** Null in Infinite mode, which has no last floor. */
  totalFloors: number | null;
  /** HP given back on the way to the next floor. */
  healedHp?: number;
  /** The server holds the run as it stands on this screen. */
  isSaved: boolean;
  /** Undefined while saving fails: the page already says so. */
  onSaveAndQuit?: () => Promise<boolean>;
  onChoose: (biome: BiomeType) => void;
}

const getBosses = (biome: BiomeType) =>
  enemyDefinitions.filter(
    (enemy) => enemy.isBoss && !enemy.isScriptedOnly && enemy.biome === biome
  );

export function BiomeSelectScreen({
  choices,
  clearedFloor,
  totalFloors,
  healedHp = 0,
  isSaved,
  onSaveAndQuit,
  onChoose,
}: BiomeSelectScreenProps) {
  const { t } = useTranslation();
  const nextFloor = (clearedFloor ?? 0) + 1;

  return (
    <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col items-center justify-center gap-8 px-4 py-10 short:gap-3 short:py-3 wide:max-lg:!gap-2 wide:max-lg:!py-2">
      {/* On a phone held sideways, the title and the save share one line. */}
      <div className="flex w-full flex-col items-center gap-[inherit] wide:max-lg:flex-row wide:max-lg:justify-between">
        <div className="text-center wide:max-lg:text-left">
          {clearedFloor !== null && (
            <p className="text-sm font-medium uppercase tracking-widest text-amber-300/85 wide:max-lg:hidden">
              {t("biomeSelect.floorCleared", { floor: clearedFloor })}
            </p>
          )}
          <h2 className="mt-1 text-3xl font-bold text-amber-100 short:mt-0 wide:max-lg:text-xl">
            {t("biomeSelect.title")}
          </h2>
          <p className="mt-2 text-sm text-gray-400 short:mt-0.5 wide:max-lg:hidden">
            {t("biomeSelect.subtitle")}
          </p>
          {healedHp > 0 && (
            <p
              data-floor-heal
              className="mt-1 text-sm text-emerald-300 short:mt-0.5"
            >
              {t("biomeSelect.healed", { hp: healedHp })}
            </p>
          )}
        </div>

        {clearedFloor !== null && onSaveAndQuit && (
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 rounded-xl border border-emerald-700/50 bg-emerald-950/40 px-4 py-3 short:py-1.5">
            <p
              role="status"
              className="!m-0 text-center text-sm text-slate-200"
            >
              {isSaved ? (
                <>
                  <strong className="font-semibold text-emerald-300">
                    {t("biomeSelect.saved")}
                  </strong>
                  <span className="wide:max-lg:hidden">
                    {" · "}
                    {t("biomeSelect.savedHint")}
                  </span>
                </>
              ) : (
                t("layout.saving")
              )}
            </p>
            <SaveAndQuitButton onSaveAndQuit={onSaveAndQuit} secondary />
          </div>
        )}
      </div>

      <div
        data-testid="biome-select-grid"
        className={cn(
          "grid w-full grid-cols-1 gap-4 wide:max-lg:gap-2 md:grid-cols-2",
          choices.length > 2
            ? "wide:!grid-cols-3"
            : "max-w-4xl wide:!grid-cols-2"
        )}
      >
        {choices.map((biome) => {
          const meta = BIOME_METADATA[biome];
          const baseKey = `biomeSelect.biomes.${biome}`;
          return (
            <RogueButton
              key={biome}
              onClick={() => onChoose(biome)}
              type="text"
              className="!flex !h-full !min-h-[18rem] !w-full !min-w-0 !flex-col !items-start !justify-start !gap-3 !overflow-hidden !whitespace-normal !rounded-xl !border !border-amber-800/40 !bg-gray-900/80 !p-5 !text-left transition-all duration-200 hover:!border-amber-500/70 hover:!bg-gray-800/80 hover:!shadow-lg hover:!shadow-amber-900/20 active:!scale-[0.98] short:!min-h-0 short:!gap-2 short:!p-4 wide:max-lg:!p-3"
            >
              {/* The scene the player is about to fight in. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={COMBAT_BACKGROUNDS[biome]}
                alt=""
                className="-mx-5 -mt-5 h-32 w-[calc(100%+2.5rem)] max-w-none object-cover short:!h-24 wide:max-lg:!hidden sm:h-40"
              />

              <div className="w-full min-w-0">
                <h3 className="break-words text-xl font-bold leading-snug text-amber-200 [overflow-wrap:anywhere] wide:max-lg:text-base">
                  {t(`${baseKey}.name`, { defaultValue: meta.name })}
                </h3>
                <p className="mt-1 break-words text-sm text-gray-400 [overflow-wrap:anywhere] wide:max-lg:text-[13px] wide:max-lg:leading-snug">
                  {t(`${baseKey}.description`, {
                    defaultValue: meta.description,
                  })}
                </p>
              </div>

              <div className="mt-auto w-full min-w-0 rounded-md border border-gray-700/50 bg-gray-950/50 px-3 py-2 wide:max-lg:border-0 wide:max-lg:bg-transparent wide:max-lg:p-0">
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400 wide:max-lg:hidden">
                  {t("biomeSelect.enemies")}
                </p>
                <p className="mt-0.5 break-words text-sm text-gray-300 [overflow-wrap:anywhere]">
                  {t(`${baseKey}.enemyPreview`, {
                    defaultValue: meta.enemyPreview,
                  })}
                </p>
                <p
                  data-realm-bosses
                  className="mt-0.5 break-words text-sm text-amber-200/90 [overflow-wrap:anywhere]"
                >
                  {t("biomeSelect.bosses", {
                    names: getBosses(biome)
                      .map(({ id, name }) => localizeEnemyName(id, name))
                      .join(t("biomeSelect.bossSeparator")),
                  })}
                </p>
              </div>

              <p className="break-words text-xs italic text-gray-400 [overflow-wrap:anywhere] wide:max-lg:hidden">
                {t(`${baseKey}.flavor`, { defaultValue: meta.flavor })}
              </p>

              {/* The whole card is the button: this only looks like one. */}
              <span
                data-enter-realm
                className="mt-1 w-full rounded-lg border border-[#efd49a] bg-[linear-gradient(180deg,#edd6a1,#c49a54)] px-4 py-2.5 text-center text-sm font-bold text-[#281b0e] short:py-2"
              >
                {t("biomeSelect.enterRealm")}
              </span>
            </RogueButton>
          );
        })}
      </div>

      <p className="text-sm text-gray-400">
        {totalFloors === null
          ? t("biomeSelect.nextFloorInfinite", { floor: nextFloor })
          : t("biomeSelect.nextFloor", {
              floor: nextFloor,
              total: totalFloors,
            })}
      </p>
    </div>
  );
}
