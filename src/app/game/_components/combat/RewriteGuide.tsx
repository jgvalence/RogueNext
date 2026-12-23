"use client";

import { useTranslation } from "react-i18next";
import { RogueButton } from "@/components/ui/rogue";

/** Offers the first rewriting, in the same frame as the first fight's guide. */
export function RewriteGuide({
  onTry,
  onLater,
}: {
  onTry: () => void;
  onLater: () => void;
}) {
  const { t } = useTranslation();
  return (
    <aside
      data-keep-selection="true"
      className="first-combat-guide"
      aria-label={t("rewrite.guide.title")}
    >
      <div className="first-combat-guide-copy" aria-live="polite">
        <div className="first-combat-guide-heading">
          <span>{t("rewrite.guide.kicker")}</span>
        </div>
        <h3>{t("rewrite.guide.title")}</h3>
        <p>{t("rewrite.guide.description")}</p>
      </div>
      <div className="first-combat-guide-actions">
        <RogueButton type="text" onClick={onLater}>
          {t("rewrite.guide.later")}
        </RogueButton>
        <RogueButton onClick={onTry}>{t("rewrite.guide.try")}</RogueButton>
      </div>
    </aside>
  );
}
