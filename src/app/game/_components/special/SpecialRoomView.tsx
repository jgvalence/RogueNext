"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type {
  CardDefinition,
  CardInstance,
  CardUpgradeBranch,
} from "@/game/schemas/cards";
import { createRNG, type RNG } from "@/game/engine/rng";
import type { RunState } from "@/game/schemas/run-state";
import {
  createGuaranteedRelicEvent,
  getHealRoomBloodPurgeHpCost,
  getHpAfterHealRoom,
  pickSpecialRoomTypeWithDifficulty,
  pickEvent,
  pickGuaranteedEventRelicId,
  isEventChoiceAvailable,
  type EventChoice,
  type GameEvent,
} from "@/game/engine/run";
import {
  getEventChoiceBlock,
  previewEventChoice,
  type EventChoicePreview,
} from "@/game/engine/event-choice-preview";
import { buildArchetypeEventCardChoices } from "@/game/engine/archetype-offers";
import { relicDefinitions, type RelicDefinitionData } from "@/game/data/relics";
import { weightedSampleByRarity } from "@/game/engine/loot";
import { cn } from "@/lib/utils/cn";
import { CardActionModal } from "../shared/CardActionModal";
import {
  UpgradePreviewPortal,
  type UpgradePreviewHoverInfo,
} from "../shared/UpgradePreviewPortal";
import { CardPickerModal } from "../shared/CardPickerModal";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import {
  localizeCardDescription,
  localizeCardName,
} from "@/lib/i18n/card-text";
import {
  localizeRelicDescription,
  localizeRelicName,
} from "@/lib/i18n/entity-text";
import { RogueButton, RogueEmpty, RogueModal } from "@/components/ui/rogue";
import { GameCard } from "../combat/GameCard";
import { playSound } from "@/lib/sound";
import { RoomArtwork } from "../shared/RoomArtwork";

const cinzel = { className: "font-serif" };

interface SpecialRoomViewProps {
  playerCurrentHp: number;
  playerMaxHp: number;
  gold: number;
  deck: CardInstance[];
  cardDefs: Map<string, CardDefinition>;
  rng: RNG;
  difficultyLevel: number;
  forceEventWithRelic?: boolean;
  forcedRoomType?: "HEAL" | "UPGRADE" | "EVENT";
  runState?: RunState;
  onHeal: () => void;
  onUpgrade: (cardInstanceId: string, branch: CardUpgradeBranch) => void;
  onHealRoomBloodPurge: (cardInstanceId: string) => void;
  onPurgeCard: (cardInstanceId: string) => void;
  onEventChoice: (event: GameEvent, choiceIndex: number) => void;
  onPickCardReward: (definitionId: string) => void;
  onEventContinue: () => void;
  onEventRelicPick?: (relicId: string) => void;
  onRelicExchange: (giveRelicId: string, takeRelicId: string) => void;
  onSkip: () => void;
}

export function SpecialRoomView({
  playerCurrentHp,
  playerMaxHp,
  gold,
  deck,
  cardDefs,
  rng,
  difficultyLevel,
  forceEventWithRelic = false,
  forcedRoomType,
  runState,
  onHeal,
  onUpgrade,
  onHealRoomBloodPurge,
  onPurgeCard,
  onEventChoice,
  onPickCardReward,
  onEventContinue,
  onEventRelicPick,
  onRelicExchange,
  onSkip,
}: SpecialRoomViewProps) {
  const { t } = useTranslation();
  const roomType = useMemo(() => {
    if (forceEventWithRelic) return "EVENT" as const;
    if (forcedRoomType) return forcedRoomType;
    return pickSpecialRoomTypeWithDifficulty(rng, difficultyLevel);
  }, [difficultyLevel, forceEventWithRelic, forcedRoomType, rng]);
  const forcedEvent = useMemo(
    () => (forceEventWithRelic ? createGuaranteedRelicEvent() : null),
    [forceEventWithRelic]
  );

  if (runState?.pendingEventPurge) {
    return (
      <CardPickerModal
        title={t("special.eventPurgeAction")}
        subtitle={t("shop.purgePickerSubtitle")}
        cards={deck}
        cardDefs={cardDefs}
        onPick={onPurgeCard}
      />
    );
  }

  switch (roomType) {
    case "HEAL":
      return (
        <HealRoom
          playerCurrentHp={playerCurrentHp}
          playerMaxHp={playerMaxHp}
          relicIds={runState?.relicIds ?? []}
          deck={deck}
          cardDefs={cardDefs}
          onHeal={onHeal}
          onBloodPurge={onHealRoomBloodPurge}
        />
      );
    case "UPGRADE":
      return (
        <UpgradeRoom
          deck={deck}
          cardDefs={cardDefs}
          onUpgrade={onUpgrade}
          onSkip={onSkip}
        />
      );
    case "EVENT":
      return (
        <EventRoom
          rng={rng}
          difficultyLevel={difficultyLevel}
          forcedEvent={forcedEvent}
          runState={runState}
          gold={gold}
          playerCurrentHp={playerCurrentHp}
          playerMaxHp={playerMaxHp}
          deck={deck}
          cardDefs={cardDefs}
          onEventChoice={onEventChoice}
          onPickCardReward={onPickCardReward}
          onEventRelicPick={onEventRelicPick}
          onPurgeCard={onPurgeCard}
          onEventContinue={onEventContinue}
        />
      );
    case "RELIC_BAZAAR":
      return (
        <RelicBazaarRoom
          rng={rng}
          runState={runState}
          onExchange={onRelicExchange}
          onLeave={onSkip}
        />
      );
  }
}

// ── Shared decorative elements ────────────────────────────────────────────────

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

function RoomLabel({ label }: { label: string }) {
  return (
    <p
      className={cn(
        cinzel.className,
        "max-w-[min(100%,22rem)] text-center text-[0.55rem] font-semibold uppercase leading-relaxed tracking-[0.35em] text-amber-400/50 [overflow-wrap:anywhere] sm:tracking-[0.55em]"
      )}
    >
      {label}
    </p>
  );
}

