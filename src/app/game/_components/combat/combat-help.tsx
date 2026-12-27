"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { RogueButton } from "@/components/ui/rogue";
import { keepFrenchSpacing } from "@/lib/i18n/french-spacing";
import { usePointerContext } from "../../_hooks/use-media-query";

interface CombatHelpProps {
  kicker: string;
  /** Beside the kicker: leaving the help must not compete with its message. */
  corner?: ReactNode;
  /** What to do. It comes first, so that a small screen never cuts it. */
  title: string;
  /** Why it matters. */
  children: string;
  actions?: ReactNode;
}

/** The frame shared by every help shown during a fight. */
export function CombatHelp({
  kicker,
  corner,
  title,
  children,
  actions,
}: CombatHelpProps) {
  return (
    <aside
      data-keep-selection="true"
      className="combat-help"
      aria-label={kicker}
    >
      <div className="combat-help-heading">
        <span>{kicker}</span>
        {corner}
      </div>
      <div className="combat-help-copy" aria-live="polite" aria-atomic="true">
        <h3>{keepFrenchSpacing(title)}</h3>
        <p>{keepFrenchSpacing(children)}</p>
      </div>
      {actions && <div className="combat-help-actions">{actions}</div>}
    </aside>
  );
}

interface FirstTimeHelpProps {
  /** Where its `title` and `description` are in the messages. */
  textKey: "rewrite.intro" | "rewrite.guide" | "combat.itemsGuide";
  values?: Record<string, string | number>;
  onClose: () => void;
  onTry?: () => void;
}

/** Presents a mechanic once, when the player first meets it. */
export function FirstTimeHelp({
  textKey,
  values,
  onClose,
  onTry,
}: FirstTimeHelpProps) {
  const { t } = useTranslation();
  const context = usePointerContext();
  return (
    <CombatHelp
      kicker={t("combat.firstTime")}
      title={t(`${textKey}.title`, values)}
      actions={
        onTry ? (
          <>
            <RogueButton type="text" onClick={onClose}>
              {t("rewrite.guide.later")}
            </RogueButton>
            <RogueButton onClick={onTry}>{t("rewrite.guide.try")}</RogueButton>
          </>
        ) : (
          <RogueButton onClick={onClose}>{t("combat.gotIt")}</RogueButton>
        )
      }
    >
      {t(`${textKey}.description`, { ...values, context })}
    </CombatHelp>
  );
}
