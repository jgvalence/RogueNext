"use client";

import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { RoguePageHeader, RogueTag } from "@/components/ui/rogue";
import {
  RELEASE_NOTES,
  markReleaseNotesSeen,
  type ReleaseNote,
  type ReleaseNoteLocale,
  type ReleaseNoteSectionKind,
} from "@/lib/release-notes";

const SECTION_TAG_CLASSES: Record<ReleaseNoteSectionKind, string> = {
  gameplay: "border-sky-300/30 bg-sky-300/10 text-sky-100",
  balance: "border-amber-300/30 bg-amber-300/10 text-amber-100",
  interface: "border-violet-300/30 bg-violet-300/10 text-violet-100",
  fixes: "border-emerald-300/30 bg-emerald-300/10 text-emerald-100",
};

function formatNoteDate(date: string, locale: ReleaseNoteLocale): string {
  // Noon UTC keeps the same calendar day in every time zone.
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

export function ReleaseNotesClient() {
  const { t, i18n } = useTranslation();
  const locale: ReleaseNoteLocale =
    (i18n.resolvedLanguage ?? i18n.language) === "en" ? "en" : "fr";

  useEffect(() => {
    markReleaseNotesSeen();
  }, []);

  return (
    <div className="space-y-5">
      <RoguePageHeader
        title={t("releaseNotes.title")}
        subtitle={t("releaseNotes.subtitle")}
        backHref="/"
        backLabel={
          <>
            {"<-"} {t("releaseNotes.backHome")}
          </>
        }
        actions={
          <RogueTag
            bordered
            className="rounded-lg border border-amber-200/25 bg-amber-200/10 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-amber-100/80"
          >
            {t("releaseNotes.kicker")}
          </RogueTag>
        }
      />

      <section className="space-y-3">
        {RELEASE_NOTES.map((note, index) => (
          <ReleaseNoteCard
            key={note.id}
            note={note}
            locale={locale}
            isLatest={index === 0}
          />
        ))}
      </section>

      <p className="px-1 text-xs text-amber-100/50">
        {t("releaseNotes.reconstructed")}
      </p>
    </div>
  );
}

function ReleaseNoteCard({
  note,
  locale,
  isLatest,
}: {
  note: ReleaseNote;
  locale: ReleaseNoteLocale;
  isLatest: boolean;
}) {
  const { t } = useTranslation();

  return (
    <details
      open={isLatest}
      className={`group rounded-xl border bg-[#0A1118]/85 ${
        isLatest ? "border-amber-300/35" : "border-amber-100/15"
      }`}
    >
      {/* `.menu-page summary` sets a list-item layout for other pages.
          A summary may only hold inline content and headings: grid cells. */}
      <summary className="!grid list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 !px-4 sm:!px-5 [&::-webkit-details-marker]:hidden">
        <span className="col-start-1 row-start-1 flex flex-wrap items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-amber-100/55">
          <time dateTime={note.date}>{formatNoteDate(note.date, locale)}</time>
          {isLatest ? (
            <span className="rounded-full border border-amber-300/40 bg-amber-300/15 px-2 py-0.5 tracking-[0.18em] text-amber-200">
              {t("releaseNotes.latest")}
            </span>
          ) : null}
        </span>
        <h2 className="col-start-1 row-start-2 mt-1 text-base font-bold leading-snug text-amber-50 sm:text-lg">
          {note.title[locale]}
        </h2>
        <span
          aria-hidden="true"
          className="col-start-2 row-span-2 row-start-1 text-lg leading-none text-amber-200/70 transition-transform duration-150 group-open:rotate-90"
        >
          ›
        </span>
      </summary>

      <div className="space-y-4 border-t border-amber-100/10 px-4 pb-5 pt-4 sm:px-5">
        {note.summary ? (
          <p className="text-sm leading-relaxed text-amber-50/85 sm:text-base">
            {note.summary[locale]}
          </p>
        ) : null}

        {note.sections.map((section) => (
          <div key={section.kind}>
            <h3>
              <span
                className={`inline-block rounded-md border px-2 py-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] ${SECTION_TAG_CLASSES[section.kind]}`}
              >
                {t(`releaseNotes.sections.${section.kind}`)}
              </span>
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-amber-50/80 marker:text-amber-300/60">
              {section.items.map((item, index) => (
                <li key={`${section.kind}-${index}`}>{item[locale]}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}