function RoomTitle({
  children,
  color = "amber",
}: {
  children: React.ReactNode;
  color?: "amber" | "green" | "blue";
}) {
  const colorClass = {
    amber: "text-amber-100",
    green: "text-amber-100",
    blue: "text-amber-100",
  }[color];
  return (
    <h2
      className={cn(
        cinzel.className,
        "max-w-[min(100%,24rem)] text-center text-2xl font-bold uppercase leading-snug tracking-[0.08em] [overflow-wrap:anywhere] sm:tracking-[0.1em]",
        colorClass
      )}
    >
      {children}
    </h2>
  );
}

type RoomSceneKind = "heal" | "upgrade" | "bazaar" | "event";

const ROOM_SCENES = {
  heal: "rest",
  upgrade: "forge",
  bazaar: "forbidden_vault",
  event: "mysterious_tome",
};
function RoomBackdrop({
  kind,
  eventId,
}: {
  kind: RoomSceneKind;
  eventId?: string;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <RoomArtwork
        scene={eventId ?? ROOM_SCENES[kind]}
        background
        className="absolute inset-x-0 top-0 block h-[70vh] opacity-40"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/30 via-slate-950/85 to-slate-950" />
    </div>
  );
}

function RoomEmblem({
  kind,
  eventId,
}: {
  kind: RoomSceneKind;
  eventId?: string;
}) {
  return (
    <RoomArtwork
      scene={eventId ?? ROOM_SCENES[kind]}
      className="room-encounter-art block h-[clamp(180px,32vh,360px)] w-full max-w-3xl overflow-hidden rounded-2xl border border-amber-300/25 shadow-[0_18px_60px_#0008]"
    />
  );
}

/** One tappable card: the price and the result are inside what is pressed. */
function RestChoice({
  tone,
  title,
  before,
  after,
  max,
  detail,
  note,
  disabled = false,
  onClick,
}: {
  tone: "heal" | "blood";
  title: string;
  before: number;
  after: number | null;
  max: number;
  detail?: string;
  note: string | null;
  disabled?: boolean;
  onClick: () => void;
}) {
  const { t } = useTranslation();
  return (
    <RogueButton
      type="text"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "!flex !h-auto !min-h-28 !flex-col !items-start !justify-start !gap-2 !whitespace-normal !rounded-2xl !border !bg-slate-950/80 !px-5 !py-4 !text-left",
        tone === "heal"
          ? "!border-emerald-300/40 hover:!border-emerald-300/75"
          : "!border-rose-300/40 hover:!border-rose-300/75",
        disabled && "!cursor-not-allowed"
      )}
    >
      <span
        className={cn(
          cinzel.className,
          "text-base font-semibold uppercase tracking-[0.08em]",
          tone === "heal" ? "text-emerald-100" : "text-rose-100"
        )}
      >
        {title}
      </span>
      {after !== null && (
        <span className="text-base font-bold tabular-nums text-amber-100">
          {t("layout.hp")} {before} → {after}
          <span className="font-normal text-amber-100/60"> / {max}</span>
        </span>
      )}
      {detail && (
        <span className="text-[13px] font-normal leading-relaxed text-amber-100/80">
          {detail}
        </span>
      )}
      {note && (
        <span className="text-sm font-semibold text-amber-200">{note}</span>
      )}
    </RogueButton>
  );
}

function HealRoom({
  playerCurrentHp,
  playerMaxHp,
  relicIds,
  deck,
  cardDefs,
  onHeal,
  onBloodPurge,
}: {
  playerCurrentHp: number;
  playerMaxHp: number;
  relicIds: string[];
  deck: CardInstance[];
  cardDefs: Map<string, CardDefinition>;
  onHeal: () => void;
  onBloodPurge: (cardInstanceId: string) => void;
}) {
  const { t } = useTranslation();
  const newHp = getHpAfterHealRoom({ playerCurrentHp, playerMaxHp, relicIds });
  const bloodPurgeHpCost = getHealRoomBloodPurgeHpCost({ playerMaxHp });
  const hpAfterBloodPurge = playerCurrentHp - bloodPurgeHpCost;
  const [showBloodPurgePicker, setShowBloodPurgePicker] = useState(false);
  const hasPurgeableCard = deck.length > 1;
  const canBloodPurge = hasPurgeableCard && playerCurrentHp > bloodPurgeHpCost;

  return (
    <div className="relative isolate flex min-h-full flex-col items-center gap-5 overflow-hidden px-4 py-10">
      <RoomBackdrop kind="heal" />
      <Divider />
      <RoomLabel label={t("special.healTitle")} />

      <RoomEmblem kind="heal" />

      <RoomTitle>{t("special.healTitle")}</RoomTitle>

      <div className="h-px w-10 bg-gradient-to-r from-amber-500/60 to-transparent" />

      <p className="max-w-md text-center text-sm italic leading-relaxed text-amber-200/60">
        {t("special.healDesc")}
      </p>
      <p className="max-w-md text-center text-sm leading-relaxed text-amber-100/75">
        {t("special.healChoiceHint")}
      </p>

      <div className="grid w-full max-w-2xl gap-3 sm:grid-cols-2">
        <RestChoice
          tone="heal"
          title={t("special.healAction")}
          before={playerCurrentHp}
          after={newHp}
          max={playerMaxHp}
          note={
            newHp === playerCurrentHp ? t("shop.unavailable.fullHealth") : null
          }
          onClick={onHeal}
        />
        <RestChoice
          tone="blood"
          title={t("shop.itemName.bloodPurge")}
          before={playerCurrentHp}
          after={canBloodPurge ? hpAfterBloodPurge : null}
          max={playerMaxHp}
          detail={t("shop.itemDescription.bloodPurge", {
            amount: bloodPurgeHpCost,
          })}
          note={
            canBloodPurge
              ? null
              : t(
                  hasPurgeableCard
                    ? "shop.unavailable.hp"
                    : "shop.unavailable.deck"
                )
          }
          disabled={!canBloodPurge}
          onClick={() => setShowBloodPurgePicker(true)}
        />
      </div>

      <Divider dim />
      {showBloodPurgePicker && (
        <CardPickerModal
          title={t("special.purgePickerTitle")}
          subtitle={t("shop.itemDescription.bloodPurge", {
            amount: bloodPurgeHpCost,
          })}
          cards={deck}
          cardDefs={cardDefs}
          onPick={(cardInstanceId) => {
            setShowBloodPurgePicker(false);
            onBloodPurge(cardInstanceId);
          }}
          onCancel={() => setShowBloodPurgePicker(false)}
        />
      )}
    </div>
  );
}

