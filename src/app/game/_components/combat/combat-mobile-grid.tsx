"use client";

import {
  Fragment,
  type ComponentProps,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { CharacterPortrait, AllyPortrait } from "../shared/CharacterPortrait";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils/cn";
import { scaleCombatDelay } from "@/lib/combat-speed";
import type { CombatState } from "@/game/schemas/combat-state";
import type {
  AllyDefinition,
  BuffInstance,
  EnemyDefinition,
} from "@/game/schemas/entities";
import {
  buildDoubledDamageMarker,
  buildInkLockedMarker,
  formatBuffChipCounter,
  buildEnemyMechanicMarkers,
  buildEnemyIntentChips,
  getAttackOutcome,
  CANCELLED_INTENT_CLASS,
  type EnemyIntentChip,
} from "./combat-view-helpers";
import {
  getEnemyTurnOrder,
  resolveEnemyAbilityTarget,
} from "@/game/engine/enemies";
import { getAnnouncedAbility } from "@/game/engine/intent-rewrite";
import { shouldHideEnemyIntent } from "@/game/engine/difficulty";
import type { IncomingDamagePreview } from "@/game/engine/incoming-damage";
import {
  getTurnRank,
  MobileIncomingDamage,
  TurnRankBadge,
} from "./combat-badges";
import type { MobileInfoPanelState } from "./combat-view-types";
import { useLongPress } from "../shared/use-long-press";
import { usePointerContext } from "../../_hooks/use-media-query";
import { getEnemyImageSrc } from "@/lib/assets";
import { EnemyArtwork } from "../shared/EnemyArtwork";
import { localizeAllyName } from "@/lib/i18n/entity-text";
import { buffMeta } from "../shared/buff-meta";
import { vibrate } from "@/lib/haptics";

/** How long a defeated enemy stays on the phone rail: its death animation
 * (500 ms) plus a short beat so the killing blow can be read. */
export const MOBILE_DEFEATED_ENEMY_LINGER_MS = 900;

/**
 * The phone rail drops defeated enemies once their death has played, so the
 * survivors fit without scrolling. Enemies already down when the view opens
 * are hidden at once; an enemy that comes back to life shows again.
 */
function useMobileRailEnemies(
  enemies: CombatState["enemies"]
): CombatState["enemies"] {
  const [hiddenIds, setHiddenIds] = useState<ReadonlySet<string>>(
    () =>
      new Set(
        enemies
          .filter((enemy) => enemy.currentHp <= 0)
          .map((enemy) => enemy.instanceId)
      )
  );
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const revived = enemies.filter(
      (enemy) => enemy.currentHp > 0 && hiddenIds.has(enemy.instanceId)
    );
    if (revived.length > 0) {
      setHiddenIds((current) => {
        const next = new Set(current);
        for (const enemy of revived) next.delete(enemy.instanceId);
        return next;
      });
    }
    for (const enemy of enemies) {
      const id = enemy.instanceId;
      if (enemy.currentHp > 0) {
        const pending = timers.current.get(id);
        if (pending) {
          clearTimeout(pending);
          timers.current.delete(id);
        }
        continue;
      }
      if (hiddenIds.has(id) || timers.current.has(id)) continue;
      timers.current.set(
        id,
        setTimeout(() => {
          timers.current.delete(id);
          setHiddenIds((current) => new Set(current).add(id));
        }, scaleCombatDelay(MOBILE_DEFEATED_ENEMY_LINGER_MS))
      );
    }
  }, [enemies, hiddenIds]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of pending.values()) clearTimeout(timer);
      pending.clear();
    };
  }, []);

  return enemies.filter(
    (enemy) => enemy.currentHp > 0 || !hiddenIds.has(enemy.instanceId)
  );
}

/**
 * Living enemies the player cannot fully see without scrolling the rail, or
 * null when the browser cannot tell. It counts enemies, never what they plan.
 */
