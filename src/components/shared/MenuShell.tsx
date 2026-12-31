"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useEffect, useRef, type ReactNode } from "react";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function isMenuRoute(path: string) {
  return [
    "/library",
    "/runs",
    "/leaderboard",
    "/rules",
    "/changelog",
    "/auth/signin",
    "/auth/signup",
  ].some((route) => path === route || path.startsWith(route + "/"));
}

export function MenuShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { t } = useTranslation();
  const navigation = useRef<HTMLElement>(null);
  // On a phone the links scroll sideways: bring the current one into view.
  useEffect(() => {
    const nav = navigation.current;
    const current = nav?.querySelector<HTMLElement>("[aria-current]");
    if (!nav || !current) return;
    nav.scrollLeft =
      current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
  }, [pathname]);
  if (!isMenuRoute(pathname)) return children;
  const links = [
    ["/library", "library"],
    ["/library/collection", "collection"],
    ["/library/bestiary", "bestiary"],
    ["/library/scribe", "scribe"],
    ["/runs", "history"],
    ["/leaderboard", "leaderboard"],
    ["/rules", "rules"],
    ["/changelog", "releaseNotes"],
  ];
  return (
    <div className="menu-shell">
      <a className="menu-skip" href="#menu-content">
        {t("menu.skip")}
      </a>
      <header className="menu-masthead">
        <Link href="/" className="menu-brand" aria-label={t("menu.home")}>
          <span aria-hidden="true" className="menu-seal">
            P
          </span>
          <span>
            Panlibrarium<small>{t("menu.subtitle")}</small>
          </span>
        </Link>
        <div className="menu-tools">
          <LanguageSwitcher />
          <Link href="/game" className="menu-expedition">
            {t("menu.expedition")} <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </header>
      <nav
        ref={navigation}
        className="menu-navigation"
        aria-label={t("menu.navigation")}
      >
        <Link href="/">{t("menu.home")}</Link>
        {links.map(([href, label]) => (
          <Link
            key={href}
            href={href!}
            aria-current={pathname === href ? "page" : undefined}
          >
            {t(`menu.${label}`)}
          </Link>
        ))}
      </nav>
      <div id="menu-content" tabIndex={-1} className="menu-content">
        {children}
      </div>
      <footer className="menu-footer">
        <span>Panlibrarium</span>
        <span>{t("menu.footer")}</span>
      </footer>
    </div>
  );
}
