"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { RogueButton, RogueModal } from "@/components/ui/rogue";
import { isIosBrowserTab } from "@/lib/utils/ios";

/**
 * Fullscreen toggle. iPhone browsers do not let a page go fullscreen, so there
 * the button explains the only way to do it: the Home Screen.
 */
export function FullscreenButton() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<"none" | "native" | "ios">("none");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    setMode(
      document.fullscreenEnabled ? "native" : isIosBrowserTab() ? "ios" : "none"
    );
    const sync = () => setIsFullscreen(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  if (mode === "none") return null;

  const toggle = async () => {
    if (mode === "ios") {
      setShowHelp(true);
      return;
    }
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      // Browser may block fullscreen when not allowed by user gesture/policy.
    }
  };

  const label = isFullscreen
    ? t("layout.exitFullscreen")
    : t("layout.fullscreen");

  return (
    <>
      <RogueButton
        aria-label={label}
        onClick={toggle}
        className="!h-auto !rounded !border !border-cyan-700/70 !bg-transparent !px-2 !py-1 !text-xs !font-semibold !text-cyan-200 transition hover:!border-cyan-400 hover:!text-white"
        title={label}
      >
        {/* The words only where the bar has room: a wide screen, or a phone held
            sideways, which hides the deck and the resources. */}
        <span
          aria-hidden="true"
          className="text-sm leading-none xl:hidden [@media(min-width:640px)_and_(max-height:540px)]:hidden"
        >
          ⛶
        </span>
        <span className="hidden xl:inline [@media(min-width:640px)_and_(max-height:540px)]:inline">
          {label}
        </span>
      </RogueButton>
      {showHelp && (
        <RogueModal
          open
          centered
          footer={null}
          width={400}
          title={t("layout.iosFullscreen.title")}
          onCancel={() => setShowHelp(false)}
        >
          <p className="text-sm text-slate-200">
            {t("layout.iosFullscreen.reason")}
          </p>
          <ol className="my-3 list-decimal space-y-1.5 pl-5 text-sm text-slate-100">
            <li>{t("layout.iosFullscreen.share")}</li>
            <li>{t("layout.iosFullscreen.add")}</li>
            <li>{t("layout.iosFullscreen.open")}</li>
          </ol>
          <p className="text-xs text-amber-200/90">
            {t("layout.iosFullscreen.signIn")}
          </p>
        </RogueModal>
      )}
    </>
  );
}
