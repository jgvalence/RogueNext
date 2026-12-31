import { useTranslation } from "react-i18next";
import { LIBRARY_KEY_COUNT } from "@/game/engine/library-keys";
import { cn } from "@/lib/utils/cn";

export function KeyIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="7.5" cy="16.5" r="4" />
      <path d="m10.5 13.5 9-9M15 9l3 3M18 6l2.5 2.5" />
    </svg>
  );
}

/** The five keys of the last door: bright once found, the number in words. */
export function LibraryKeys({ count }: { count: number }) {
  const { t } = useTranslation();
  return (
    <p data-library-keys={count} className="flex flex-wrap items-center gap-3">
      <span aria-hidden="true" className="flex gap-1.5">
        {Array.from({ length: LIBRARY_KEY_COUNT }, (_, index) => (
          <span
            key={index}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg border",
              index < count
                ? "border-amber-300/70 bg-amber-400/20 text-amber-200"
                : "border-slate-500/40 bg-slate-950/60 text-slate-500"
            )}
          >
            <KeyIcon className="h-5 w-5" />
          </span>
        ))}
      </span>
      <strong className="text-base font-semibold text-amber-100">
        {t("libraryKeys.held", { count, total: LIBRARY_KEY_COUNT })}
      </strong>
    </p>
  );
}