function useOffscreenEnemyCount(
  railRef: RefObject<HTMLDivElement | null>,
  enemies: CombatState["enemies"]
): number | null {
  const [visibility, setVisibility] = useState<ReadonlyMap<
    string,
    boolean
  > | null>(null);
  const idsKey = enemies.map((enemy) => enemy.instanceId).join("|");

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      (entries) =>
        setVisibility((current) => {
          const next = new Map(current);
          for (const entry of entries) {
            const id = entry.target.getAttribute("data-enemy-id");
            if (id) next.set(id, entry.intersectionRatio >= 0.85);
          }
          return next;
        }),
      { root: rail, threshold: [0, 0.85] }
    );
    for (const card of rail.querySelectorAll("[data-enemy-id]"))
      observer.observe(card);
    return () => observer.disconnect();
  }, [railRef, idsKey]);

  if (!visibility) return null;
  return enemies.filter(
    (enemy) => enemy.currentHp > 0 && visibility.get(enemy.instanceId) === false
  ).length;
}

interface CombatMobileGridProps {
  characterId?: string;
  combat: CombatState;
  allyDefs: Map<string, AllyDefinition>;
  enemyDefs: Map<string, EnemyDefinition>;
  selectingEnemyTarget: boolean;
  selectingAllyTarget: boolean;
  selfCanRetargetToAlly: boolean;
  actingEnemyId: string | null;
  attackingEnemyId: string | null;
  isSelectingCheatKillTarget: boolean;
  newlySummonedIds: Set<string>;
  enemyArtFailures: Set<string>;
  attackBonus: number;
  playerHit: boolean;
  avatarFailed: boolean;
  onAvatarError: () => void;
  onMobileAllyPress: (allyInstanceId: string) => void;
  onMobileEnemyPress: (enemyInstanceId: string) => void;
  onOpenPlayerInfo: () => void;
  onInspect: (panel: MobileInfoPanelState) => void;
  tapCardAgain?: boolean;
  hitsAllEnemies?: boolean;
  canTargetPlayer?: boolean;
  getEnemyDisplayName: (enemy: CombatState["enemies"][number]) => string;
  markEnemyArtFailure: (enemyDefinitionId: string) => void;
  isDefendTutorialStep: boolean;
  aoeFlashMap: Map<string, { delay: number; color: string }>;
  incomingDamage: IncomingDamagePreview;
  incomingDamageByEnemyId: Map<string, number>;
}

