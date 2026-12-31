"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import type { CardDefinition } from "@/game/schemas/cards";
import type { BiomeType } from "@/game/schemas/enums";
import { bossGuides } from "@/game/data/boss-guides";
import type {
  DefeatCause,
  StoryOutlook,
} from "@/game/engine/run-outcome-advice";
import type { RelicDefinitionData } from "@/game/data/relics";
import { COMBAT_BACKGROUNDS } from "@/lib/assets";
import { cn } from "@/lib/utils/cn";
import { formatRunDuration } from "@/lib/run-duration";
import {
  localizeCardDescription,
  localizeCardName,
  localizeCardType,
} from "@/lib/i18n/card-text";
import {
  localizeEnemyName,
  localizeRelicDescription,
  localizeRelicName,
} from "@/lib/i18n/entity-text";
import { formatResourceAmount } from "@/lib/i18n/resource-text";
import { localizeStoryTitle } from "@/lib/i18n/stories";
import { GameCard } from "../combat/GameCard";
import { NewBestiaryEntries } from "../shared/NewBestiaryEntries";
import { Tooltip } from "../shared/Tooltip";

type RunOutcomeStatus = "VICTORY" | "DEFEAT" | "ABANDONED";
type DefeatEncounterType = "NORMAL" | "ELITE" | "BOSS";

const cinzel = { className: "font-serif" };

const NO_OUTLOOK: StoryOutlook = { affordable: [], next: null };

interface RunOutcomeScreenProps {
  status: RunOutcomeStatus;
  /** The last realm crossed: a victory shows it. */
  realm: BiomeType;
  floor: number;
  currentRoom: number;
  totalRooms: number;
  gold: number;
  deckSize: number;
  relicCount: number;
  difficultyLevel: number | null;
  durationMs: number;
  fightsWon: number;
  currentHp: number;
  maxHp: number;
  earnedResourcesSummary: Array<[string, number]>;
  earnedResourceMultiplier: number;
  newlyUnlockedCards: CardDefinition[];
  newlyUnlockedRelics: RelicDefinitionData[];
  defeatEncounterType?: DefeatEncounterType;
  defeatCause?: DefeatCause | null;
  storyOutlook?: StoryOutlook;
  /** Enemies the last fight added to the Bestiary. */
  newBestiaryNames?: string[];
  /** What is left behind the last boss, on a victory. */
  door?: ReactNode;
  /** The Censor waits, or a key was found: the way out must not hide it. */
  hasDoorNews?: boolean;
  onBackToLibrary: () => Promise<void> | void;
  onNewRun: () => Promise<void> | void;
}

