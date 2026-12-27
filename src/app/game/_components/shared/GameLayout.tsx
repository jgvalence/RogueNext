"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Checkbox, Slider } from "antd";
import { useTranslation } from "react-i18next";
import { useGame } from "../../_providers/game-provider";
import { FullscreenButton } from "./FullscreenButton";
import { setSoundsEnabled } from "@/lib/sound";
import {
  readAudioPreferences,
  writeAudioPreferences,
} from "@/lib/audio-preferences";
import { setMusicEnabled, refreshMusicVolume } from "@/lib/music";
import { setHapticsEnabled } from "@/lib/haptics";
import { setLocale, supportedLocales, type SupportedLocale } from "@/lib/i18n";
import {
  RogueButton,
  RogueModal,
  RogueTag,
  RogueTooltip,
} from "@/components/ui/rogue";
import { cn } from "@/lib/utils/cn";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { relicDefinitions } from "@/game/data/relics";
import { isRunConditionCardLootUnlockResourceKey } from "@/game/engine/run-conditions";
import { DeckViewerModal } from "./DeckViewerModal";
import { HeroTraitBadge } from "./HeroTrait";
import { BagIcon, InventoryModal } from "./InventoryModal";
import { RulesModal } from "./RulesModal";
import { SaveAndQuitButton } from "./SaveAndQuitButton";
import { useOpenAtTop } from "./use-open-at-top";
import {
  localizeRelicDescription,
  localizeRelicName,
} from "@/lib/i18n/entity-text";
import { formatResourceAmount } from "@/lib/i18n/resource-text";
import {
  readCombatSpeed,
  writeCombatSpeed,
  type CombatSpeed,
} from "@/lib/combat-speed";
import {
  useForecastVisible,
  writeForecastVisible,
} from "@/lib/forecast-preference";

const RESOURCE_TAG =
  "rounded bg-slate-700/60 px-1.5 py-0.5 text-xs text-amber-400/80";
/** A normal expedition: the Library and three civilisations. */
const MAX_LISTED_RESOURCES = 4;
const RELIC_RARITY_STYLES: Record<string, string> = {
  COMMON: "border-slate-500/70 bg-slate-700/70 text-slate-100",
  UNCOMMON: "border-cyan-500/60 bg-cyan-950/80 text-cyan-100",
  RARE: "border-violet-400/60 bg-violet-950/80 text-violet-100",
  BOSS: "border-amber-400/65 bg-amber-950/80 text-amber-100",
};

