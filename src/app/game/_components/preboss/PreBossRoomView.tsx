"use client";

import { useState } from "react";

import type {
  CardInstance,
  CardDefinition,
  CardUpgradeBranch,
} from "@/game/schemas/cards";
import { cn } from "@/lib/utils/cn";
import { isUpgradableCard, UpgradePicker } from "../shared/UpgradePicker";
import { useTranslation } from "react-i18next";
import { getHpAfterHealRoom } from "@/game/engine/run";
import { RogueButton } from "@/components/ui/rogue";

const cinzel = { className: "font-serif" };

interface PreBossRoomViewProps {
  playerCurrentHp: number;
  playerMaxHp: number;
  relicIds: string[];
  deck: CardInstance[];
  cardDefs: Map<string, CardDefinition>;
  /** One guardian out of two is much stronger: the odds are all we tell. */
  hasToughGuardians: boolean;
  /** Library resources of the guardian of the last floor, already written out. */
  guardianResources?: string;
  onHeal: () => void;
  onUpgrade: (cardInstanceId: string, branch: CardUpgradeBranch) => void;
  onFight: () => void;
}

function Divider({ dim = false }: { dim?: boolean }) {
  return (
    <div
      className={cn(
        "h-px w-full max-w-md bg-gradient-to-r from-transparent to-transparent",
        dim ? "via-amber-500/20" : "via-amber-500/40"
      )}
    />
  );
}

export function PreBossRoomView({
  playerCurrentHp,
  playerMaxHp,
  relicIds,
  deck,
  cardDefs,
  hasToughGuardians,
  guardianResources,
  onHeal,
  onUpgrade,
  onFight,
}: PreBossRoomViewProps) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<"CHOOSE" | "UPGRADE">("CHOOSE");

  if (mode === "UPGRADE") {
    return (
      <UpgradeSubView
        deck={deck}
        cardDefs={cardDefs}
        onUpgrade={onUpgrade}
        onBack={() => setMode("CHOOSE")}
      />
    );
  }

  const hpAfterHeal = getHpAfterHealRoom({
    playerCurrentHp,
    playerMaxHp,
    relicIds,
  });
  const canHeal = hpAfterHeal > playerCurrentHp;
  const canUpgrade = deck.some((card) => isUpgradableCard(card, cardDefs));
  const choices = [
    {
      key: "heal",
      icon: "♥",
      title: t("preBoss.healTitle"),
      desc: t("preBoss.healDesc"),
      signal: canHeal
        ? t("preBoss.healSignal", {
            amount: hpAfterHeal - playerCurrentHp,
            after: hpAfterHeal,
            max: playerMaxHp,
          })
        : t("preBoss.healFull"),
      // Always open: it is also the way past the guardian.
      disabled: false,
      tone: "border-emerald-400/25 from-emerald-950/45 hover:!border-emerald-300/55",
      iconTone: "text-emerald-200 border-emerald-300/25 bg-emerald-500/10",
      onClick: onHeal,
    },
    {
      key: "upgrade",
      icon: "✒",
      title: t("preBoss.upgradeTitle"),
      desc: t("preBoss.upgradeDesc"),
      signal: t(canUpgrade ? "preBoss.upgradeSignal" : "preBoss.upgradeNone"),
      disabled: !canUpgrade,
      tone: "border-sky-400/25 from-sky-950/45 hover:!border-sky-300/55",
      iconTone: "text-sky-200 border-sky-300/25 bg-sky-500/10",
      onClick: () => setMode("UPGRADE"),
    },
    {
      key: "hunt",
      icon: "⚔",
      title: t("preBoss.huntTitle"),
      desc: t(hasToughGuardians ? "preBoss.huntOdds" : "preBoss.huntDesc"),
      signal: guardianResources
        ? t("preBoss.huntSignalWithResources", { resources: guardianResources })
        : t("preBoss.huntSignal"),
      disabled: false,
      tone: "border-rose-400/30 from-rose-950/50 hover:!border-rose-300/60",
      iconTone: "text-rose-200 border-rose-300/30 bg-rose-500/12",
      onClick: onFight,
    },
  ];

  return (
    <div className="relative isolate flex min-h-full flex-col items-center gap-5 overflow-hidden px-4 py-10 wide:max-lg:gap-2 wide:max-lg:py-2.5">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_18%,rgba(244,63,94,0.13),transparent_38%),linear-gradient(180deg,#080910,#12090d_68%,#050609)]" />
      <div className="pointer-events-none absolute left-1/2 top-10 -z-10 h-[27rem] w-72 -translate-x-1/2 rounded-t-[9rem] border border-rose-300/10 bg-gradient-to-b from-rose-950/24 to-black/60 shadow-[0_0_90px_rgba(136,19,55,0.16)]" />
      <div className="pointer-events-none absolute left-1/2 top-24 -z-10 h-72 w-px -translate-x-1/2 bg-rose-200/10" />
      <Divider />

      <p
        className={cn(
          cinzel.className,
          "max-w-[min(100%,22rem)] text-center text-[0.55rem] font-semibold uppercase leading-relaxed tracking-[0.35em] text-amber-400/50 [overflow-wrap:anywhere] wide:max-lg:hidden sm:tracking-[0.55em]"
        )}
      >
        {t("preBoss.label")}
      </p>

      <h2
        className={cn(
          cinzel.className,
          "max-w-[min(100%,24rem)] text-center text-2xl font-bold uppercase leading-snug tracking-[0.08em] text-amber-100 [overflow-wrap:anywhere] sm:tracking-[0.1em]"
        )}
      >
        {t("preBoss.title")}
      </h2>

      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-rose-300/25 bg-rose-950/45 text-3xl text-rose-200 shadow-[0_0_35px_rgba(244,63,94,0.14)] wide:max-lg:hidden">
        ⚔
      </div>

      <div className="h-px w-10 bg-gradient-to-r from-amber-500/60 to-transparent wide:max-lg:hidden" />

      <p className="max-w-lg text-center text-sm italic leading-relaxed text-amber-200/75 wide:max-lg:hidden">
        {t("preBoss.flavorText")}
      </p>

      <p className="max-w-md text-center text-sm text-amber-100/85 wide:max-lg:hidden">
        {t("preBoss.subtitle")}
      </p>

      <div className="text-sm font-semibold tabular-nums text-amber-100/90">
        {t("preBoss.hp", { current: playerCurrentHp, max: playerMaxHp })}
      </div>

      <div className="grid w-full max-w-4xl gap-3 wide:grid-cols-3 wide:max-lg:gap-2 md:grid-cols-3">
        {choices.map((choice) => (
          <RogueButton
            key={choice.key}
            onClick={choice.onClick}
            disabled={choice.disabled}
            type="text"
            className={cn(
              "!group !flex !h-auto !min-h-48 !flex-col !items-start !gap-3 !whitespace-normal !rounded-2xl !border",
              "!bg-gradient-to-b !to-slate-950/92 !px-5 !py-5 !text-left !shadow-[0_18px_45px_rgba(0,0,0,0.28)] wide:max-lg:!min-h-0 wide:max-lg:!gap-2 wide:max-lg:!px-3.5 wide:max-lg:!py-3",
              "!transition-all !duration-200",
              choice.disabled ? "!cursor-not-allowed" : "hover:!-translate-y-1",
              choice.tone
            )}
          >
            <span
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-xl border text-xl wide:max-lg:hidden",
                choice.iconTone
              )}
            >
              {choice.icon}
            </span>
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  cinzel.className,
                  "whitespace-normal break-words text-sm font-semibold uppercase tracking-[0.08em] text-amber-100 [overflow-wrap:anywhere] sm:tracking-[0.1em]"
                )}
              >
                {choice.title}
              </span>
            </div>
            <p className="break-words pl-0 text-[13px] font-normal italic leading-relaxed text-amber-200/75 [overflow-wrap:anywhere]">
              {choice.desc}
            </p>
            <span
              className={cn(
                "mt-auto rounded-full border px-2.5 py-1 text-xs font-bold tracking-[0.02em]",
                choice.iconTone
              )}
            >
              {choice.signal}
            </span>
          </RogueButton>
        ))}
      </div>

      <Divider dim />
    </div>
  );
}