function getMonogram(label: string, fallback: string): string {
  const parts = label
    .trim()
    .split(/\s+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const letters = parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
  return letters || fallback;
}

function MiniHpBar({
  current,
  max,
  className,
}: {
  current: number;
  max: number;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (current / max) * 100));
  return (
    <div className={cn("overflow-hidden rounded-full bg-white/15", className)}>
      <div
        className="h-full rounded-full bg-emerald-400/80 transition-all duration-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

const DEBUFF_BUFF_TYPES = new Set([
  "POISON",
  "BLEED",
  "VULNERABLE",
  "WEAK",
  "STUN",
]);

const VISIBLE_BUFF_TYPES = new Set([
  "BLEED",
  "POISON",
  "VULNERABLE",
  "WEAK",
  "STUN",
  "STRENGTH",
  "THORNS",
  "WARD",
]);

interface MobileEnemyPortraitProps {
  enemy: CombatState["enemies"][number];
  markerContext: CombatState;
  def: EnemyDefinition;
  name: string;
  roleLabel: string | null;
  intents: EnemyIntentChip[];
  turnRank: ReturnType<typeof getTurnRank>;
  isDead: boolean;
  isTargetable: boolean;
  isCheatSelectable: boolean;
  isActing: boolean;
  attackingEnemyId: string | null;
  newlySummonedIds: Set<string>;
  enemyArtSrc: string;
  enemyArtFailed: boolean;
  cardRounding: string;
  aoeFlashMap: Map<string, { delay: number; color: string }>;
  incomingDamage: number;
  isDefendTutorialStep: boolean;
  markEnemyArtFailure: (id: string) => void;
  onClick: () => void;
  onInspect: () => void;
}

function MobileEnemyPortrait({
  enemy,
  markerContext,
  def,
  name,
  roleLabel,
  intents,
  turnRank,
  isDead,
  isTargetable,
  isCheatSelectable,
  isActing,
  attackingEnemyId,
  newlySummonedIds,
  enemyArtSrc,
  enemyArtFailed,
  cardRounding,
  aoeFlashMap,
  incomingDamage,
  isDefendTutorialStep,
  markEnemyArtFailure,
  onClick,
  onInspect,
}: MobileEnemyPortraitProps) {
  const { t } = useTranslation();
  const longPress = useLongPress(onInspect);
  const prevHp = useRef(enemy.currentHp);
  const wasDead = useRef(enemy.currentHp <= 0);
  const [isDying, setIsDying] = useState(false);
  const prevBuffCount = useRef((enemy.buffs ?? []).length);
  const [buffFlash, setBuffFlash] = useState<"buff" | "debuff" | null>(null);
  const phase2Key = def.isBoss ? `${def.id}_phase2` : "";
  const phase2Flag = phase2Key
    ? ((enemy.mechanicFlags ?? {})[phase2Key] ?? 0)
    : 0;
  const prevPhase2 = useRef(phase2Flag > 0);
  const [bossPhaseFlash, setBossPhaseFlash] = useState(false);

  useEffect(() => {
    const diff = prevHp.current - enemy.currentHp;
    prevHp.current = enemy.currentHp;
    if (diff > 0) {
      if (enemy.currentHp <= 0) {
        vibrate(25);
      } else {
        vibrate(8);
      }
    }
  }, [enemy.currentHp]);

  useEffect(() => {
    const nowDead = enemy.currentHp <= 0;
    if (!wasDead.current && nowDead) {
      setIsDying(true);
      wasDead.current = true;
      const timer = setTimeout(() => setIsDying(false), scaleCombatDelay(500));
      return () => clearTimeout(timer);
    }
    wasDead.current = nowDead;
    return undefined;
  }, [enemy.currentHp]);

  useEffect(() => {
    if (enemy.currentHp <= 0) return;
    const curr = (enemy.buffs ?? []).length;
    const prev = prevBuffCount.current;
    prevBuffCount.current = curr;
    if (curr <= prev) return;
    const lastBuff = (enemy.buffs ?? [])[curr - 1];
    if (!lastBuff) return;
    const flashType = DEBUFF_BUFF_TYPES.has(lastBuff.type) ? "debuff" : "buff";
    setBuffFlash(flashType);
    const timer = setTimeout(() => setBuffFlash(null), scaleCombatDelay(600));
    return () => clearTimeout(timer);
  }, [enemy.buffs, enemy.currentHp]);

  useEffect(() => {
    if (!phase2Key) return undefined;
    const isPhase2 = phase2Flag > 0;
    if (!prevPhase2.current && isPhase2) {
      setBossPhaseFlash(true);
      prevPhase2.current = true;
      const timer = setTimeout(
        () => setBossPhaseFlash(false),
        scaleCombatDelay(1100)
      );
      return () => clearTimeout(timer);
    }
    prevPhase2.current = isPhase2;
    return undefined;
  }, [phase2Flag, phase2Key]);

  const visibleBuffs = (enemy.buffs ?? []).filter((b: BuffInstance) =>
    VISIBLE_BUFF_TYPES.has(b.type)
  );
  // Boss mechanics (crown, cauldron…) come first and are all shown: they change
  // how to fight. Tapping the card opens their full explanation.
  const mechanicMarkers = isDead
    ? []
    : buildEnemyMechanicMarkers(enemy, markerContext);

  return (
    <button
      key={`mobile-enemy-${enemy.instanceId}`}
      data-enemy-id={enemy.instanceId}
      data-fx-target={enemy.instanceId}
      data-boss={def.isBoss || undefined}
      data-targetable={isTargetable || isCheatSelectable || undefined}
      data-acting={
        isActing || attackingEnemyId === enemy.instanceId || undefined
      }
      disabled={isDead}
      aria-label={`${name} · ${Math.max(0, enemy.currentHp)}/${enemy.maxHp} ${t("combat.hp")} · ${isDead ? "" : intents.map(({ label }) => label).join(" · ")}`}
      type="button"
      data-keep-selection="true"
      onClick={onClick}
      {...longPress}
      className={cn(
        "mobile-enemy-portrait relative min-w-[46%] flex-1 shrink-0 snap-start border text-left transition-all duration-200",
        cardRounding,
        isDying && "animate-enemy-death",
        isDead && !isDying
          ? "border-slate-800/50 bg-slate-950/70 opacity-40 grayscale"
          : def.isBoss
            ? "border-amber-500/35 bg-[linear-gradient(180deg,rgba(120,53,15,0.18),rgba(15,23,42,0.82))]"
            : "border-rose-500/35 bg-[linear-gradient(180deg,rgba(159,18,57,0.15),rgba(15,23,42,0.82))]",
        isTargetable || isCheatSelectable
          ? "border-red-400 shadow-[0_0_32px_rgba(248,113,113,0.45)] ring-2 ring-red-400/80"
          : def.isBoss && !isDead
            ? "shadow-[0_0_24px_rgba(245,158,11,0.12)]"
            : "",
        !isDead &&
          !isActing &&
          attackingEnemyId !== enemy.instanceId &&
          !newlySummonedIds.has(enemy.instanceId) &&
          "animate-enemy-idle",
        isActing && "animate-enemy-acting",
        attackingEnemyId === enemy.instanceId && "animate-enemy-attack",
        newlySummonedIds.has(enemy.instanceId) && "animate-enemy-summon-enter"
      )}
    >
      <div className="mobile-enemy-art">
        {!enemyArtFailed ? (
          <EnemyArtwork
            enemyId={enemy.definitionId}
            src={enemyArtSrc}
            alt=""
            aria-hidden="true"
            onError={() => markEnemyArtFailure(enemy.definitionId)}
          />
        ) : (
          <span className="mobile-enemy-monogram">
            {getMonogram(name, "EN")}
          </span>
        )}
        {roleLabel && <span className="mobile-enemy-role">{roleLabel}</span>}
        {incomingDamage > 0 && !isDead && (
          <span className="mobile-enemy-preview">−{incomingDamage}</span>
        )}
        {(isTargetable || isCheatSelectable) && (
          <span className="mobile-target-mark" aria-hidden="true">
            ⌖
          </span>
        )}
      </div>
      <div className="mobile-enemy-details">
        <p className="mobile-enemy-name">
          {turnRank && <TurnRankBadge {...turnRank} />}
          {name}
        </p>
        <div className="mobile-vitals">
          <span>
            {Math.max(0, enemy.currentHp)}/{enemy.maxHp} {t("combat.hp")}
          </span>
          {enemy.block > 0 && (
            <span
              className={cn(
                "mobile-armor",
                isDefendTutorialStep && "ring-1 ring-cyan-300"
              )}
            >
              {t("combat.block")} {enemy.block}
            </span>
          )}
        </div>
        <MiniHpBar
          current={Math.max(0, enemy.currentHp)}
          max={enemy.maxHp}
          className="mobile-hp-track"
        />
        {intents.length > 0 && !isDead && (
          <span className="mobile-enemy-intent">
            {intents.map(({ label, cancelled }, index) => (
              <Fragment key={index}>
                {index > 0 && " · "}
                <span className={cn(cancelled && CANCELLED_INTENT_CLASS)}>
                  {label}
                </span>
              </Fragment>
            ))}
          </span>
        )}
        {(mechanicMarkers.length > 0 || visibleBuffs.length > 0) && (
          <div className="mobile-status-chips">
            {mechanicMarkers.map((marker) => (
              <span
                key={marker.key}
                data-boss-mechanic="true"
                className={cn("font-semibold", marker.colorClass)}
              >
                {marker.compactLabel}
              </span>
            ))}
            {visibleBuffs.slice(0, 2).map((b: BuffInstance) => {
              const meta = buffMeta[b.type];
              return meta ? (
                <span key={b.type} className={meta.color}>
                  {meta.label()} {formatBuffChipCounter(b)}
                </span>
              ) : null;
            })}
            {visibleBuffs.length > 2 && <span>+{visibleBuffs.length - 2}</span>}
          </div>
        )}
      </div>

      {/* Targeting pulse overlay */}
      {(isTargetable || isCheatSelectable) && (
        <div className="pointer-events-none absolute inset-0 animate-pulse rounded-[inherit] bg-red-500/8" />
      )}
      {aoeFlashMap.has(enemy.instanceId) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 animate-aoe-hit rounded-[inherit]"
          style={{
            animationDelay: `${aoeFlashMap.get(enemy.instanceId)!.delay}ms`,
            backgroundColor: aoeFlashMap.get(enemy.instanceId)!.color,
          }}
        />
      )}
      {buffFlash && (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 z-10 rounded-[inherit]",
            buffFlash === "debuff"
              ? "animate-debuff-gain-flash"
              : "animate-buff-gain-flash"
          )}
        />
      )}
      {bossPhaseFlash && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 animate-boss-phase-flash rounded-[inherit] bg-amber-500/55"
        />
      )}
    </button>
  );
}

