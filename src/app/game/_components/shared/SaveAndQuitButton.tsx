"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RogueButton } from "@/components/ui/rogue";
import { cn } from "@/lib/utils/cn";

interface SaveAndQuitButtonProps {
  /** Resolves to true when the player is leaving, false when saving failed. */
  onSaveAndQuit: () => Promise<boolean>;
  className?: string;
}

export function SaveAndQuitButton({
  onSaveAndQuit,
  className,
}: SaveAndQuitButtonProps) {
  const { t } = useTranslation();
  const [isSaving, setIsSaving] = useState(false);
  return (
    <RogueButton
      type="primary"
      loading={isSaving}
      onClick={async () => {
        setIsSaving(true);
        // While the next page loads, the button keeps saying so.
        if (!(await onSaveAndQuit())) setIsSaving(false);
      }}
      className={cn("!h-auto !px-3 !py-2 !text-sm !font-semibold", className)}
    >
      {t(isSaving ? "layout.saving" : "layout.saveAndQuit")}
    </RogueButton>
  );
}