// ── UpgradeRoom ───────────────────────────────────────────────────────────────

function UpgradeRoom({
  deck,
  cardDefs,
  onUpgrade,
  onSkip,
}: {
  deck: CardInstance[];
  cardDefs: Map<string, CardDefinition>;
  onUpgrade: (cardInstanceId: string, branch: CardUpgradeBranch) => void;
  onSkip: () => void;
}) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string | null>(null);
  const [hoverInfo, setHoverInfo] = useState<UpgradePreviewHoverInfo | null>(
    null
  );
  const [pinnedInfo, setPinnedInfo] = useState<UpgradePreviewHoverInfo | null>(
    null
  );
  const [pendingUpgrade, setPendingUpgrade] = useState<{
    instanceId: string;
    def: CardDefinition;
  } | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const cardElsRef = useRef<Map<string, HTMLElement>>(new Map());

  useEffect(() => {
    setIsTouchDevice(window.matchMedia("(hover: none)").matches);
  }, []);

  const handleCardMouseEnter = useCallback(
    (e: React.MouseEvent<HTMLElement>, def: CardDefinition) => {
      setHoverInfo({ definition: def, anchorEl: e.currentTarget });
    },
    []
  );
  const handleCardMouseLeave = useCallback(() => {
    setHoverInfo(null);
  }, []);

  const handleCardClick = useCallback(
    (instanceId: string, def: CardDefinition) => {
      if (isTouchDevice) {
        setPendingUpgrade({ instanceId, def });
      } else {
        setSelected(instanceId);
        const el = cardElsRef.current.get(instanceId);
        if (el) setPinnedInfo({ definition: def, anchorEl: el });
      }
    },
    [isTouchDevice]
  );

  const upgradable = deck.filter((c) => {
    if (c.upgraded) return false;
    const def = cardDefs.get(c.definitionId);
    return def ? def.type !== "CURSE" && def.type !== "STATUS" : false;
  });

  return (
    <div className="relative isolate flex min-h-full flex-col items-center gap-5 overflow-hidden px-4 py-10">
      <RoomBackdrop kind="upgrade" />
      <Divider />
      <RoomLabel label={t("special.upgradeTitle")} />

      <RoomEmblem kind="upgrade" />

      <RoomTitle>{t("special.upgradeTitle")}</RoomTitle>

      <div className="h-px w-10 bg-gradient-to-r from-amber-500/60 to-transparent" />

      <p className="max-w-md text-center text-sm italic text-amber-200/50">
        {isTouchDevice
          ? t("special.upgradeHintTouch")
          : t("special.upgradeHint")}
      </p>

      <div className="flex max-w-4xl flex-wrap justify-center gap-3">
        {upgradable.map((card) => {
          const def = cardDefs.get(card.definitionId);
          if (!def) return null;
          const isSelected = selected === card.instanceId;
          return (
            <div
              key={card.instanceId}
              ref={(el) => {
                if (el) cardElsRef.current.set(card.instanceId, el);
                else cardElsRef.current.delete(card.instanceId);
              }}
              onMouseEnter={(e) => handleCardMouseEnter(e, def)}
              onMouseLeave={handleCardMouseLeave}
            >
              <GameCard
                definition={def}
                upgraded={card.upgraded}
                upgradeBranch={card.upgradeBranch ?? "A"}
                canPlay={true}
                isSelected={isSelected}
                size="sm"
                scrollable={true}
                onClick={() => handleCardClick(card.instanceId, def)}
              />
            </div>
          );
        })}
      </div>

      {!isTouchDevice && (
        <div className="mt-2 flex gap-4">
          <RogueButton
            disabled={!selected}
            onClick={() => {
              if (!selected) return;
              const card = deck.find((entry) => entry.instanceId === selected);
              const def = card ? cardDefs.get(card.definitionId) : undefined;
              if (def) setPendingUpgrade({ instanceId: selected, def });
            }}
            type="text"
            className={cn(
              cinzel.className,
              "!group !flex !h-auto !items-center !gap-3 !py-[0.42rem] !text-[1.1rem] !font-semibold !uppercase !tracking-[0.16em] !outline-none !transition-all !duration-150",
              selected
                ? "!cursor-pointer !text-amber-100"
                : "!cursor-not-allowed !text-amber-100/20"
            )}
          >
            {selected && (
              <span className="inline-block h-[1.5px] w-8 shrink-0 rounded-full bg-gradient-to-r from-amber-400 to-amber-300/0 opacity-90" />
            )}
            {t("special.upgradeAction")}
          </RogueButton>

          <RogueButton
            onClick={onSkip}
            type="text"
            className={cn(
              cinzel.className,
              "!group !flex !h-auto !items-center !gap-2 !py-[0.42rem] !text-[1rem] !font-normal !uppercase !tracking-[0.14em]",
              "!cursor-pointer !text-amber-100/30 !transition-colors !duration-150 hover:!text-amber-100/70"
            )}
          >
            {t("reward.skip")}
          </RogueButton>
        </div>
      )}

      {isTouchDevice && (
        <RogueButton
          onClick={onSkip}
          type="text"
          className={cn(
            cinzel.className,
            "!group !flex !h-auto !items-center !gap-2 !py-[0.42rem] !text-[1rem] !font-normal !uppercase !tracking-[0.14em]",
            "!cursor-pointer !text-amber-100/30 !transition-colors !duration-150 hover:!text-amber-100/70"
          )}
        >
          {t("reward.skip")}
        </RogueButton>
      )}

      <Divider dim />
      <UpgradePreviewPortal info={hoverInfo ?? pinnedInfo} />

      {pendingUpgrade && (
        <CardActionModal
          mode="upgrade"
          card={pendingUpgrade.def}
          actionLabel={t("special.upgradeAction")}
          onAction={(branch) => {
            onUpgrade(pendingUpgrade.instanceId, branch);
            setPendingUpgrade(null);
          }}
          onCancel={() => setPendingUpgrade(null)}
        />
      )}
    </div>
  );
}

// ── RelicBazaarRoom ───────────────────────────────────────────────────────────

const BAZAAR_OFFER_COUNT = 3;

