"use client";

import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils/cn";
import type { CombatState } from "@/game/schemas/combat-state";
import type { IncomingDamagePreview } from "@/game/engine/incoming-damage";
import type { AllyDefinition, EnemyDefinition } from "@/game/schemas/entities";
import { Tooltip } from "../shared/Tooltip";
import { HpBar } from "../shared/HpBar";
import {
  IncomingDamageBadge,
  PlayerForecast,
  VitalsLine,
  getTurnRank,
  TurnRankBadge,
} from "./combat-badges";
import { useStandingEnemies } from "./use-standing-enemies";
import {
  buildEnemyStatusMarkers,
  buildEnemyIntentChips,
  getAttackOutcome,
  CANCELLED_INTENT_CLASS,
  buildPlayerStatusMarkers,
  formatAllyIntent,
  getAnnouncedTarget,
  renderBuffTooltipDetails,
  renderCompactEnemyStatusMarkers,
  renderCompactBuffs,
  renderEnemyStatusMarkerDetails,
  renderEnemyIntentEffects,
  renderCompactStatusMarkersForPlayer,
  renderStatusMarkerDetailsForPlayer,
  resolveEnemyIntentTargetLabel,
  summarizeEnemyIntentChips,
} from "./combat-view-helpers";
import {
  getEnemyTurnOrder,
  resolveEnemyAbilityTarget,
} from "@/game/engine/enemies";
import { getAnnouncedAbility } from "@/game/engine/intent-rewrite";
import {
  getBossPhase,
  getComingPhaseHps,
} from "@/game/engine/boss-mechanics/phase-shift";
import { shouldHideEnemyIntent } from "@/game/engine/difficulty";
import { getEnemyImageSrc } from "@/lib/assets";
import { MisboundFaces } from "../censor/MisboundFaces";
import { EnemyArtwork } from "../shared/EnemyArtwork";
import { CharacterPortrait, AllyPortrait } from "../shared/CharacterPortrait";
import {
  localizeAllyAbilityName,
  localizeAllyName,
  localizeEnemyAbilityName,
} from "@/lib/i18n/entity-text";

/** What an attack does besides its damage must not hide behind a "+1". */
const MAX_VISIBLE_INTENTS = 3;

interface CombatDesktopGridProps {
  characterId?: string;
  contactShadowClass: string;
  combat: CombatState;
  allySlots: Array<CombatState["allies"][number] | null>;
  allyDefs: Map<string, AllyDefinition>;
  enemyDefs: Map<string, EnemyDefinition>;
  selectingEnemyTarget: boolean;
  selectingAllyTarget: boolean;
  selfCanRetargetToAlly: boolean;
  actingEnemyId: string | null;
  attackingEnemyId: string | null;
  isSelectingCheatKillTarget: boolean;
  newlySummonedIds: Set<string>;
  phaseChangingEnemyId: string | null;
  enemyArtFailures: Set<string>;
  incomingDamage: IncomingDamagePreview;
  incomingDamageByEnemyId: Map<string, number>;
  attackBonus: number;
  playerHit: boolean;
  canTargetPlayer?: boolean;
  onPlayerClick?: () => void;
  avatarFailed: boolean;
  onAvatarError: () => void;
  markEnemyArtFailure: (enemyDefinitionId: string) => void;
  getEnemyDisplayName: (enemy: CombatState["enemies"][number]) => string;
  onAllyClick: (allyInstanceId: string) => void;
  onEnemyClick: (enemyInstanceId: string) => void;
  isDefendTutorialStep: boolean;
  aoeFlashMap: Map<string, { delay: number; color: string }>;
}

