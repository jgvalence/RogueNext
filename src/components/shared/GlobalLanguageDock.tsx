"use client";

import { usePathname } from "next/navigation";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { isMenuRoute } from "./MenuShell";

export function GlobalLanguageDock() {
  const pathname = usePathname();
  if (isMenuRoute(pathname)) return null;
  const isGameRoute =
    pathname?.startsWith("/game") || pathname?.startsWith("/dev/");
  const routeVisibilityClass = isGameRoute ? "hidden" : "";

  return (
    <div
      className={`pointer-events-none fixed right-[max(0.75rem,env(safe-area-inset-right))] z-[10000] ${routeVisibilityClass} ${
        isGameRoute
          ? "bottom-3 sm:bottom-4"
          : "top-[max(0.75rem,env(safe-area-inset-top))]"
      }`}
    >
      <div className="pointer-events-auto">
        <LanguageSwitcher />
      </div>
    </div>
  );
}