function generateBazaarOffers(
  runState: RunState | undefined,
  rng: RNG,
  excludeIds: string[]
): RelicDefinitionData[] {
  const ownedIds = new Set([...(runState?.relicIds ?? []), ...excludeIds]);
  const pool = relicDefinitions.filter(
    (r) =>
      !ownedIds.has(r.id) &&
      r.rarity !== "BOSS" &&
      (!runState?.unlockedRelicIds || runState.unlockedRelicIds.includes(r.id))
  );
  return weightedSampleByRarity(pool, BAZAAR_OFFER_COUNT, rng, 0);
}

function RelicBazaarRoom({
  rng,
  runState,
  onExchange,
  onLeave,
}: {
  rng: RNG;
  runState?: RunState;
  onExchange: (giveRelicId: string, takeRelicId: string) => void;
  onLeave: () => void;
}) {
  const { t } = useTranslation();
  const [offeredRelics, setOfferedRelics] = useState<RelicDefinitionData[]>(
    () => generateBazaarOffers(runState, rng, [])
  );
  const [selectedOffer, setSelectedOffer] = useState<string | null>(null);
  const [selectedOwned, setSelectedOwned] = useState<string | null>(null);

  const ownedRelics = useMemo(
    () =>
      (runState?.relicIds ?? [])
        .map((id) => relicDefinitions.find((r) => r.id === id))
        .filter((r): r is RelicDefinitionData => r !== undefined),
    [runState?.relicIds]
  );

  const canExchange = selectedOffer !== null && selectedOwned !== null;

  const handleConfirm = () => {
    if (!selectedOffer || !selectedOwned) return;
    onExchange(selectedOwned, selectedOffer);
    setOfferedRelics(generateBazaarOffers(runState, rng, [selectedOffer]));
    setSelectedOffer(null);
    setSelectedOwned(null);
  };

  return (
    <div className="relative isolate flex min-h-full flex-col items-center gap-5 overflow-hidden px-4 py-10">
      <RoomBackdrop kind="bazaar" />
      <Divider />
      <RoomLabel label={t("special.bazaar.label")} />
      <RoomEmblem kind="bazaar" />
      <RoomTitle>{t("special.bazaar.title")}</RoomTitle>
      <div className="h-px w-10 bg-gradient-to-r from-amber-500/60 to-transparent" />
      <p className="max-w-md text-center text-sm italic leading-relaxed text-amber-200/60">
        {t("special.bazaar.description")}
      </p>

      {/* Offered relics */}
      <div className="w-full max-w-lg">
        <p
          className={cn(
            cinzel.className,
            "mb-2 text-center text-[0.5rem] uppercase tracking-[0.4em] text-amber-400/50"
          )}
        >
          {t("special.bazaar.offers")}
        </p>
        <div className="flex flex-col gap-2">
          {offeredRelics.map((relic) => {
            const rarityStyle = RARITY_STYLES[relic.rarity];
            const isSelected = selectedOffer === relic.id;
            return (
              <button
                key={relic.id}
                onClick={() => setSelectedOffer(isSelected ? null : relic.id)}
                disabled={offeredRelics.length === 0}
                className={cn(
                  "w-full rounded border px-4 py-3 text-left transition-all duration-150",
                  isSelected
                    ? "border-amber-400/60 bg-amber-900/40"
                    : cn(
                        rarityStyle?.border ?? "border-gray-500/20",
                        "bg-amber-950/10 hover:border-amber-500/35 hover:bg-amber-950/25"
                      ),
                  offeredRelics.length === 0 && "cursor-not-allowed opacity-40"
                )}
              >
                <p
                  className={cn(
                    cinzel.className,
                    "text-[0.45rem] uppercase tracking-[0.5em]",
                    rarityStyle?.badge ?? "text-gray-400/70"
                  )}
                >
                  {t(`gameCard.rarity.${relic.rarity}`, {
                    defaultValue: relic.rarity,
                  })}
                </p>
                <p
                  className={cn(
                    cinzel.className,
                    "font-semibold tracking-wide text-amber-100"
                  )}
                >
                  {localizeRelicName(relic.id, relic.name)}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-amber-200/50">
                  {localizeRelicDescription(relic.id, relic.description)}
                </p>
              </button>
            );
          })}
          {offeredRelics.length === 0 && (
            <p className="text-center text-xs italic text-amber-100/30">
              {t("special.bazaar.empty")}
            </p>
          )}
        </div>
      </div>

      {/* Separator */}
      <div className="flex items-center gap-3 text-amber-500/30">
        <div className="h-px w-12 bg-amber-500/20" />
        <span className={cn(cinzel.className, "text-[0.6rem] tracking-widest")}>
          {t("special.bazaar.against")}
        </span>
        <div className="h-px w-12 bg-amber-500/20" />
      </div>

      {/* Owned relics */}
      <div className="w-full max-w-lg">
        <p
          className={cn(
            cinzel.className,
            "mb-2 text-center text-[0.5rem] uppercase tracking-[0.4em] text-amber-400/50"
          )}
        >
          {t("special.bazaar.owned")}
        </p>
        <div className="flex flex-col gap-2">
          {ownedRelics.map((relic) => {
            const rarityStyle = RARITY_STYLES[relic.rarity];
            const isSelected = selectedOwned === relic.id;
            return (
              <button
                key={relic.id}
                onClick={() => setSelectedOwned(isSelected ? null : relic.id)}
                disabled={offeredRelics.length === 0}
                className={cn(
                  "w-full rounded border px-4 py-3 text-left transition-all duration-150",
                  isSelected
                    ? "border-rose-400/60 bg-rose-900/30"
                    : cn(
                        rarityStyle?.border ?? "border-gray-500/20",
                        "bg-amber-950/10 hover:border-rose-500/30 hover:bg-rose-950/15"
                      ),
                  offeredRelics.length === 0 && "cursor-not-allowed opacity-40"
                )}
              >
                <p
                  className={cn(
                    cinzel.className,
                    "text-[0.45rem] uppercase tracking-[0.5em]",
                    rarityStyle?.badge ?? "text-gray-400/70"
                  )}
                >
                  {t(`gameCard.rarity.${relic.rarity}`, {
                    defaultValue: relic.rarity,
                  })}
                </p>
                <p
                  className={cn(
                    cinzel.className,
                    "font-semibold tracking-wide text-amber-100"
                  )}
                >
                  {localizeRelicName(relic.id, relic.name)}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-amber-200/50">
                  {localizeRelicDescription(relic.id, relic.description)}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-6">
        <RogueButton
          onClick={handleConfirm}
          disabled={!canExchange}
          type="text"
          className={cn(
            cinzel.className,
            "!group !flex !h-auto !items-center !gap-3 !py-[0.42rem] !uppercase",
            "!text-[1.05rem] !font-semibold !tracking-[0.16em] !outline-none !transition-all !duration-150",
            canExchange
              ? "!text-amber-100"
              : "!cursor-not-allowed !text-amber-100/20"
          )}
        >
          {canExchange && (
            <span className="inline-block h-[1.5px] w-8 shrink-0 rounded-full bg-gradient-to-r from-amber-400 to-amber-300/0 opacity-90" />
          )}
          {t("special.bazaar.exchange")}
        </RogueButton>

        <RogueButton
          onClick={onLeave}
          type="text"
          className={cn(
            cinzel.className,
            "!group !flex !h-auto !items-center !gap-2 !py-[0.42rem] !text-[1rem] !font-normal !uppercase !tracking-[0.14em]",
            "!cursor-pointer !text-amber-100/30 !transition-colors !duration-150 hover:!text-amber-100/70"
          )}
        >
          {t("reward.skip")}
        </RogueButton>
      </div>

      <Divider dim />
    </div>
  );
}

// ── Relic rarity styling ──────────────────────────────────────────────────────

const RARITY_STYLES: Record<string, { badge: string; border: string }> = {
  COMMON: {
    badge: "text-gray-400/70",
    border: "border-gray-500/20",
  },
  UNCOMMON: {
    badge: "text-emerald-400/70",
    border: "border-emerald-500/20",
  },
  RARE: {
    badge: "text-blue-400/70",
    border: "border-blue-500/20",
  },
  BOSS: {
    badge: "text-amber-400/70",
    border: "border-amber-500/30",
  },
};

type ChoiceSignal = {
  kind: "cost" | "gain" | "action";
  text: string;
};

/** The sign is an icon: read it aloud as "cost" or "gain". */
function ChoiceSignalText({ signal }: { signal: ChoiceSignal }) {
  const { t } = useTranslation();
  return (
    <>
      <span aria-hidden="true">{CHOICE_SIGNAL_ICONS[signal.kind]} </span>
      {signal.kind !== "action" && (
        <span className="sr-only">
          {t(`special.choiceSignals.${signal.kind}Label`)}{" "}
        </span>
      )}
      {signal.text}
    </>
  );
}

/** What a choice really does to this run, never guessed from its text. */
export function buildChoiceSignals(
  choice: EventChoice,
  preview: EventChoicePreview,
  cardDefs: Map<string, CardDefinition>,
  offeredCardCount: number,
  t: TFunction
): ChoiceSignal[] {
  const signals: ChoiceSignal[] = [];
  const add = (
    kind: ChoiceSignal["kind"],
    key: string,
    values?: Record<string, number>
  ) => signals.push({ kind, text: t(`special.choiceSignals.${key}`, values) });

  if (preview.gold < 0) add("cost", "goldCost", { amount: -preview.gold });
  if (preview.hp < 0) {
    const amount = -preview.hp;
    if (preview.hpAfter === null) add("cost", "hpCostOnly", { amount });
    else add("cost", "hpCost", { amount, left: preview.hpAfter });
  }
  for (const { definitionId, count } of preview.addedCards) {
    const def = cardDefs.get(definitionId);
    const name = def ? localizeCardName(def, t) : definitionId;
    signals.push({
      kind: def && !isClogCard(def) ? "gain" : "cost",
      text: count > 1 ? `${name} ×${count}` : name,
    });
  }
  if (preview.maxHp > 0) add("gain", "maxHpGain", { amount: preview.maxHp });
  // New maximum HP come filled: do not announce the same points twice.
  const healed = preview.hp - Math.max(0, preview.maxHp);
  if (healed > 0) add("gain", "hpGain", { amount: healed });
  if (preview.gold > 0) add("gain", "goldGain", { amount: preview.gold });
  if (preview.allies > 0) add("gain", "ally");
  if (choice.requiresPurge) add("action", "removeCard");
  if (offeredCardCount > 0)
    add("gain", "chooseCard", { count: offeredCardCount });
  if (choice.requiresRelicChoice) add("gain", "chooseRelic");
  else if (preview.relics > 0) add("gain", "relic");
  // The badge already supplies the sign; avoid displaying "− -15 PV".
  return signals.map((signal) => ({
    ...signal,
    text: signal.text.replace(/^[+−-]\s*(?=\d)/, ""),
  }));
}

function isClogCard(def: CardDefinition): boolean {
  return def.type === "CURSE" || def.type === "STATUS";
}

const CHOICE_SIGNAL_STYLES: Record<ChoiceSignal["kind"], string> = {
  cost: "border-rose-400/30 bg-rose-500/10 text-rose-200",
  gain: "border-emerald-400/30 bg-emerald-500/10 text-emerald-200",
  action: "border-sky-400/30 bg-sky-500/10 text-sky-200",
};

const CHOICE_SIGNAL_ICONS: Record<ChoiceSignal["kind"], string> = {
  cost: "−",
  gain: "+",
  action: "→",
};

function EventChoiceButton({
  choice,
  signals,
  addedCards,
  index,
  isUnavailable,
  unavailableReason,
  onChoose,
}: {
  choice: EventChoice;
  signals: ChoiceSignal[];
  /** Unwanted cards joining the deck: their effect is spelled out here. */
  addedCards: CardDefinition[];
  index: number;
  isUnavailable: boolean;
  unavailableReason: string;
  onChoose: (index: number) => void;
}) {
  const { t } = useTranslation();
  const localizedDescription = t(choice.description);

  return (
    <RogueButton
      disabled={isUnavailable}
      onClick={() => onChoose(index)}
      type="text"
      className={cn(
        "!group !flex !h-auto !flex-col !items-start !gap-2 !whitespace-normal !rounded-xl !border !border-amber-500/30",
        "!bg-gradient-to-r !from-amber-950/20 !to-slate-950/55 !px-5 !py-4 !text-left",
        "!shadow-[0_12px_28px_rgba(0,0,0,0.18)] !transition-all !duration-150",
        isUnavailable
          ? "!cursor-not-allowed"
          : "hover:!-translate-y-0.5 hover:!border-amber-500/40 hover:!from-amber-950/40"
      )}
    >
      <span
        className={cn(
          cinzel.className,
          "text-sm font-semibold uppercase tracking-[0.1em] text-amber-100 [overflow-wrap:anywhere]"
        )}
      >
        {t(choice.label)}
      </span>
      {signals.length > 0 && (
        <span className="flex flex-wrap gap-1.5">
          {signals.map((signal, signalIndex) => (
            <span
              key={`${signal.kind}-${signalIndex}`}
              className={cn(
                "rounded-full border px-2 py-0.5 text-[11px] font-bold tracking-[0.02em]",
                CHOICE_SIGNAL_STYLES[signal.kind]
              )}
            >
              <ChoiceSignalText signal={signal} />
            </span>
          ))}
        </span>
      )}
      <span className="text-[13px] font-normal leading-relaxed text-amber-100/80">
        {localizedDescription}
      </span>
      {addedCards.map((card) => (
        <span
          key={card.id}
          className="text-xs font-normal leading-relaxed text-rose-100/80"
        >
          <strong>{localizeCardName(card, t)}</strong>{" "}
          {localizeCardDescription(card, t)}
        </span>
      ))}
      {isUnavailable && (
        <span className="text-sm font-semibold text-amber-200">
          {unavailableReason}
        </span>
      )}
    </RogueButton>
  );
}

// ── EventRoom ─────────────────────────────────────────────────────────────────

export function EventRoom({
  rng,
  difficultyLevel,
  forcedEvent,
  runState,
  gold,
  playerCurrentHp,
  playerMaxHp,
  deck,
  cardDefs,
  onEventChoice,
  onPickCardReward,
  onEventRelicPick,
  onPurgeCard,
  onEventContinue,
}: {
  rng: RNG;
  difficultyLevel: number;
  forcedEvent: GameEvent | null;
  runState?: RunState;
  gold: number;
  playerCurrentHp: number;
  playerMaxHp: number;
  deck: CardInstance[];
  cardDefs: Map<string, CardDefinition>;
  onEventChoice: (event: GameEvent, choiceIndex: number) => void;
  onPickCardReward: (definitionId: string) => void;
  onEventRelicPick?: (relicId: string) => void;
  onPurgeCard: (cardInstanceId: string) => void;
  onEventContinue: () => void;
}) {
  const { t } = useTranslation();
  // Pick the event once on mount — must not recompute when runState changes,
  // otherwise dispatching APPLY_EVENT causes a new event to be picked mid-flow.
  const [event] = useState(
    () => forcedEvent ?? pickEvent(rng, difficultyLevel, runState)
  );

  // Pre-compute the relic preview for sealed_reliquary
  const relicPreview = useMemo(() => {
    if (event.id !== "sealed_reliquary" || !runState) return null;
    const relicId = pickGuaranteedEventRelicId(runState);
    if (!relicId) return null;
    return relicDefinitions.find((r) => r.id === relicId) ?? null;
  }, [event.id, runState]);

  const [chosenIndex, setChosenIndex] = useState<number | null>(null);
  // Kept from before the choice: the run already carries its effects after it.
  const [outcomeSignals, setOutcomeSignals] = useState<ChoiceSignal[]>([]);
  const choiceCommitted = useRef(false);
  const [showPurgePicker, setShowPurgePicker] = useState(false);
  const [pendingArchetypeChoiceIndex, setPendingArchetypeChoiceIndex] =
    useState<number | null>(null);
  const [pendingRelicChoiceIndex, setPendingRelicChoiceIndex] = useState<
    number | null
  >(null);

  // Relics available for the "pick any relic" event choice.
  const availableRelicsForPick = useMemo(() => {
    if (!runState) return [] as RelicDefinitionData[];
    const ownedIds = new Set(runState.relicIds);
    return relicDefinitions.filter(
      (r) =>
        !ownedIds.has(r.id) &&
        r.rarity !== "BOSS" &&
        (!runState.unlockedRelicIds?.length ||
          runState.unlockedRelicIds.includes(r.id))
    );
  }, [runState]);

  const archetypeRewardChoicesByIndex = useMemo(() => {
    const choices = new Map<number, CardDefinition[]>();
    if (!runState) return choices;

    const allCards = [...cardDefs.values()];
    event.choices.forEach((choice, choiceIndex) => {
      if (choice.rewardAllCards) {
        const unlockedIds = new Set(runState.unlockedCardIds ?? []);
        const eligible = allCards.filter(
          (card) =>
            !card.isStarterCard &&
            card.isCollectible !== false &&
            (!card.characterId || card.characterId === runState.characterId) &&
            (unlockedIds.size === 0 || unlockedIds.has(card.id))
        );
        choices.set(choiceIndex, eligible);
        return;
      }
      if (!choice.rewardArchetypeTag) return;
      const choiceRng = createRNG(
        `${runState.seed}-event-archetype-${event.id}-${choiceIndex}-${runState.floor}-${runState.currentRoom}`
      );
      choices.set(
        choiceIndex,
        buildArchetypeEventCardChoices(
          allCards,
          runState,
          choice.rewardArchetypeTag,
          choiceRng,
          3,
          choice.minimumRewardChoices ?? 1
        )
      );
    });

    return choices;
  }, [cardDefs, event, runState]);

  const handleChoice = (choiceIndex: number) => {
    if (choiceCommitted.current) return;
    const choice = event.choices[choiceIndex];
    const cardChoices = archetypeRewardChoicesByIndex.get(choiceIndex);
    const isMissingArchetypeReward =
      Boolean(choice?.rewardArchetypeTag) && (cardChoices?.length ?? 0) === 0;
    const isMissingAllCardsReward =
      Boolean(choice?.rewardAllCards) && (cardChoices?.length ?? 0) === 0;
    if (!choice || isMissingArchetypeReward || isMissingAllCardsReward) {
      return;
    }
    if (!runState || !isEventChoiceAvailable(runState, choice)) {
      return;
    }
    if (choice?.requiresRelicChoice) {
      setPendingRelicChoiceIndex(choiceIndex);
      return;
    }
    if (
      (choice?.rewardArchetypeTag || choice?.rewardAllCards) &&
      (cardChoices?.length ?? 0) > 0
    ) {
      setPendingArchetypeChoiceIndex(choiceIndex);
      return;
    }

    choiceCommitted.current = true;
    onEventChoice(event, choiceIndex);
    playSound("BUTTON_CLICK", 0.45);
    showOutcome(choiceIndex);
  };

  const handleContinue = () => {
    const choice = chosenIndex !== null ? event.choices[chosenIndex] : null;
    if (choice?.requiresPurge) {
      setShowPurgePicker(true);
    } else {
      onEventContinue();
    }
  };

  const pendingArchetypeRewardCards =
    pendingArchetypeChoiceIndex !== null
      ? (archetypeRewardChoicesByIndex.get(pendingArchetypeChoiceIndex) ?? [])
      : [];
  const displayedChoices = event.choices.map((choice, index) => {
    const preview = runState ? previewEventChoice(runState, choice) : null;
    const block = runState ? getEventChoiceBlock(runState, choice) : "other";
    return {
      choice,
      index,
      signals: preview
        ? buildChoiceSignals(
            choice,
            preview,
            cardDefs,
            archetypeRewardChoicesByIndex.get(index)?.length ?? 0,
            t
          )
        : [],
      addedCards: (preview?.addedCards ?? [])
        .map(({ definitionId }) => cardDefs.get(definitionId))
        .filter((def): def is CardDefinition => !!def && isClogCard(def)),
      unavailableReason:
        block && block !== "other"
          ? t(`shop.unavailable.${block}`)
          : t("special.choiceUnavailable"),
      isUnavailable:
        block !== null ||
        (Boolean(choice.rewardArchetypeTag) &&
          (archetypeRewardChoicesByIndex.get(index)?.length ?? 0) === 0) ||
        (Boolean(choice.rewardAllCards) &&
          (archetypeRewardChoicesByIndex.get(index)?.length ?? 0) === 0) ||
        (Boolean(choice.requiresRelicChoice) &&
          availableRelicsForPick.length === 0),
    };
  });
  const showOutcome = (choiceIndex: number) => {
    setOutcomeSignals(displayedChoices[choiceIndex]?.signals ?? []);
    setChosenIndex(choiceIndex);
  };

  // ── Phase OUTCOME ─────────────────────────────────────────────────────────
  if (chosenIndex !== null) {
    const choice = event.choices[chosenIndex];
    return (
      <div
        className="relative isolate flex min-h-full flex-col items-center gap-5 overflow-hidden px-4 py-10"
        aria-live="polite"
      >
        <RoomBackdrop kind="event" eventId={event.id} />
        <Divider />
        <RoomLabel label={t("special.eventLabel")} />

        <RoomEmblem kind="event" eventId={event.id} />

        <RoomTitle>{t(event.title)}</RoomTitle>

        <div className="h-px w-10 bg-gradient-to-r from-amber-500/60 to-transparent" />

        <div className="relative w-full max-w-xl animate-screen-enter overflow-hidden rounded-2xl border border-amber-400/25 bg-slate-950/70 px-6 py-6 text-center shadow-[0_22px_60px_rgba(0,0,0,0.38),0_0_35px_rgba(245,158,11,0.06)]">
          <div className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/70 to-transparent" />
          <div
            className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/30 bg-amber-500/10 text-2xl text-amber-200"
            aria-hidden="true"
          >
            ✓
          </div>
          <p
            className={cn(
              cinzel.className,
              "text-xs font-bold uppercase tracking-[0.2em] text-amber-300/75"
            )}
          >
            {t(choice?.label ?? event.title)}
          </p>
          {choice?.outcomeText && (
            <p className="mx-auto mt-3 max-w-lg text-sm italic leading-relaxed text-amber-100/75">
              {t(choice.outcomeText)}
            </p>
          )}
          {outcomeSignals.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {outcomeSignals.map((signal, signalIndex) => (
                <span
                  key={`${signal.kind}-${signalIndex}`}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-xs font-bold tracking-[0.02em]",
                    CHOICE_SIGNAL_STYLES[signal.kind]
                  )}
                >
                  <ChoiceSignalText signal={signal} />
                </span>
              ))}
            </div>
          )}
        </div>

        {!showPurgePicker && (
          <RogueButton
            onClick={handleContinue}
            type="text"
            className={cn(
              cinzel.className,
              "!group !mt-2 !flex !h-auto !items-center !gap-3 !py-[0.42rem] !uppercase",
              "!text-[1.1rem] !font-semibold !tracking-[0.16em] !text-amber-100",
              "!outline-none !transition-all !duration-150"
            )}
          >
            <span className="inline-block h-[1.5px] w-8 shrink-0 rounded-full bg-gradient-to-r from-amber-400 to-amber-300/0 opacity-90" />
            {choice?.requiresPurge
              ? t("special.eventPurgeAction")
              : t("special.eventContinue")}
          </RogueButton>
        )}

        {showPurgePicker && (
          <CardPickerModal
            title={t("special.purgePickerTitle")}
            subtitle={t("special.purgePickerSubtitle")}
            cards={deck}
            cardDefs={cardDefs}
            onPick={(cardInstanceId) => {
              setShowPurgePicker(false);
              onPurgeCard(cardInstanceId);
            }}
          />
        )}

        <Divider dim />
      </div>
    );
  }

  // ── Phase CHOOSING ────────────────────────────────────────────────────────
  return (
    <div className="relative isolate flex min-h-full flex-col items-center gap-5 overflow-hidden px-4 py-10">
      <RoomBackdrop kind="event" eventId={event.id} />
      <Divider />

      <RoomLabel label={t("special.eventLabel")} />

      <RoomEmblem kind="event" eventId={event.id} />

      <RoomTitle>{t(event.title)}</RoomTitle>

      <div className="h-px w-10 bg-gradient-to-r from-amber-500/60 to-transparent" />

      {event.flavorText && (
        <p className="max-w-lg text-center text-sm italic leading-relaxed text-amber-200/60">
          {t(event.flavorText)}
        </p>
      )}

      {event.description && (
        <p className="max-w-md text-center text-sm text-amber-100/70">
          {t(event.description)}
        </p>
      )}

      {/* Relic preview card (sealed_reliquary only) */}
      {relicPreview && (
        <div
          className={cn(
            "w-full max-w-md rounded border bg-amber-950/20 px-5 py-4",
            RARITY_STYLES[relicPreview.rarity]?.border ?? "border-amber-500/20"
          )}
        >
          <p
            className={cn(
              cinzel.className,
              "mb-2 text-[0.5rem] uppercase tracking-[0.5em]",
              RARITY_STYLES[relicPreview.rarity]?.badge ?? "text-amber-400/50"
            )}
          >
            {t("special.relicLabel")} —{" "}
            {t(`gameCard.rarity.${relicPreview.rarity}`, {
              defaultValue: relicPreview.rarity,
            })}
          </p>
          <p
            className={cn(
              cinzel.className,
              "font-semibold tracking-wide text-amber-100"
            )}
          >
            {localizeRelicName(relicPreview.id, relicPreview.name)}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-amber-200/55">
            {localizeRelicDescription(
              relicPreview.id,
              relicPreview.description
            )}
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="text-sm font-semibold tabular-nums text-amber-100/90">
        {t("special.eventStats", {
          current: playerCurrentHp,
          max: playerMaxHp,
          gold,
        })}
      </div>

      {/* Choices */}
      <div className="flex w-full max-w-md flex-col gap-3">
        {displayedChoices.map(
          ({
            choice,
            index,
            signals,
            addedCards,
            isUnavailable,
            unavailableReason,
          }) => (
            <EventChoiceButton
              key={index}
              choice={choice}
              signals={signals}
              addedCards={addedCards}
              index={index}
              isUnavailable={isUnavailable}
              unavailableReason={unavailableReason}
              onChoose={handleChoice}
            />
          )
        )}
      </div>

      <Divider dim />

      {pendingArchetypeChoiceIndex !== null && (
        <CardPickerModal
          title={t("special.eventRewardPickerTitle")}
          subtitle={t("special.eventRewardPickerSubtitle")}
          cards={pendingArchetypeRewardCards.map((card) => ({
            instanceId: card.id,
            definitionId: card.id,
            upgraded: false,
          }))}
          cardDefs={cardDefs}
          onPick={(definitionId) => {
            if (choiceCommitted.current) return;
            choiceCommitted.current = true;
            onPickCardReward(definitionId);
            onEventChoice(event, pendingArchetypeChoiceIndex);
            showOutcome(pendingArchetypeChoiceIndex);
            setPendingArchetypeChoiceIndex(null);
          }}
          onCancel={() => setPendingArchetypeChoiceIndex(null)}
        />
      )}

      {pendingRelicChoiceIndex !== null && (
        <RelicPickerModal
          relics={availableRelicsForPick}
          onPick={(relicId) => {
            if (choiceCommitted.current) return;
            choiceCommitted.current = true;
            onEventRelicPick?.(relicId);
            onEventChoice(event, pendingRelicChoiceIndex);
            showOutcome(pendingRelicChoiceIndex);
            setPendingRelicChoiceIndex(null);
          }}
          onCancel={() => setPendingRelicChoiceIndex(null)}
        />
      )}
    </div>
  );
}

// ── RelicPickerModal ──────────────────────────────────────────────────────────

function RelicPickerModal({
  relics,
  onPick,
  onCancel,
}: {
  relics: RelicDefinitionData[];
  onPick: (relicId: string) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();

  return (
    <RogueModal
      open
      onCancel={onCancel}
      footer={null}
      centered
      destroyOnClose
      closable
      keyboard
      maskClosable
      width={680}
      title={
        <div className="pr-2">
          <h3 className="text-base font-bold text-slate-100">
            {t("special.relicPickerTitle")}
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            {t("special.relicPickerSubtitle")}
          </p>
        </div>
      }
      className="[&_.ant-modal-content]:!max-h-[85vh] [&_.ant-modal-content]:!overflow-hidden [&_.ant-modal-content]:!rounded-xl [&_.ant-modal-content]:!border [&_.ant-modal-content]:!border-amber-700/50 [&_.ant-modal-content]:!bg-slate-900 [&_.ant-modal-header]:!border-b [&_.ant-modal-header]:!border-slate-700/60 [&_.ant-modal-header]:!bg-transparent"
    >
      <div className="max-h-[65vh] overflow-y-auto p-1">
        {relics.length === 0 ? (
          <RogueEmpty
            description={t("special.relicPickerEmpty")}
            className="py-8 [&_.ant-empty-description]:!text-sm [&_.ant-empty-description]:!text-slate-500"
          />
        ) : (
          <div className="flex flex-col gap-2">
            {relics.map((relic) => {
              const rs = RARITY_STYLES[relic.rarity];
              return (
                <button
                  key={relic.id}
                  onClick={() => onPick(relic.id)}
                  className={cn(
                    "w-full rounded border px-4 py-3 text-left transition-all duration-150",
                    rs?.border ?? "border-gray-500/20",
                    "bg-amber-950/10 hover:border-amber-500/35 hover:bg-amber-950/25"
                  )}
                >
                  <p
                    className={cn(
                      cinzel.className,
                      "text-[0.45rem] uppercase tracking-[0.5em]",
                      rs?.badge ?? "text-gray-400/70"
                    )}
                  >
                    {t(`gameCard.rarity.${relic.rarity}`, {
                      defaultValue: relic.rarity,
                    })}
                  </p>
                  <p
                    className={cn(
                      cinzel.className,
                      "font-semibold tracking-wide text-amber-100"
                    )}
                  >
                    {localizeRelicName(relic.id, relic.name)}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-amber-200/50">
                    {localizeRelicDescription(relic.id, relic.description)}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
      <div className="mt-3 flex justify-end">
        <RogueButton
          onClick={onCancel}
          className="!rounded !border !border-slate-600 !bg-transparent !px-2.5 !py-1 !text-xs !font-semibold !text-slate-300 hover:!border-slate-400 hover:!text-white"
        >
          {t("cardPicker.cancel")}
        </RogueButton>
      </div>
    </RogueModal>
  );
}