function UpgradeSubView({
  deck,
  cardDefs,
  onUpgrade,
  onBack,
}: {
  deck: CardInstance[];
  cardDefs: Map<string, CardDefinition>;
  onUpgrade: (cardInstanceId: string, branch: CardUpgradeBranch) => void;
  onBack: () => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="relative isolate flex min-h-full flex-col items-center gap-5 overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_18%,rgba(56,189,248,0.13),transparent_38%),linear-gradient(180deg,#070b12,#08111b_68%,#050609)]" />
      <Divider />

      <p
        className={cn(
          cinzel.className,
          "max-w-[min(100%,22rem)] text-center text-[0.55rem] font-semibold uppercase leading-relaxed tracking-[0.35em] text-amber-400/50 [overflow-wrap:anywhere] sm:tracking-[0.55em]"
        )}
      >
        {t("preBoss.label")}
      </p>

      <h2
        className={cn(
          cinzel.className,
          "max-w-[min(100%,24rem)] text-center text-2xl font-bold uppercase leading-snug tracking-[0.08em] text-amber-100 [overflow-wrap:anywhere] sm:tracking-[0.1em]"
        )}
      >
        {t("preBoss.upgradeTitle")}
      </h2>

      <div className="h-px w-10 bg-gradient-to-r from-amber-500/60 to-transparent" />

      <p className="max-w-md text-center text-sm italic text-amber-200/50">
        {t("preBoss.upgradeHint")}
      </p>

      <UpgradePicker
        deck={deck}
        cardDefs={cardDefs}
        actionLabel={t("preBoss.upgradeAction")}
        onUpgrade={onUpgrade}
      />

      <RogueButton
        onClick={onBack}
        className={cn(
          cinzel.className,
          "!min-h-11 !border-amber-400/40 !bg-slate-950/70 !px-6 !text-base !text-amber-100"
        )}
      >
        {t("common.back")}
      </RogueButton>

      <Divider dim />
    </div>
  );
}