export function RunOutcomeScreen({
  status,
  realm,
  floor,
  currentRoom,
  totalRooms,
  gold,
  deckSize,
  relicCount,
  difficultyLevel,
  durationMs,
  fightsWon,
  currentHp,
  maxHp,
  earnedResourcesSummary,
  earnedResourceMultiplier,
  newlyUnlockedCards,
  newlyUnlockedRelics,
  defeatEncounterType = "NORMAL",
  defeatCause = null,
  storyOutlook = NO_OUTLOOK,
  newBestiaryNames = [],
  door,
  hasDoorNews = false,
  onBackToLibrary,
  onNewRun,
}: RunOutcomeScreenProps) {
  const { t } = useTranslation();
  const doorRef = useRef<HTMLDivElement>(null);
  const totalNewUnlocks =
    newlyUnlockedCards.length + newlyUnlockedRelics.length;
  const defeatNarrativeKey =
    defeatEncounterType === "ELITE"
      ? "run.defeatNarrative.elite"
      : defeatEncounterType === "BOSS"
        ? "run.defeatNarrative.boss"
        : "run.defeatNarrative.normal";

  const titleKey =
    status === "VICTORY"
      ? "run.victoryTitle"
      : status === "DEFEAT"
        ? "run.defeatTitle"
        : "run.abandonedTitle";

  const subtitle =
    status === "VICTORY"
      ? t("run.victorySubtitle", { floor })
      : status === "DEFEAT"
        ? t("run.defeatSubtitle")
        : t("run.abandonedSubtitle");

  const accentClass =
    status === "VICTORY"
      ? "text-emerald-300"
      : status === "DEFEAT"
        ? "text-rose-300"
        : "text-amber-300";

  const accentGlow =
    status === "VICTORY"
      ? "from-emerald-500/18 via-emerald-300/10 to-transparent"
      : status === "DEFEAT"
        ? "from-rose-500/18 via-rose-300/10 to-transparent"
        : "from-amber-500/18 via-amber-300/10 to-transparent";

  const badgeClass =
    status === "VICTORY"
      ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
      : status === "DEFEAT"
        ? "border-rose-400/35 bg-rose-500/10 text-rose-200"
        : "border-amber-400/35 bg-amber-500/10 text-amber-200";

  return (
    <div className="relative isolate px-4 pt-4 sm:px-6 sm:pt-8">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-x-8 top-0 h-64 rounded-full bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.16),transparent_68%)] blur-3xl" />
        <div
          className={cn(
            "absolute -left-12 top-10 h-56 w-56 rounded-full blur-[90px]",
            status === "VICTORY"
              ? "bg-emerald-500/18"
              : status === "DEFEAT"
                ? "bg-rose-500/18"
                : "bg-amber-500/18"
          )}
        />
        <div className="absolute bottom-0 right-0 h-64 w-64 rounded-full bg-sky-500/8 blur-[110px]" />
      </div>

      <section className="relative overflow-hidden rounded-[28px] border border-amber-500/20 bg-[#071019]/88 shadow-[0_22px_90px_rgba(0,0,0,0.42)]">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(250,204,21,0.08),transparent_34%,rgba(56,189,248,0.08))]" />
        <div
          className={cn(
            "pointer-events-none absolute inset-0 bg-gradient-to-r",
            accentGlow
          )}
        />
        {status === "VICTORY" && (
          // The last realm, painted: it fades out under the title.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            data-victory-scene={realm}
            src={COMBAT_BACKGROUNDS[realm]}
            alt=""
            className="pointer-events-none absolute inset-y-0 right-0 h-full w-full object-cover opacity-40 [mask-image:linear-gradient(to_right,transparent_10%,black_60%)] sm:w-3/4 sm:opacity-80"
          />
        )}
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(251,191,36,0.24)_1px,transparent_1px),linear-gradient(90deg,rgba(251,191,36,0.24)_1px,transparent_1px)] [background-size:34px_34px]" />

        <div className="relative flex flex-col gap-4 p-6 sm:p-8 lg:gap-8 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-2xl space-y-4">
            <span
              className={cn(
                "inline-flex w-fit items-center rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.34em]",
                badgeClass
              )}
            >
              {t(titleKey)}
            </span>
            <div className="space-y-3">
              <h2
                className={cn(
                  cinzel.className,
                  "text-4xl font-semibold uppercase tracking-[0.08em] sm:text-5xl",
                  accentClass
                )}
              >
                {t(titleKey)}
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {subtitle}
              </p>
              {status === "VICTORY" && (
                <p className="text-sm text-emerald-100">
                  {t("run.ending.lastRealm", {
                    realm: t(`biomeSelect.biomes.${realm}.name`),
                  })}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-3 text-xs uppercase tracking-[0.26em] text-amber-100/40">
              <span>{t("run.unlockCount", { count: totalNewUnlocks })}</span>
            </div>
            <NewBestiaryEntries names={newBestiaryNames} />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3 xl:min-w-[32rem]">
            <OutcomeStatCard label={t("layout.gold")} value={`${gold}`} />
            <OutcomeStatCard label={t("layout.deck")} value={`${deckSize}`} />
            <OutcomeStatCard
              label={t("layout.relics")}
              value={`${relicCount}`}
            />
            <OutcomeStatCard
              label={t("run.floorRoom", { floor })}
              value={`${Math.min(currentRoom + 1, totalRooms)}/${totalRooms}`}
            />
            <OutcomeStatCard
              label={t("run.duration")}
              value={formatRunDuration(durationMs)}
            />
            <OutcomeStatCard
              label={t("run.difficulty")}
              value={`${difficultyLevel ?? 0}`}
            />
            <OutcomeStatCard
              label={t("run.fightsWon")}
              value={`${fightsWon}`}
            />
            <OutcomeStatCard
              // A lost fight leaves 0 HP: this is what it started with.
              label={t(status === "DEFEAT" ? "run.hpBeforeFight" : "layout.hp")}
              value={`${Math.max(0, currentHp)}/${maxHp}`}
            />
          </div>
        </div>
      </section>

      {door && (
        <div ref={doorRef} className="scroll-mt-2">
          {door}
        </div>
      )}

      {status === "VICTORY" && (
        <section className="relative mt-6 grid gap-x-10 rounded-[24px] border border-emerald-300/25 bg-gradient-to-br from-emerald-950/50 to-slate-950 p-6 sm:p-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="text-xs uppercase tracking-widest text-emerald-300">
              {t("run.ending.kicker")}
            </p>
            <h3 className="mt-3 font-serif text-2xl text-emerald-50">
              {t("run.ending.title")}
            </h3>
            <p className="mt-4 text-base leading-7 text-slate-200">
              {t("run.ending.text")}
            </p>
          </div>
          <p className="mt-4 self-center border-l-2 border-emerald-300/40 pl-4 text-sm leading-6 text-emerald-100">
            {t("run.ending.consequence")}
          </p>
        </section>
      )}

      {status === "DEFEAT" && (
        <section className="relative mt-6 overflow-hidden rounded-[24px] border border-rose-400/20 bg-gradient-to-br from-rose-950/45 via-slate-950/90 to-slate-950 p-6 shadow-[0_18px_60px_rgba(76,5,25,0.22)] sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-16 text-[12rem] leading-none text-rose-300/[0.035]">
            ✦
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-rose-300/60">
            {t("run.defeatNarrative.kicker")}
          </p>
          <h3 className={cn(cinzel.className, "mt-3 text-2xl text-rose-100")}>
            {t(`${defeatNarrativeKey}.title`)}
          </h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base">
            {t(`${defeatNarrativeKey}.text`)}
          </p>
          {defeatCause && <DefeatCausePanel cause={defeatCause} />}
          <p className="mt-4 border-l-2 border-amber-300/30 pl-4 text-sm italic leading-relaxed text-amber-100/65">
            {t("run.defeatNarrative.returnPromise")}
          </p>
        </section>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-[24px] border border-slate-800 bg-slate-950/78 p-5 shadow-[0_18px_60px_rgba(0,0,0,0.3)]">
          <SectionTitle className={cinzel.className}>
            {t("run.resourcesGained")}
          </SectionTitle>
          {earnedResourceMultiplier > 1 ? (
            <div className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm leading-relaxed text-emerald-100">
              {t("run.resourceModifierBonus", {
                level: difficultyLevel ?? 0,
                percent: Math.round((earnedResourceMultiplier - 1) * 100),
              })}
            </div>
          ) : null}
          {earnedResourcesSummary.length === 0 ? (
            <EmptyPanel>{t("run.none")}</EmptyPanel>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {earnedResourcesSummary.map(([resource, amount]) => (
                <div
                  key={resource}
                  className="rounded-2xl border border-amber-500/12 bg-gradient-to-br from-slate-900/90 to-slate-950 px-4 py-3"
                >
                  <p className="text-[11px] uppercase tracking-[0.3em] text-slate-400">
                    {t(`reward.resources.${resource}`, {
                      defaultValue: resource,
                    })}
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-amber-100">
                    +{amount}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-[24px] border border-slate-800 bg-slate-950/78 p-5 shadow-[0_18px_60px_rgba(0,0,0,0.3)]">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-4">
              <SectionTitle className={cinzel.className}>
                {t("run.cardsUnlocked")}
              </SectionTitle>
              {newlyUnlockedCards.length === 0 ? (
                <EmptyPanel>{t("run.none")}</EmptyPanel>
              ) : (
                <div className="grid gap-3">
                  {newlyUnlockedCards.map((card) => (
                    <UnlockedCardTile key={card.id} definition={card} />
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <SectionTitle className={cinzel.className}>
                {t("run.relicsUnlocked", {
                  defaultValue: t("layout.relics"),
                })}
              </SectionTitle>
              {newlyUnlockedRelics.length === 0 ? (
                <EmptyPanel>{t("run.none")}</EmptyPanel>
              ) : (
                <div className="grid gap-3">
                  {newlyUnlockedRelics.map((relic) => (
                    <UnlockedRelicTile key={relic.id} relic={relic} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      <StoryOutlookLine outlook={storyOutlook} />

      <div
        data-outcome-actions
        className="sticky bottom-0 z-20 -mx-4 mt-4 flex flex-wrap justify-center gap-2 border-t border-amber-300/20 bg-[#050a11] px-4 py-2.5 sm:-mx-6 sm:gap-3 sm:py-3"
      >
        {hasDoorNews && (
          <button
            type="button"
            onClick={() => doorRef.current?.scrollIntoView({ block: "start" })}
            className={cn(
              OUTCOME_ACTION,
              cinzel.className,
              "border-red-300/60 bg-red-800/50 hover:bg-red-700/60"
            )}
          >
            {t("run.censor.seeDoor")}
          </button>
        )}
        <OutcomeLink href="/game" onLeave={onNewRun} primary={!hasDoorNews}>
          {t("run.newRun")}
        </OutcomeLink>
        <OutcomeLink href="/library" onLeave={onBackToLibrary}>
          {t("run.backToLibrary")}
        </OutcomeLink>
      </div>
    </div>
  );
}

/** What the Library sells next: a run always ends with a goal in sight. */
function StoryOutlookLine({ outlook }: { outlook: StoryOutlook }) {
  const { t } = useTranslation();
  const { affordable, next } = outlook;
  const story = affordable[0] ?? next?.story;
  if (!story) return null;
  const title = localizeStoryTitle(story, t);
  return (
    <p className="mt-6 text-center text-sm leading-relaxed text-amber-100">
      {affordable.length > 1
        ? t("run.affordableStories", {
            count: affordable.length - 1,
            story: title,
          })
        : affordable.length === 1
          ? t("run.affordableStory", { story: title })
          : next?.missing
            ? t("run.nextStory", {
                story: title,
                missing: formatResourceAmount(
                  t,
                  next.missing.resource,
                  next.missing.amount
                ),
              })
            : t("run.exchangeableStory", { story: title })}
    </p>
  );
}

const OUTCOME_ACTION =
  "inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider text-amber-100 transition hover:border-amber-300/60 sm:px-7 sm:text-sm sm:tracking-[0.2em]";

/** Both ways out record the run first, then open the page. */
function OutcomeLink({
  href,
  onLeave,
  primary = false,
  children,
}: {
  href: string;
  onLeave: () => Promise<void> | void;
  primary?: boolean;
  children: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        cinzel.className,
        OUTCOME_ACTION,
        primary
          ? "border-amber-300/60 bg-amber-500/25 hover:bg-amber-500/35"
          : "border-amber-400/30 bg-amber-500/10 hover:bg-amber-500/16"
      )}
      onClick={async (event) => {
        event.preventDefault();
        await onLeave();
      }}
    >
      {children}
    </Link>
  );
}

function DefeatCausePanel({ cause }: { cause: DefeatCause }) {
  const { t, i18n } = useTranslation();
  const names = [...new Set(cause.enemyIds)].map((id) => {
    const count = cause.enemyIds.filter((enemyId) => enemyId === id).length;
    const name = localizeEnemyName(id, id);
    return count > 1 ? `${name} (×${count})` : name;
  });
  const bossId = cause.enemyIds.find((id) => bossGuides[id]);
  const enemies = new Intl.ListFormat(i18n.language, {
    type: "conjunction",
  }).format(names);

  return (
    <div className="mt-4 max-w-3xl rounded-2xl border border-rose-300/20 bg-black/25 px-4 py-3 text-sm leading-relaxed text-rose-50">
      <p>
        {enemies
          ? t("run.defeatCause.enemies", { enemies, turn: cause.turn })
          : t("run.defeatCause.turn", { turn: cause.turn })}{" "}
        {t("run.defeatCause.entryHp", { hp: cause.entryHp, max: cause.maxHp })}
      </p>
      {bossId && (
        <p data-boss-reminder className="mt-2">
          <strong className="font-semibold text-rose-100">
            {t("run.defeatCause.bossRule", {
              boss: localizeEnemyName(bossId, bossId),
            })}
          </strong>{" "}
          {bossGuides[bossId]![i18n.language.startsWith("fr") ? "fr" : "en"]}
        </p>
      )}
      {cause.hints.map((hint) => (
        <p key={hint.kind} className="mt-2 text-amber-100">
          {hint.kind === "LOW_ENTRY_HP"
            ? t(
                hint.foughtElite
                  ? "run.defeatCause.lowEntryHpAfterElite"
                  : "run.defeatCause.lowEntryHp",
                { percent: hint.percent }
              )
            : t("run.defeatCause.unusedItems", { count: hint.count })}
        </p>
      ))}
    </div>
  );
}

function OutcomeStatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2 backdrop-blur-sm lg:p-4">
      <p className="text-[10px] uppercase tracking-[0.3em] text-slate-400">
        {label}
      </p>
      <p className="text-xl font-semibold text-amber-50 lg:mt-2 lg:text-2xl">
        {value}
      </p>
    </div>
  );
}

function SectionTitle({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <p
      className={cn(
        className,
        "text-sm font-semibold uppercase tracking-[0.22em] text-amber-100"
      )}
    >
      {children}
    </p>
  );
}

function EmptyPanel({ children }: { children: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/55 px-4 py-6 text-sm text-slate-500">
      {children}
    </div>
  );
}

function UnlockedCardTile({ definition }: { definition: CardDefinition }) {
  const { t } = useTranslation();
  const localizedName = localizeCardName(definition, t);
  const localizedType = localizeCardType(definition.type, t);

  return (
    <Tooltip
      content={
        <div className="p-1">
          <GameCard definition={definition} size="md" className="shadow-none" />
        </div>
      }
      className="block"
    >
      <div className="group rounded-2xl border border-amber-500/20 bg-gradient-to-br from-slate-900/95 to-slate-950 px-4 py-3 transition duration-150 hover:-translate-y-1 hover:border-amber-300/30 hover:shadow-[0_18px_30px_rgba(251,191,36,0.08)]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.28em] text-amber-300/55">
              {t(`gameCard.rarity.${definition.rarity}`, {
                defaultValue: definition.rarity,
              })}
            </p>
            <p className="mt-1 text-sm font-semibold text-amber-50">
              {localizedName}
            </p>
          </div>
          <span className="rounded-full border border-amber-400/20 bg-amber-500/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-200/80">
            {definition.energyCost}
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-400">{localizedType}</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-300">
          {localizeCardDescription(definition, t)}
        </p>
      </div>
    </Tooltip>
  );
}

function UnlockedRelicTile({ relic }: { relic: RelicDefinitionData }) {
  const { t } = useTranslation();
  const localizedName = localizeRelicName(relic.id, relic.name);
  const localizedDescription = localizeRelicDescription(
    relic.id,
    relic.description
  );

  return (
    <Tooltip content={<RelicPreview relic={relic} />} className="block">
      <div className="group rounded-2xl border border-sky-500/20 bg-gradient-to-br from-slate-900/95 to-slate-950 px-4 py-3 transition duration-150 hover:-translate-y-1 hover:border-sky-300/30 hover:shadow-[0_18px_30px_rgba(56,189,248,0.08)]">
        <p className="text-[10px] uppercase tracking-[0.28em] text-sky-300/55">
          {t(`gameCard.rarity.${relic.rarity}`, { defaultValue: relic.rarity })}
        </p>
        <p className="mt-1 text-sm font-semibold text-slate-100">
          {localizedName}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          {localizedDescription}
        </p>
      </div>
    </Tooltip>
  );
}

function RelicPreview({ relic }: { relic: RelicDefinitionData }) {
  const { t } = useTranslation();
  const localizedName = localizeRelicName(relic.id, relic.name);
  const localizedDescription = localizeRelicDescription(
    relic.id,
    relic.description
  );

  return (
    <div className="w-[220px] rounded-2xl border border-sky-400/25 bg-slate-950/95 p-4">
      <p className="text-[10px] uppercase tracking-[0.3em] text-sky-300/60">
        {t(`gameCard.rarity.${relic.rarity}`, { defaultValue: relic.rarity })}
      </p>
      <p className={cn(cinzel.className, "mt-2 text-base text-slate-100")}>
        {localizedName}
      </p>
      <p className="mt-3 text-xs leading-relaxed text-slate-300">
        {localizedDescription}
      </p>
    </div>
  );
}
