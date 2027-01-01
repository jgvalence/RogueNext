"use client";

import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { RogueButton } from "@/components/ui/rogue";

export default function GameError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useTranslation();

  useEffect(() => {
    console.error("Game error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-950 text-white">
      <h2 className="text-2xl font-bold text-red-400">
        {t("gameError.title")}
      </h2>
      <p className="max-w-md text-center text-gray-400">
        {t("gameError.description")}
      </p>
      {error.message && (
        <pre className="max-w-lg rounded bg-gray-900 p-3 text-xs text-gray-500">
          {error.message}
        </pre>
      )}
      <div className="flex gap-3">
        <RogueButton type="primary" size="large" onClick={reset}>
          {t("gameError.tryAgain")}
        </RogueButton>
        {/* A plain link: the page is loaded again after an error. */}
        <RogueButton size="large" href="/game">
          {t("gameError.backToMenu")}
        </RogueButton>
      </div>
    </div>
  );
}