function MobileAllyButton({
  onInspect,
  ...props
}: ComponentProps<"button"> & { onInspect: () => void }) {
  const longPress = useLongPress(onInspect);
  return (
    <button
      type="button"
      data-keep-selection="true"
      {...props}
      {...longPress}
    />
  );
}

interface MobilePlayerBarProps {
  characterId: string;
  player: CombatState["player"];
  incomingDamage: IncomingDamagePreview;
  playerHit: boolean;
  isDefendTutorialStep: boolean;
  onOpenPlayerInfo: () => void;
  onInspect: () => void;
  canTargetPlayer?: boolean;
  isDamageDoubled?: boolean;
  isInkLocked?: boolean;
}

function MobilePlayerBar({
  characterId,
  player,
  incomingDamage,
  playerHit,
  isDefendTutorialStep,
  onOpenPlayerInfo,
  onInspect,
  canTargetPlayer = false,
  isDamageDoubled = false,
  isInkLocked = false,
}: MobilePlayerBarProps) {
  const { t } = useTranslation();
  const alerts = [
    ...(isDamageDoubled ? [buildDoubledDamageMarker()] : []),
    ...(isInkLocked ? [buildInkLockedMarker()] : []),
  ];
  const longPress = useLongPress(onInspect);
  const prevHp = useRef(player.currentHp);

  useEffect(() => {
    const diff = prevHp.current - player.currentHp;
    prevHp.current = player.currentHp;
    if (diff > 0) {
      vibrate([12, 40, 18]);
    }
  }, [player.currentHp]);

  return (
    <button
      type="button"
      data-keep-selection="true"
      onClick={onOpenPlayerInfo}
      {...longPress}
      data-hit={playerHit || undefined}
      data-fx-target="player"
      className={cn(
        "mobile-player-summary relative flex w-full items-center gap-2 overflow-visible rounded-xl border px-2 py-1.5 text-left transition-all duration-200",
        playerHit
          ? "border-red-400/40 bg-[linear-gradient(90deg,rgba(127,29,29,0.28),rgba(2,6,23,0.85))] shadow-[0_0_14px_rgba(248,113,113,0.18)]"
          : "border-indigo-400/30 bg-[linear-gradient(90deg,rgba(79,70,229,0.18),rgba(2,6,23,0.85))]",
        isDefendTutorialStep && "ring-1 ring-cyan-300/60",
        canTargetPlayer &&
          "border-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.28)] ring-1 ring-cyan-300/70"
      )}
    >
      <div className="mobile-hero-portrait">
        <CharacterPortrait identity={characterId} />
      </div>
      <div className="mobile-hero-details">
        <div className="mobile-hero-heading">
          <p className="mobile-hero-name">
            {t(`characters.${characterId}.name`)}
          </p>
          <MobileIncomingDamage
            incoming={incomingDamage.player}
            uncertain={incomingDamage.hasHiddenIntent}
          />
        </div>
        <div className="mobile-vitals">
          <span>
            {Math.max(0, player.currentHp)}/{player.maxHp} {t("combat.hp")}
          </span>
          <span className="mobile-armor">
            {t("combat.block")} {player.block}
          </span>
        </div>
        <MiniHpBar
          current={Math.max(0, player.currentHp)}
          max={player.maxHp}
          className="mobile-hp-track"
        />
        {(player.buffs.length > 0 || alerts.length > 0) && (
          <div className="mobile-status-chips">
            {alerts.map((marker) => (
              <span key={marker.key} data-alert>
                {marker.compactLabel}
              </span>
            ))}
            {player.buffs.slice(0, 2).map((buff) => {
              const meta = buffMeta[buff.type];
              return meta ? (
                <span key={buff.type} className={meta.color}>
                  {meta.label()} {formatBuffChipCounter(buff)}
                </span>
              ) : null;
            })}
            {player.buffs.length > 2 && <span>+{player.buffs.length - 2}</span>}
          </div>
        )}
      </div>
    </button>
  );
}

