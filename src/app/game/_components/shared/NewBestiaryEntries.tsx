"use client";

import { useTranslation } from "react-i18next";

/** Names the enemies met for the first time, inside the page: no choice is
 * ever covered. */
export function NewBestiaryEntries({ names }: { names: string[] }) {
  const { t, i18n } = useTranslation();
  if (names.length === 0) return null;
  return (
    <p className="m-0 text-[13px] leading-snug text-amber-200">
      {t("run.newBestiaryEntries", {
        count: names.length,
        names: new Intl.ListFormat(i18n.language, {
          type: "conjunction",
        }).format(names),
      })}
    </p>
  );
}
