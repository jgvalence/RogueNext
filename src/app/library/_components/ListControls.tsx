"use client";

import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { RogueButton } from "@/components/ui/rogue";
import { LIST_BATCH } from "@/components/shared/use-batched-list";

/** Number of results, and the way out of a filter that hides everything. */
export function ListStatus({
  count,
  isFiltered,
  onReset,
}: {
  count: number;
  isFiltered: boolean;
  onReset: () => void;
}) {
  const { t } = useTranslation();
  const status = useRef<HTMLParagraphElement>(null);
  return (
    <div className="flex min-h-11 flex-wrap items-center justify-between gap-2">
      <p
        ref={status}
        role="status"
        tabIndex={-1}
        className="!mb-0 text-sm text-gray-300"
      >
        {t("menu.resultCount", { count })}
      </p>
      {isFiltered && (
        <RogueButton
          onClick={() => {
            onReset();
            // The button leaves with the filters: keep the keyboard here.
            status.current?.focus();
          }}
        >
          {t("menu.clearFilters")}
        </RogueButton>
      )}
    </div>
  );
}

export function ShowMore({
  remaining,
  onClick,
}: {
  remaining: number;
  onClick: () => void;
}) {
  const { t } = useTranslation();
  if (remaining === 0) return null;
  return (
    <div className="flex justify-center pt-2">
      <RogueButton onClick={onClick}>
        {t("menu.showMore", {
          count: Math.min(LIST_BATCH, remaining),
          remaining,
        })}
      </RogueButton>
    </div>
  );
}