export function CombatMobileGrid({
  characterId = "scribe",
  combat,
  enemyDefs,
  selectingEnemyTarget,
  selectingAllyTarget,
  selfCanRetargetToAlly,
  actingEnemyId,
  attackingEnemyId,
  isSelectingCheatKillTarget,
  newlySummonedIds,
  enemyArtFailures,
  playerHit,
  onMobileAllyPress,
  onMobileEnemyPress,
  onOpenPlayerInfo,
  onInspect,
  tapCardAgain = false,
  hitsAllEnemies = false,
  canTargetPlayer = false,
  getEnemyDisplayName,
  markEnemyArtFailure,
  isDefendTutorialStep,
  aoeFlashMap,
  incomingDamage,
  incomingDamageByEnemyId,
}: CombatMobileGridProps) {
  const { t } = useTranslation();
  const context = usePointerContext();

  const turnOrder = getEnemyTurnOrder(combat);
  const railEnemies = useMobileRailEnemies(combat.enemies);
  const enemyCount = railEnemies.length;
  const railRef = useRef<HTMLDivElement>(null);
  const offscreenCount = useOffscreenEnemyCount(railRef, railEnemies);

  return (
    <div className="combat-mobile-grid flex h-full w-full min-w-0 flex-col gap-1 px-1 pb-1 pt-1 lg:hidden">
      <div className="mobile-enemy-rail">
        <div className="mobile-encounter-caption">
          <span>
            {selectingEnemyTarget || isSelectingCheatKillTarget
              ? t("combat.chooseTargetCta")
              : tapCardAgain
                ? t(
                    hitsAllEnemies
                      ? "combat.mobileTapCardOrEnemy"
                      : "combat.mobileTapCardAgain",
                    { context }
                  )
                : t("combat.mobileEnemies")}
          </span>
          <span>
            {combat.enemies.filter((enemy) => enemy.currentHp > 0).length}
            {offscreenCount === null
              ? enemyCount > 2 && ` · ${t("combat.mobileBrowseEnemies")}`
              : offscreenCount > 0 && (
                  <strong className="mobile-offscreen-count">
                    {" · "}
                    {t("combat.mobileOffscreenEnemies", {
                      count: offscreenCount,
                    })}
                  </strong>
                )}
          </span>
        </div>
        <div
          ref={railRef}
          data-mobile-row={enemyCount}
          data-crowded={enemyCount > 2 || undefined}
          className="combat-mobile-enemies"
        >
          <div className="mobile-enemy-roster">
            {railEnemies.map((enemy) => {
              const def = enemyDefs.get(enemy.definitionId);
              if (!def) return null;

              const ability = getAnnouncedAbility(enemy, def);
              const resolvedTarget = ability
                ? resolveEnemyAbilityTarget(combat, enemy, ability)
                : "player";
              const hideIntent = shouldHideEnemyIntent(
                combat.difficultyLevel ?? 0,
                combat.turnNumber,
                enemy,
                { playerHand: combat.hand }
              );
              const intents = buildEnemyIntentChips(
                combat,
                enemy,
                resolvedTarget,
                ability,
                hideIntent,
                t,
                getAttackOutcome(incomingDamage, enemy.instanceId)
              );

              const isDead = enemy.currentHp <= 0;
              const isTargetable =
                selectingEnemyTarget && enemy.currentHp > 0 && !actingEnemyId;
              const isCheatSelectable =
                isSelectingCheatKillTarget && enemy.currentHp > 0;
              const isActing = actingEnemyId === enemy.instanceId;
              const enemyArtSrc = getEnemyImageSrc(enemy.definitionId);
              const enemyArtFailed = enemyArtFailures.has(enemy.definitionId);
              const name = getEnemyDisplayName(enemy);
              const roleLabel = def.isBoss
                ? t("enemyCard.boss")
                : def.isElite
                  ? t("enemyCard.elite")
                  : null;

              const cardRounding =
                enemyCount === 1
                  ? "rounded-[24px]"
                  : def.isBoss
                    ? "rounded-[22px]"
                    : "rounded-[20px]";

              const incomingDmg =
                incomingDamageByEnemyId.get(enemy.instanceId) ?? 0;

              return (
                <MobileEnemyPortrait
                  key={`mobile-enemy-${enemy.instanceId}`}
                  enemy={enemy}
                  markerContext={combat}
                  def={def}
                  name={name}
                  roleLabel={roleLabel}
                  intents={intents}
                  turnRank={getTurnRank(turnOrder, enemy.instanceId)}
                  isDead={isDead}
                  isTargetable={isTargetable}
                  isCheatSelectable={isCheatSelectable}
                  isActing={isActing}
                  attackingEnemyId={attackingEnemyId}
                  newlySummonedIds={newlySummonedIds}
                  enemyArtSrc={enemyArtSrc}
                  enemyArtFailed={enemyArtFailed}
                  cardRounding={cardRounding}
                  aoeFlashMap={aoeFlashMap}
                  incomingDamage={incomingDmg}
                  isDefendTutorialStep={isDefendTutorialStep}
                  markEnemyArtFailure={markEnemyArtFailure}
                  onClick={() => {
                    if (!isDead) onMobileEnemyPress(enemy.instanceId);
                  }}
                  onInspect={() =>
                    onInspect({ type: "enemy", instanceId: enemy.instanceId })
                  }
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* ── ALLY + PLAYER COMPACT BARS ──────────────────────
          Slim horizontal bars (~42px each) in a column.
          Tappable for targeting or info.                      */}
      <div
        data-mobile-row={combat.allies.length + 1}
        className="combat-mobile-allies flex shrink-0 flex-col gap-1 sm:grid sm:auto-cols-fr sm:grid-flow-col"
      >
        {combat.allies.map((ally) => {
          const localizedAllyName = localizeAllyName(
            ally.definitionId,
            ally.name
          );
          const canTarget =
            (selectingAllyTarget || selfCanRetargetToAlly) &&
            ally.currentHp > 0 &&
            !actingEnemyId;
          const isDead = ally.currentHp <= 0;
          const allyHpLoss =
            incomingDamage.allies[ally.instanceId]?.hpLoss ?? 0;

          return (
            <MobileAllyButton
              key={`mobile-ally-${ally.instanceId}`}
              data-fx-target={ally.instanceId}
              onClick={() => onMobileAllyPress(ally.instanceId)}
              onInspect={() =>
                onInspect({ type: "ally", instanceId: ally.instanceId })
              }
              className={cn(
                "flex w-full items-center gap-2 overflow-hidden rounded-xl border px-2 py-1.5 text-left transition-all duration-200",
                isDead
                  ? "border-slate-800/50 bg-slate-950/70 opacity-40 grayscale"
                  : "border-cyan-500/30 bg-[linear-gradient(90deg,rgba(8,145,178,0.18),rgba(2,6,23,0.85))]",
                canTarget &&
                  "border-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.28)] ring-1 ring-cyan-300/70"
              )}
            >
              <AllyPortrait
                identity={ally.definitionId}
                className="mobile-ally-portrait"
              />
              <span className="min-w-0 flex-1 truncate text-[10px] font-black leading-tight text-cyan-50">
                {localizedAllyName}
              </span>
              {(ally.block > 0 || allyHpLoss > 0) && (
                <span
                  className={cn(
                    "shrink-0 text-[9px] font-black",
                    isDefendTutorialStep ? "text-cyan-200" : "text-cyan-300/70"
                  )}
                >
                  {allyHpLoss > 0 && (
                    <span data-incoming-damage className="mobile-ally-incoming">
                      −{allyHpLoss} {t("combat.hp")}{" "}
                    </span>
                  )}
                  {ally.block > 0 && `ARM ${ally.block}`}
                </span>
              )}
              <div className="w-16 shrink-0">
                <MiniHpBar
                  current={Math.max(0, ally.currentHp)}
                  max={ally.maxHp}
                  className="h-[3px]"
                />
                <p className="mt-0.5 text-right text-[8px] tabular-nums text-white/45">
                  {Math.max(0, ally.currentHp)}/{ally.maxHp}
                </p>
              </div>
            </MobileAllyButton>
          );
        })}

        {/* Hero remains visible beside the allied team. */}
        <MobilePlayerBar
          isDamageDoubled={combat.nextCardDoubleDamage}
          isInkLocked={combat.playerDisruption.disabledInkPowers.length > 0}
          characterId={characterId}
          player={combat.player}
          incomingDamage={incomingDamage}
          playerHit={playerHit}
          isDefendTutorialStep={isDefendTutorialStep}
          onOpenPlayerInfo={onOpenPlayerInfo}
          onInspect={() => onInspect({ type: "player" })}
          canTargetPlayer={canTargetPlayer && !actingEnemyId}
        />
      </div>
    </div>
  );
}