function formatRunDuration(totalMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(totalMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

function getRelicMonogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0]![0] ?? ""}${words[1]![0] ?? ""}`.toLocaleUpperCase();
  }
  return name.slice(0, 2).toLocaleUpperCase();
}

interface GameLayoutProps {
  children: ReactNode;
  elapsedMs: number;
  /** Names the screen on display: each new one opens at the top. */
  screenKey: string;
  /** Undefined once the run is over: nothing is left to save. */
  onSaveAndQuit?: () => Promise<boolean>;
  onAbandonRun?: () => void | Promise<void>;
}

export function GameLayout({
  children,
  elapsedMs,
  screenKey,
  onSaveAndQuit,
  onAbandonRun,
}: GameLayoutProps) {
  const { t, i18n } = useTranslation();
  const { state, cardDefs } = useGame();
  const [muted, setMuted] = useState(false);
  const [audioLevels, setAudioLevels] = useState({ music: 1, effects: 1 });
  const [largeText, setLargeText] = useState(false);
  const [vibrationOn, setVibrationOn] = useState(true);
  const [supportsVibration, setSupportsVibration] = useState(false);
  const [showRelics, setShowRelics] = useState(false);
  const [showDeckViewer, setShowDeckViewer] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [combatSpeed, setCombatSpeed] = useState<CombatSpeed>(1);
  const forecastVisible = useForecastVisible();
  const layoutRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  useOpenAtTop(contentRef, screenKey);

  useEffect(() => {
    setSupportsVibration(
      typeof navigator !== "undefined" && "vibrate" in navigator
    );
    setCombatSpeed(readCombatSpeed());
    setAudioLevels(readAudioPreferences());
    try {
      setLargeText(localStorage.getItem("panlibrarium.largeText") === "true");
    } catch {
      /* Storage unavailable. */
    }
  }, []);

  const selectCombatSpeed = (speed: CombatSpeed) => {
    setCombatSpeed(speed);
    writeCombatSpeed(speed);
  };

  useEffect(() => {
    const root = layoutRef.current;
    if (!root || typeof root.getAnimations !== "function") return;

    let frame = 0;
    const applyPlaybackRate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        for (const animation of root.getAnimations({ subtree: true })) {
          animation.playbackRate = combatSpeed;
        }
      });
    };
    applyPlaybackRate();
    const observer = new MutationObserver(applyPlaybackRate);
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class", "style"],
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [combatSpeed]);

  const ownedRelics = state.relicIds
    .map((id) => relicDefinitions.find((r) => r.id === id))
    .filter((r): r is (typeof relicDefinitions)[number] => Boolean(r));
  const hpSource = state.combat?.player ?? {
    currentHp: state.playerCurrentHp,
    maxHp: state.playerMaxHp,
  };
  // A last blow can go below zero: never shown.
  const currentHp = Math.max(0, hpSource.currentHp);
  const hpRatio = hpSource.maxHp > 0 ? currentHp / hpSource.maxHp : 0;
  const totalRooms = Math.max(1, state.map.length);
  const displayedRoom = Math.max(
    1,
    Math.min(state.currentRoom + 1, totalRooms)
  );
  const visibleEarnedResources = Object.entries(
    state.earnedResources ?? {}
  ).filter(
    ([resourceKey, amount]) =>
      amount > 0 && !isRunConditionCardLootUnlockResourceKey(resourceKey)
  );
  const resourceLabels = visibleEarnedResources.map(([resource, amount]) =>
    formatResourceAmount(t, resource, amount)
  );
  const listsResources = resourceLabels.length <= MAX_LISTED_RESOURCES;

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundsEnabled(!next);
    setMusicEnabled(!next);
  };

  const toggleVibration = () => {
    const next = !vibrationOn;
    setVibrationOn(next);
    setHapticsEnabled(next);
  };

  const triggerMobileCombatAction = (
    action:
      | "open-ink"
      | "open-inventory"
      | "open-draw"
      | "open-discard"
      | "open-exhaust"
  ) => {
    window.dispatchEvent(
      new CustomEvent("game:mobile-combat-action", {
        detail: { action },
      })
    );
  };

  return (
    <div
      data-large-text={largeText}
      ref={layoutRef}
      className="game-shell combat-speed-root flex h-dvh min-h-0 flex-col overflow-hidden bg-slate-950 text-white [padding-bottom:env(safe-area-inset-bottom)] [padding-left:env(safe-area-inset-left)] [padding-right:env(safe-area-inset-right)]"
    >
      <div className="game-topbar flex shrink-0 items-center justify-between border-b border-slate-700/60 bg-slate-900/90 px-2 py-1.5 backdrop-blur-sm sm:px-5 sm:py-2.5 [@media(max-height:540px)]:gap-2 [@media(max-height:540px)]:px-2 [@media(max-height:540px)]:py-1">
        <div className="flex items-center gap-2">
          <RogueTag
            bordered={false}
            className="rounded bg-slate-700 px-2.5 py-1 text-xs font-semibold uppercase tracking-widest text-slate-300"
          >
            {t("layout.floor", { floor: state.floor })}
          </RogueTag>
          <span className="topbar-room-label text-xs text-slate-500 sm:text-sm">
            |
          </span>
          <span className="text-xs text-slate-400 sm:text-sm">
            <span className="topbar-room-label">{t("layout.room")} </span>
            <span className="font-semibold text-slate-200">
              {displayedRoom}
            </span>
            <span className="text-slate-600">/{totalRooms}</span>
          </span>
          <span className="hidden text-xs text-slate-500 lg:inline lg:text-sm">
            |
          </span>
          <span className="hidden text-xs font-semibold text-cyan-300 lg:inline lg:text-sm">
            {t("layout.time", { value: formatRunDuration(elapsedMs) })}
          </span>
        </div>

        <div className="hidden flex-col items-center xl:flex [@media(max-height:540px)]:hidden">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">
            Panlibrarium
          </span>
          {state.selectedDifficultyLevel !== null && (
            <span className="text-[10px] italic tracking-wide text-amber-800/70">
              {t(
                `runDifficulty.levels.${state.selectedDifficultyLevel}.chapter`
              )}
            </span>
          )}
        </div>

        <div className="flex min-w-0 items-center gap-2 xl:gap-3 [@media(max-height:540px)]:gap-1.5">
          {/* In combat a phone shows the HP next to the hero. Elsewhere, the
              route and every purchase depend on them. */}
          <div
            className={cn(
              "items-center gap-1.5",
              state.combat
                ? "hidden sm:flex [@media(max-height:540px)]:hidden"
                : "flex"
            )}
          >
            <span className="text-xs text-red-400 sm:text-sm">
              {t("layout.hp")}
            </span>
            <span
              className={`text-xs font-bold sm:text-sm ${
                hpRatio <= 0.3
                  ? "text-red-400"
                  : hpRatio <= 0.6
                    ? "text-orange-300"
                    : "text-green-400"
              }`}
            >
              {currentHp}
              <span className="text-slate-500">/{hpSource.maxHp}</span>
            </span>
          </div>

          <div
            className={cn(
              "flex items-center gap-1.5",
              state.combat && "[@media(max-height:540px)]:hidden"
            )}
          >
            <span className="text-xs text-amber-400 sm:text-sm">
              {t("layout.gold")}
            </span>
            <span className="text-xs font-bold text-amber-300 sm:text-sm">
              {state.gold}
            </span>
          </div>

          {resourceLabels.length > 0 && (
            <div className="hidden shrink-0 items-center gap-1 md:flex [@media(max-height:540px)]:hidden">
              {resourceLabels.length > 1 && (
                <span className={listsResources ? "2xl:hidden" : undefined}>
                  <RogueTooltip
                    placement="bottom"
                    title={resourceLabels.join(" · ")}
                  >
                    <RogueTag
                      bordered={false}
                      className={RESOURCE_TAG}
                      aria-label={resourceLabels.join(", ")}
                    >
                      {t("layout.resources", {
                        count: visibleEarnedResources.reduce(
                          (total, [, amount]) => total + amount,
                          0
                        ),
                      })}
                    </RogueTag>
                  </RogueTooltip>
                </span>
              )}
              {listsResources && (
                <span
                  className={cn(
                    "items-center gap-1",
                    resourceLabels.length > 1 ? "hidden 2xl:flex" : "flex"
                  )}
                >
                  {resourceLabels.map((label) => (
                    <RogueTag
                      key={label}
                      bordered={false}
                      className={RESOURCE_TAG}
                    >
                      {label}
                    </RogueTag>
                  ))}
                </span>
              )}
            </div>
          )}

          <RogueButton
            onClick={() => setShowDeckViewer(true)}
            className="hidden !h-auto items-center gap-1.5 !rounded !border !border-slate-600/50 !bg-transparent !px-2 !py-1 transition hover:!border-slate-400 sm:!flex [@media(max-height:540px)]:!hidden"
            title={t("layout.viewDeck")}
          >
            <span className="text-xs text-slate-500">{t("layout.deck")}</span>
            <span className="text-sm font-semibold text-slate-200">
              {state.deck.length}
            </span>
          </RogueButton>
          <FullscreenButton />

          <RogueButton
            onClick={() => setShowRelics(true)}
            className="game-inventory-button !flex !h-auto !items-center !gap-1 !rounded !border !border-amber-600/60 !bg-transparent !px-2 !py-1 !text-xs !font-semibold !text-amber-200 lg:!hidden"
            aria-label={t("combat.inventory")}
            title={t("combat.inventory")}
          >
            <BagIcon />
            <span className="hidden [@media(min-width:640px)_and_(max-height:540px)]:inline">
              {t("combat.inventory")}
            </span>
          </RogueButton>
          <div className="hidden lg:block">
            <HeroTraitBadge
              characterId={state.characterId}
              combat={state.combat}
              onOpen={() => setShowRelics(true)}
            />
          </div>
          {ownedRelics.length > 0 && (
            <div
              className="hidden items-center gap-1 lg:flex"
              aria-label={t("layout.relics")}
            >
              {ownedRelics.slice(0, 5).map((relic) => {
                const name = localizeRelicName(relic.id, relic.name);
                const description = localizeRelicDescription(
                  relic.id,
                  relic.description
                );
                return (
                  <RogueTooltip
                    key={relic.id}
                    placement="bottom"
                    mouseEnterDelay={0.15}
                    title={
                      <div className="max-w-72 space-y-1 p-1">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-bold text-white">{name}</span>
                          <span className="text-[10px] uppercase tracking-wider text-purple-200/70">
                            {t(`gameCard.rarity.${relic.rarity}`, {
                              defaultValue: relic.rarity,
                            })}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-200">
                          {description}
                        </p>
                      </div>
                    }
                  >
                    <RogueButton
                      onClick={() => setShowRelics(true)}
                      aria-label={`${name}: ${description}`}
                      className={cn(
                        "!flex !h-8 !w-8 !min-w-0 !items-center !justify-center !rounded-full !border !p-0 !text-xs !font-black !shadow-sm transition hover:!-translate-y-0.5 hover:!brightness-125 focus-visible:!ring-2 focus-visible:!ring-purple-300",
                        RELIC_RARITY_STYLES[relic.rarity] ??
                          RELIC_RARITY_STYLES.COMMON
                      )}
                    >
                      {getRelicMonogram(name)}
                    </RogueButton>
                  </RogueTooltip>
                );
              })}
              {ownedRelics.length > 5 && (
                <RogueTooltip placement="bottom" title={t("layout.showRelics")}>
                  <RogueButton
                    onClick={() => setShowRelics(true)}
                    className="!flex !h-8 !min-w-8 !items-center !justify-center !rounded-full !border !border-purple-500/50 !bg-purple-950/80 !px-1.5 !text-[10px] !font-bold !text-purple-100 hover:!border-purple-300"
                  >
                    +{ownedRelics.length - 5}
                  </RogueButton>
                </RogueTooltip>
              )}
            </div>
          )}
          <RogueButton
            onClick={() => setShowMenu(true)}
            className="!h-auto shrink-0 !rounded !border !border-slate-600 !bg-transparent !px-2 !py-1 !text-xs !font-semibold !text-slate-300 transition hover:!border-slate-400 hover:!text-white"
            title={t("layout.menu")}
          >
            {t("layout.menu")}
          </RogueButton>
        </div>
      </div>

      <div
        ref={contentRef}
        data-game-scroll
        className="min-h-0 min-w-0 flex-1 overflow-y-auto"
      >
        {children}
      </div>

      {showDeckViewer && (
        <DeckViewerModal
          deck={state.deck}
          cardDefs={cardDefs}
          onClose={() => setShowDeckViewer(false)}
        />
      )}

      {showRules && <RulesModal onClose={() => setShowRules(false)} />}

      {showMenu && (
        <RogueModal
          open
          onCancel={() => setShowMenu(false)}
          footer={null}
          centered
          destroyOnClose
          width={420}
          className="[&_.ant-modal-body]:!p-4 [&_.ant-modal-close]:!text-slate-300 [&_.ant-modal-content]:!rounded-xl [&_.ant-modal-content]:!border [&_.ant-modal-content]:!border-slate-700 [&_.ant-modal-content]:!bg-slate-900"
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-100">
              {t("layout.menu")}
            </h3>
            <RogueButton
              onClick={() => setShowMenu(false)}
              className="!h-auto !rounded !border !border-slate-600 !bg-transparent !px-2 !py-1 !text-xs !text-slate-300 hover:!border-slate-400"
            >
              {t("common.close")}
            </RogueButton>
          </div>

          <div className="space-y-2">
            {onSaveAndQuit && (
              <div className="space-y-1.5 pb-2">
                <SaveAndQuitButton
                  className="!w-full"
                  onSaveAndQuit={async () => {
                    const isLeaving = await onSaveAndQuit();
                    // The page says why saving failed: uncover it.
                    if (!isLeaving) setShowMenu(false);
                    return isLeaving;
                  }}
                />
                <p className="text-center text-xs text-slate-300">
                  {t("layout.saveAndQuitHint")}
                </p>
              </div>
            )}
            <div className="space-y-3 rounded border border-slate-700 p-3">
              {(["music", "effects"] as const).map((channel) => (
                <div key={channel} className="block text-sm text-slate-100">
                  {t(`layout.audio.${channel}`)} :{" "}
                  {Math.round(audioLevels[channel] * 100)} %
                  <Slider
                    ariaLabelForHandle={t(`layout.audio.${channel}`)}
                    min={0}
                    max={1}
                    step={0.05}
                    value={audioLevels[channel]}
                    onChange={(value) => {
                      const next = {
                        ...audioLevels,
                        [channel]: value,
                      };
                      setAudioLevels(next);
                      writeAudioPreferences(next);
                      refreshMusicVolume();
                    }}
                  />
                </div>
              ))}
              <Checkbox
                className="!text-slate-100"
                checked={largeText}
                onChange={(event) => {
                  setLargeText(event.target.checked);
                  try {
                    localStorage.setItem(
                      "panlibrarium.largeText",
                      String(event.target.checked)
                    );
                  } catch {
                    /* Storage unavailable. */
                  }
                }}
              >
                {t("layout.largeText")}
              </Checkbox>
              <Checkbox
                className="!ms-0 !text-slate-100"
                checked={forecastVisible}
                onChange={(event) => writeForecastVisible(event.target.checked)}
              >
                {t("layout.showForecast")}
              </Checkbox>
            </div>
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {t("layout.combatSpeed")}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {([1, 1.5, 2] as const).map((speed) => (
                  <RogueButton
                    key={speed}
                    type={combatSpeed === speed ? "primary" : "default"}
                    aria-pressed={combatSpeed === speed}
                    onClick={() => selectCombatSpeed(speed)}
                    className={`!h-auto !rounded !border !px-3 !py-2 !text-sm !font-semibold ${
                      combatSpeed === speed
                        ? ""
                        : "!border-slate-600 !bg-transparent !text-slate-200 hover:!border-slate-400"
                    }`}
                  >
                    ×{speed}
                  </RogueButton>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {t("common.language")}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {supportedLocales.map((locale) => {
                  const isActive = i18n.resolvedLanguage === locale;
                  return (
                    <RogueButton
                      key={locale}
                      type={isActive ? "primary" : "default"}
                      aria-pressed={isActive}
                      onClick={() => setLocale(locale as SupportedLocale)}
                      className={`!h-auto !rounded !border !px-3 !py-2 !text-sm !font-semibold ${
                        isActive
                          ? ""
                          : "!border-slate-600 !bg-transparent !text-slate-200 hover:!border-slate-400"
                      }`}
                    >
                      {locale.toUpperCase()}
                    </RogueButton>
                  );
                })}
              </div>
            </div>

            {state.combat && (
              <div className="space-y-2 rounded border border-cyan-900/40 bg-slate-950/50 p-2 lg:hidden">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-cyan-300/80">
                  {t("combat.section")}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <RogueButton
                    onClick={() => {
                      triggerMobileCombatAction("open-draw");
                      setShowMenu(false);
                    }}
                    className="!h-auto !rounded !border !border-slate-500/70 !bg-slate-800 !px-2 !py-1.5 !text-left"
                  >
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      {t("combat.draw")}
                    </p>
                    <p className="text-base font-black text-slate-100">
                      {state.combat.drawPile.length}
                    </p>
                  </RogueButton>

                  <RogueButton
                    onClick={() => {
                      triggerMobileCombatAction("open-discard");
                      setShowMenu(false);
                    }}
                    className="!h-auto !rounded !border !border-red-700/60 !bg-slate-800 !px-2 !py-1.5 !text-left"
                  >
                    <p className="text-[10px] font-semibold uppercase text-red-400/80">
                      {t("combat.discard")}
                    </p>
                    <p className="text-base font-black text-slate-100">
                      {state.combat.discardPile.length}
                    </p>
                  </RogueButton>

                  {state.combat.exhaustPile.length > 0 && (
                    <RogueButton
                      onClick={() => {
                        triggerMobileCombatAction("open-exhaust");
                        setShowMenu(false);
                      }}
                      className="!h-auto !rounded !border !border-purple-700/60 !bg-slate-800 !px-2 !py-1.5 !text-left"
                    >
                      <p className="text-[10px] font-semibold uppercase text-purple-400/80">
                        {t("combat.exhaust")}
                      </p>
                      <p className="text-base font-black text-slate-100">
                        {state.combat.exhaustPile.length}
                      </p>
                    </RogueButton>
                  )}
                  {(state.usableItems?.length ?? 0) > 0 && (
                    <RogueButton
                      onClick={() => {
                        triggerMobileCombatAction("open-inventory");
                        setShowMenu(false);
                      }}
                      className="!h-auto !rounded !border !border-amber-700/60 !bg-slate-800 !px-2 !py-1.5 !text-left"
                    >
                      <p className="text-[10px] font-semibold uppercase text-amber-400/80">
                        {t("combat.inventory")}
                      </p>
                      <p className="text-base font-black text-slate-100">
                        {state.usableItems?.length ?? 0}
                      </p>
                    </RogueButton>
                  )}
                </div>
              </div>
            )}

            <RogueButton
              onClick={() => {
                setShowRelics(true);
                setShowMenu(false);
              }}
              className="!h-auto !w-full !rounded !border !border-amber-600/60 !bg-transparent !px-3 !py-2 !text-sm !font-semibold !text-amber-200 hover:!border-amber-400"
            >
              {t("combat.inventory")}
            </RogueButton>

            <RogueButton
              onClick={() => {
                setShowRules(true);
                setShowMenu(false);
              }}
              className="!h-auto !w-full !rounded !border !border-slate-600 !bg-transparent !px-3 !py-2 !text-sm !font-semibold !text-slate-200 hover:!border-slate-400 hover:!text-white"
            >
              {t("home.rules")}
            </RogueButton>

            <RogueButton
              onClick={toggleMute}
              className="!h-auto !w-full !rounded !border !border-slate-600 !bg-transparent !px-3 !py-2 !text-sm !font-semibold !text-slate-200 hover:!border-slate-400 hover:!text-white"
            >
              {muted ? t("layout.unmute") : t("layout.mute")}
            </RogueButton>

            {supportsVibration && (
              <RogueButton
                onClick={toggleVibration}
                className="!h-auto !w-full !rounded !border !border-slate-600 !bg-transparent !px-3 !py-2 !text-sm !font-semibold !text-slate-200 hover:!border-slate-400 hover:!text-white"
              >
                {vibrationOn
                  ? t("layout.vibrationOn")
                  : t("layout.vibrationOff")}
              </RogueButton>
            )}

            {onAbandonRun && (
              <RogueButton
                onClick={() => {
                  const confirmed = window.confirm(t("layout.abandonConfirm"));
                  if (!confirmed) return;
                  setShowMenu(false);
                  void onAbandonRun();
                }}
                className="!h-auto !w-full !rounded !border !border-red-700 !bg-transparent !px-3 !py-2 !text-sm !font-semibold !text-red-300 hover:!border-red-500 hover:!text-red-200"
              >
                {t("layout.abandonRun")}
              </RogueButton>
            )}

            <LogoutButton
              label={t("home.logout")}
              className="w-full rounded border border-slate-600 px-3 py-2 text-sm font-semibold text-slate-200 hover:border-slate-400 hover:text-white"
            />
          </div>
        </RogueModal>
      )}

      {showRelics && (
        <InventoryModal
          items={state.usableItems ?? []}
          itemCapacity={state.usableItemCapacity}
          relics={ownedRelics}
          characterId={state.characterId}
          combat={state.combat}
          deckSize={state.deck.length}
          onUseItems={
            state.combat
              ? () => {
                  setShowRelics(false);
                  triggerMobileCombatAction("open-inventory");
                }
              : undefined
          }
          onOpenDeck={() => {
            setShowRelics(false);
            setShowDeckViewer(true);
          }}
          onClose={() => setShowRelics(false)}
        />
      )}
    </div>
  );
}