export function CombatDesktopGrid({
  characterId = "scribe",
  contactShadowClass,
  combat,
  allySlots,
  allyDefs,
  enemyDefs,
  selectingEnemyTarget,
  selectingAllyTarget,
  selfCanRetargetToAlly,
  actingEnemyId,
  attackingEnemyId,
  isSelectingCheatKillTarget,
  newlySummonedIds,
  phaseChangingEnemyId,
  enemyArtFailures,
  incomingDamage,
  incomingDamageByEnemyId,
  attackBonus,
  playerHit,
  canTargetPlayer = false,
  onPlayerClick,
  markEnemyArtFailure,
  getEnemyDisplayName,
  onAllyClick,
  onEnemyClick,
  isDefendTutorialStep,
  aoeFlashMap,
}: CombatDesktopGridProps) {
  const { t } = useTranslation();
  const playerTargetable =
    canTargetPlayer && Boolean(onPlayerClick) && !actingEnemyId;
  const playerStatusMarkers = buildPlayerStatusMarkers(
    combat.player,
    combat.playerDisruption,
    combat.nextPlayerDisruption,
    attackBonus,
    combat
  );

  const turnOrder = getEnemyTurnOrder(combat);
  const standingEnemies = useStandingEnemies(combat.enemies);

  return (
    <div className="combat-desktop-grid hidden w-full max-w-[1500px] items-end justify-center gap-5 px-4 lg:flex xl:gap-8">
      {allySlots.map((ally) => {
        if (!ally) {
          return null;
        }

        const def = allyDefs.get(ally.definitionId);
        const intent = def?.abilities[ally.intentIndex];
        const localizedAllyName = localizeAllyName(
          ally.definitionId,
          ally.name
        );
        const localizedAllyIntentName = intent
          ? localizeAllyAbilityName(ally.definitionId, intent.name)
          : null;
        const canTarget =
          (selectingAllyTarget || selfCanRetargetToAlly) &&
          ally.currentHp > 0 &&
          !actingEnemyId;
        const isDead = ally.currentHp <= 0;

        return (
          <Tooltip
            key={ally.instanceId}
            content={
              <div className="space-y-1.5">
                <p className="font-semibold text-cyan-200">
                  {localizedAllyName}
                </p>
                <p>
                  {t("combat.hp")} {Math.max(0, ally.currentHp)}/{ally.maxHp}
                </p>
                <p>
                  {t("combat.block")} {ally.block}
                </p>
                <p>
                  {t("combat.spd")} {ally.speed}
                </p>
                <p className="text-slate-300">
                  {t(ally.isSummoned ? "ally.summoned" : "ally.persistence")}
                </p>
                {intent ? (
                  <p className="text-cyan-100">
                    {localizedAllyIntentName}: {formatAllyIntent(intent, t)}
                  </p>
                ) : (
                  <p className="text-slate-300">{t("combat.noAbility")}</p>
                )}
                {ally.buffs.length > 0 && (
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-100">
                      {t("combat.activeEffects")}
                    </p>
                    {renderBuffTooltipDetails(ally.buffs)}
                  </div>
                )}
              </div>
            }
          >
            <button
              data-fx-target={ally.instanceId}
              type="button"
              data-keep-selection="true"
              onClick={
                canTarget ? () => onAllyClick(ally.instanceId) : undefined
              }
              className={cn(
                "relative h-72 min-w-0 max-w-[220px] flex-1 rounded-[2rem_2rem_1rem_1rem] border bg-gradient-to-b from-cyan-950/5 via-cyan-950/20 to-slate-950/92 p-2 text-left shadow-[0_22px_45px_rgba(2,6,23,0.34)] transition-all before:pointer-events-none before:absolute before:-bottom-4 before:left-[8%] before:h-5 before:w-[84%] before:rounded-[50%] before:opacity-80 before:blur-md xl:h-80",
                contactShadowClass,
                isDead
                  ? "border-slate-800 opacity-45 grayscale"
                  : "border-cyan-700/80",
                canTarget &&
                  "cursor-pointer border-cyan-400 shadow-[0_0_18px_rgba(34,211,238,0.35)] hover:-translate-y-1",
                !canTarget && "cursor-default"
              )}
            >
              <div className="absolute -top-2 left-2 z-10 flex max-w-[90%] flex-wrap items-center gap-1">
                {renderCompactBuffs(ally.buffs)}
              </div>
              {isDead && (
                <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl">
                  <span className="text-center text-xs font-bold text-red-400">
                    {t("combat.deadInCombat")}
                  </span>
                </div>
              )}
              {!isDead &&
                (incomingDamage.allies[ally.instanceId]?.total ?? 0) > 0 && (
                  <IncomingDamageBadge
                    incoming={incomingDamage.allies[ally.instanceId]!}
                    highlight={isDefendTutorialStep}
                  />
                )}
              <div className="mb-2 flex h-40 items-center justify-center overflow-hidden rounded-[1.75rem_1.75rem_0.65rem_0.65rem] border border-cyan-700/20 bg-[radial-gradient(ellipse_at_bottom,rgba(8,145,178,0.24),transparent_68%)] text-5xl text-cyan-200/70 xl:h-44">
                <AllyPortrait
                  identity={ally.definitionId}
                  className="h-full w-full"
                />
              </div>
              <p className="truncate px-1 text-sm font-bold text-cyan-100">
                {localizedAllyName}
              </p>
              <HpBar
                current={Math.max(0, ally.currentHp)}
                max={ally.maxHp}
                showText={false}
                color="green"
                className="mx-1 mt-2 h-2.5 bg-slate-800"
              />
              <VitalsLine
                current={ally.currentHp}
                max={ally.maxHp}
                block={ally.block}
                highlight={isDefendTutorialStep}
              />
            </button>
          </Tooltip>
        );
      })}

      <Tooltip
        content={
          <div className="space-y-1.5">
            <p className="font-semibold text-slate-100">
              {t(`characters.${characterId}.name`)}
            </p>
            <p>
              {t("combat.hp")} {Math.max(0, combat.player.currentHp)}/
              {combat.player.maxHp}
            </p>
            <p>
              {t("combat.block")} {combat.player.block}
            </p>
            <p>
              {t("combat.energy")} {combat.player.energyCurrent}/
              {combat.player.energyMax}
            </p>
            <div className="space-y-1">
              <p className="font-semibold text-slate-100">
                {t("combat.activeEffects")}
              </p>
              {renderStatusMarkerDetailsForPlayer(playerStatusMarkers)}
            </div>
          </div>
        }
      >
        <div
          data-fx-target="player"
          data-keep-selection="true"
          {...(playerTargetable
            ? {
                role: "button",
                tabIndex: 0,
                "aria-label": t(`characters.${characterId}.name`),
                onClick: onPlayerClick,
                onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => {
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  onPlayerClick?.();
                },
              }
            : {})}
          className={cn(
            "relative h-72 min-w-0 max-w-[230px] flex-1 rounded-[2rem_2rem_1rem_1rem] border bg-gradient-to-b from-indigo-950/5 via-indigo-950/20 to-slate-950/92 p-2 shadow-[0_22px_48px_rgba(30,27,75,0.28)] before:pointer-events-none before:absolute before:-bottom-4 before:left-[8%] before:h-5 before:w-[84%] before:rounded-[50%] before:opacity-80 before:blur-md xl:h-80",
            contactShadowClass,
            isDefendTutorialStep &&
              "ring-2 ring-rose-300/70 ring-offset-2 ring-offset-slate-950",
            playerHit
              ? "border-red-400 shadow-[0_0_22px_rgba(248,113,113,0.4)]"
              : "border-indigo-500/70",
            playerTargetable &&
              "cursor-pointer border-cyan-300 ring-2 ring-cyan-300/70 ring-offset-2 ring-offset-slate-950"
          )}
        >
          <div className="absolute -top-2 left-2 z-10 flex max-w-[90%] flex-wrap items-center gap-1">
            {renderCompactStatusMarkersForPlayer(playerStatusMarkers)}
          </div>
          <div className="combat-hero-portrait mb-2 flex h-40 items-end justify-center overflow-hidden rounded-[1.75rem_1.75rem_0.65rem_0.65rem] border border-indigo-500/20 bg-[radial-gradient(ellipse_at_bottom,rgba(79,70,229,0.3),transparent_70%)] xl:h-44">
            <CharacterPortrait
              identity={characterId}
              className="h-full w-full drop-shadow-[0_16px_14px_rgba(0,0,0,0.5)]"
            />
          </div>
          <p className="truncate px-1 text-sm font-bold text-indigo-100">
            {t(`characters.${characterId}.name`)}
          </p>
          <HpBar
            current={Math.max(0, combat.player.currentHp)}
            max={combat.player.maxHp}
            showText={false}
            className="mx-1 mt-2 h-2.5 bg-slate-800"
          />
          <VitalsLine
            current={combat.player.currentHp}
            max={combat.player.maxHp}
            block={combat.player.block}
            highlight={isDefendTutorialStep}
          />
          <PlayerForecast
            incoming={incomingDamage.player}
            blockGain={incomingDamage.playerBlockGain}
            uncertain={incomingDamage.hasHiddenIntent}
            highlight={isDefendTutorialStep}
          />
        </div>
      </Tooltip>

      {standingEnemies.map((enemy) => {
        const def = enemyDefs.get(enemy.definitionId);
        if (!def) return null;
        const isDead = enemy.currentHp <= 0;
        const ability = isDead ? undefined : getAnnouncedAbility(enemy, def);
        const resolvedTarget = ability
          ? resolveEnemyAbilityTarget(combat, enemy, ability)
          : "player";
        const hideIntent = shouldHideEnemyIntent(
          combat.difficultyLevel ?? 0,
          combat.turnNumber,
          enemy,
          { playerHand: combat.hand }
        );
        const isTargetable =
          selectingEnemyTarget && enemy.currentHp > 0 && !actingEnemyId;
        const isCheatSelectable =
          isSelectingCheatKillTarget && enemy.currentHp > 0;
        const isActing = actingEnemyId === enemy.instanceId;
        const phase = isDead ? 1 : (getBossPhase(enemy) ?? 1);
        const enemyArtSrc = getEnemyImageSrc(enemy.definitionId);
        const enemyArtFailed = enemyArtFailures.has(enemy.definitionId);
        // A defeated enemy has nothing left to announce.
        const enemyStatusMarkers = isDead
          ? []
          : buildEnemyStatusMarkers(enemy, combat);
        const outcome = getAttackOutcome(incomingDamage, enemy.instanceId);
        const turnRank = getTurnRank(turnOrder, enemy.instanceId);
        const intentChips = isDead
          ? []
          : buildEnemyIntentChips(
              combat,
              enemy,
              resolvedTarget,
              ability,
              hideIntent,
              t,
              outcome
            );
        const { visibleChips, remaining } = summarizeEnemyIntentChips(
          intentChips,
          MAX_VISIBLE_INTENTS
        );

        return (
          <Tooltip
            key={enemy.instanceId}
            content={
              <div className="space-y-1.5">
                <p className="font-semibold text-rose-200">
                  {getEnemyDisplayName(enemy)}
                </p>
                <p>
                  {t("combat.hp")} {Math.max(0, enemy.currentHp)}/{enemy.maxHp}
                </p>
                <p>
                  {t("combat.block")} {enemy.block}
                </p>
                {ability && !hideIntent ? (
                  <div>
                    <p className="text-amber-200">
                      {localizeEnemyAbilityName(
                        enemy.definitionId,
                        ability.name
                      )}
                      {" -> "}
                      {resolveEnemyIntentTargetLabel(
                        combat,
                        getAnnouncedTarget(enemy, ability, resolvedTarget),
                        t
                      )}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {renderEnemyIntentEffects(
                        ability.effects,
                        t,
                        combat,
                        enemy,
                        ability,
                        resolvedTarget,
                        outcome
                      )}
                    </div>
                    {outcome.isFullyBlocked && (
                      <p className="mt-1 text-cyan-200">
                        {t("enemyCard.fullyBlocked")}
                      </p>
                    )}
                    {turnRank && (
                      <p className="mt-1 text-slate-300">
                        {t("enemyCard.turnRank", { ...turnRank })}
                      </p>
                    )}
                  </div>
                ) : (
                  !isDead && (
                    <p className="text-slate-300">
                      {hideIntent ? t("enemyCard.intentHidden") : "-"}
                    </p>
                  )
                )}
                {enemyStatusMarkers.length > 0 && (
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-100">
                      {t("combat.activeEffects")}
                    </p>
                    {renderEnemyStatusMarkerDetails(enemyStatusMarkers)}
                  </div>
                )}
              </div>
            }
          >
            <button
              data-fx-target={enemy.instanceId}
              type="button"
              data-keep-selection="true"
              onClick={() => {
                if (!isDead) onEnemyClick(enemy.instanceId);
              }}
              className={cn(
                "relative flex h-72 min-w-0 max-w-[230px] flex-1 flex-col items-stretch rounded-[2rem_2rem_1rem_1rem] border bg-gradient-to-b from-rose-950/5 via-rose-950/18 to-slate-950/94 p-2 text-left shadow-[0_22px_48px_rgba(76,5,25,0.25)] transition-all before:pointer-events-none before:absolute before:-bottom-4 before:left-[8%] before:h-5 before:w-[84%] before:rounded-[50%] before:opacity-80 before:blur-md xl:h-80",
                contactShadowClass,
                isDefendTutorialStep &&
                  "ring-2 ring-rose-300/80 ring-offset-2 ring-offset-slate-950",
                isDead
                  ? "animate-enemy-death border-slate-800"
                  : phase > 1
                    ? "border-amber-300/90 shadow-[0_0_30px_rgba(251,146,60,0.45)]"
                    : "border-rose-700/80",
                (isTargetable || isCheatSelectable) &&
                  "border-red-400 shadow-[0_0_20px_rgba(248,113,113,0.45)]",
                !isDead && !isActing && "cursor-pointer hover:-translate-y-1",
                !isDead &&
                  !isActing &&
                  attackingEnemyId !== enemy.instanceId &&
                  !newlySummonedIds.has(enemy.instanceId) &&
                  "animate-enemy-idle",
                isActing && "animate-enemy-acting",
                attackingEnemyId === enemy.instanceId && "animate-enemy-attack",
                newlySummonedIds.has(enemy.instanceId) &&
                  "animate-enemy-summon-enter",
                phaseChangingEnemyId === enemy.instanceId && "boss-phase-shake"
              )}
            >
              {/* In the flow, above the picture: the name of the announced
                  move sits in its corner and used to hide them. */}
              {enemyStatusMarkers.length > 0 && (
                <div
                  data-enemy-status
                  className="mb-1 flex flex-wrap items-center gap-1"
                >
                  {renderCompactEnemyStatusMarkers(enemyStatusMarkers)}
                </div>
              )}
              <div className="relative mb-2 flex min-h-10 w-full flex-1 items-end justify-center overflow-hidden rounded-[1.75rem_1.75rem_0.65rem_0.65rem] border border-rose-700/20 bg-[radial-gradient(ellipse_at_bottom,rgba(190,24,93,0.25),transparent_70%)]">
                {!enemyArtFailed ? (
                  <>
                    <EnemyArtwork
                      enemyId={enemy.definitionId}
                      src={enemyArtSrc}
                      alt={getEnemyDisplayName(enemy)}
                      // A low frame must cut the feet, never the head.
                      className="absolute inset-0 h-full w-full object-cover object-[50%_6%]"
                      onError={() => markEnemyArtFailure(enemy.definitionId)}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/15 to-transparent" />
                  </>
                ) : (
                  <span className="text-2xl text-rose-200">*</span>
                )}
                {!isDead && <MisboundFaces enemy={enemy} />}
                <span
                  data-enemy-move
                  className="absolute left-1 top-1 max-w-[calc(100%-0.5rem)] rounded bg-slate-950/75 px-1.5 py-0.5 text-[13px] font-bold leading-tight text-amber-200"
                >
                  {isDead
                    ? ""
                    : hideIntent
                      ? "???"
                      : ability
                        ? localizeEnemyAbilityName(
                            enemy.definitionId,
                            ability.name
                          )
                        : "-"}
                </span>
                {!isDead && incomingDamageByEnemyId.get(enemy.instanceId) ? (
                  <span
                    data-card-damage-preview
                    className="absolute bottom-1 left-1 rounded bg-slate-950/90 px-1.5 py-0.5 text-[13px] font-semibold text-red-200"
                  >
                    {t("enemyCard.incoming")}{" "}
                    {incomingDamageByEnemyId.get(enemy.instanceId)}
                  </span>
                ) : null}
                {phase > 1 && (
                  <span
                    data-boss-phase={phase}
                    className="absolute bottom-1 right-1 rounded border border-amber-300/70 bg-slate-950/90 px-1.5 py-0.5 text-[13px] font-bold text-amber-200"
                  >
                    {t("combat.phaseScene.badge", { phase })}
                  </span>
                )}
              </div>
              <p className="shrink-0 truncate px-1 text-sm font-bold text-rose-100">
                {turnRank && <TurnRankBadge {...turnRank} />}
                {getEnemyDisplayName(enemy)}
              </p>
              <div
                data-enemy-intents
                className={cn(
                  "relative mt-1 flex max-h-[5.75rem] min-h-[2.4rem] shrink-0 flex-wrap content-start gap-1 overflow-hidden px-1",
                  remaining > 0 && "pr-9"
                )}
              >
                {visibleChips.map((chip, chipIndex) => (
                  <span
                    key={`${enemy.instanceId}-desktop-intent-${chipIndex}`}
                    className={cn(
                      "block max-w-full rounded border border-rose-700/60 bg-rose-950/65 px-1.5 py-0.5 text-[13px] font-semibold leading-tight text-rose-100",
                      isDefendTutorialStep &&
                        "border-rose-300/80 bg-rose-800/70 text-rose-50",
                      chip.cancelled && CANCELLED_INTENT_CLASS
                    )}
                    style={{
                      display: "-webkit-box",
                      WebkitBoxOrient: "vertical",
                      WebkitLineClamp: 2,
                      overflow: "hidden",
                    }}
                  >
                    {chip.label}
                  </span>
                ))}
                {remaining > 0 && (
                  // Its own corner: long effects can never push it out of sight.
                  <span className="absolute right-1 top-0 inline-flex items-center rounded border border-slate-600/80 bg-slate-900/80 px-1 py-0.5 text-xs font-black text-slate-100">
                    +{remaining}
                  </span>
                )}
              </div>
              <HpBar
                current={Math.max(0, enemy.currentHp)}
                max={enemy.maxHp}
                marks={getComingPhaseHps(enemy, combat.difficultyLevel)}
                showText={false}
                className="mx-1 mt-1 h-2.5 shrink-0 bg-slate-800"
              />
              <VitalsLine
                current={enemy.currentHp}
                max={enemy.maxHp}
                block={enemy.block}
                highlight={isDefendTutorialStep}
              />
              {aoeFlashMap.has(enemy.instanceId) && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 animate-aoe-hit rounded-xl"
                  style={{
                    animationDelay: `${aoeFlashMap.get(enemy.instanceId)!.delay}ms`,
                    backgroundColor: aoeFlashMap.get(enemy.instanceId)!.color,
                  }}
                />
              )}
            </button>
          </Tooltip>
        );
      })}
    </div>
  );
}
