"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { CombatState } from "@/game/schemas/combat-state";
import type {
  EnemyDefinition,
  EnemyState,
  RewriteWord,
} from "@/game/schemas/entities";
import { resolveEnemyAbilityTarget } from "@/game/engine/enemies";
import { getActionAtEndOfTurn } from "@/game/engine/end-of-turn-intent";
import {
  getAnnouncedAbility,
  canRewriteAnAttack,
  getRewriteBlocker,
  getRewriteOptions,
  getRewritesLeft,
  hasRewritten,
  hasLegibleAttack,
  REWRITE_COSTS,
  stumbles,
  withoutRewrite,
  markRewrite,
} from "@/game/engine/intent-rewrite";
import { RogueButton, RogueModal } from "@/components/ui/rogue";
import { cn } from "@/lib/utils/cn";
import { keepFrenchSpacing } from "@/lib/i18n/french-spacing";
import { localizeEnemyAbilityName } from "@/lib/i18n/entity-text";
import { usePointerContext } from "../../_hooks/use-media-query";
import {
  computeEnemyEffectDamagePreview,
  renderEnemyIntentEffects,
  resolveEnemyIntentTargetLabel,
} from "./combat-view-helpers";

interface RewritePanelProps {
  combat: CombatState;
  /** They act at the end of the turn, before the enemies. */
  relicIds: string[];
  enemyDefs: Map<string, EnemyDefinition>;
  canAct: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Opened from the first-time help: circles the simplest change. */
  guided?: boolean;
  getEnemyDisplayName: (enemy: EnemyState) => string;
  onRewrite: (
    enemyInstanceId: string,
    word: RewriteWord,
    targetId?: string
  ) => void;
}

/** What the announced attack says, once every modifier is counted. */
function readSentence(
  combat: CombatState,
  enemy: EnemyState,
  def: EnemyDefinition,
  t: (key: string, options?: Record<string, unknown>) => string
) {
  const ability = getAnnouncedAbility(enemy, def);
  if (!ability) return null;
  const target = resolveEnemyAbilityTarget(combat, enemy, ability);
  const damage = ability.effects.reduce(
    (sum, effect) =>
      sum +
      computeEnemyEffectDamagePreview(combat, enemy, target, effect, ability),
    0
  );
  return {
    ability,
    target,
    damage,
    targetLabel:
      target === "player"
        ? t("rewrite.hero")
        : (resolveEnemyIntentTargetLabel(combat, target, t) ?? ""),
  };
}

function getHelpKey(combat: CombatState): string {
  const left = getRewritesLeft(combat);
  if (left === 0) return "rewrite.done";
  if (left > 1) return "rewrite.helpMany";
  return hasRewritten(combat) ? "rewrite.helpLast" : "rewrite.help";
}

function Word({ children, tone }: { children: ReactNode; tone: string }) {
  return <strong className={cn("font-black", tone)}>{children}</strong>;
}

interface RewriteButtonProps {
  combat: CombatState;
  enemyDefs: Map<string, EnemyDefinition>;
  canAct: boolean;
  onOpen: () => void;
  /** Beside the Ink on a computer, over the enemies on a phone. */
  place: "ink" | "battlefield";
}

/** Opens the page. It costs Ink, so it says how much, like the Ink powers. */
export function RewriteButton({
  combat,
  enemyDefs,
  canAct,
  onOpen,
  place,
}: RewriteButtonProps) {
  const { t } = useTranslation();
  if (!combat.rewritingEnabled) return null;
  const blocker = getRewriteBlocker(combat, enemyDefs);
  const isReady = canAct && !blocker;
  const cost = Math.min(...Object.values(REWRITE_COSTS));
  const reason = blocker && t(`rewrite.blocked.${blocker}`, { cost });
  return (
    <button
      type="button"
      data-keep-selection="true"
      data-rewrite-open
      title={
        reason ?? t(getHelpKey(combat), { count: getRewritesLeft(combat) })
      }
      aria-label={`${t("rewrite.open")} (${reason ?? t("rewrite.cost", { count: cost })})`}
      onClick={(event) => {
        event.stopPropagation();
        onOpen();
      }}
      className={cn(
        "items-center gap-1.5 rounded-lg border text-xs font-bold transition",
        place === "ink"
          ? "hidden min-h-8 w-full justify-center px-1.5 lg:flex"
          : "absolute right-2 top-0.5 z-20 flex min-h-8 px-3 before:absolute before:-inset-1.5 lg:hidden",
        isReady
          ? "border-amber-300/80 bg-amber-100 text-stone-900 shadow-[0_0_14px_rgba(252,211,77,0.35)] hover:bg-amber-50"
          : "border-slate-600 bg-slate-900/90 text-slate-300",
        blocker && blocker !== "INK" && "border-dashed text-slate-400"
      )}
    >
      <span aria-hidden="true">✒</span>
      {t("rewrite.open")}
      {blocker && blocker !== "INK" ? (
        <span className="text-[11px] font-semibold leading-tight">
          {t(`rewrite.blockedShort.${blocker}`)}
        </span>
      ) : (
        <span className="inline-flex min-w-[20px] items-center justify-center rounded-full border border-current px-1 py-0.5 text-[10px] font-black leading-none">
          {cost}
        </span>
      )}
    </button>
  );
}

/** The page where announced attacks are read and corrected. */
export function RewritePanel({
  combat,
  relicIds,
  enemyDefs,
  canAct,
  open,
  onOpenChange,
  guided = false,
  getEnemyDisplayName,
  onRewrite,
}: RewritePanelProps) {
  const { t } = useTranslation();
  const context = usePointerContext();
  if (!combat.rewritingEnabled) return null;

  const living = combat.enemies.filter((enemy) => enemy.currentHp > 0);
  const canRewriteSomething = canAct && canRewriteAnAttack(combat, enemyDefs);
  const isGuiding = guided && canRewriteSomething;
  const blocker = getRewriteBlocker(combat, enemyDefs);

  // Twins share a name: number them so that each sentence has one author.
  const nameOf = (enemy: EnemyState) => {
    const name = getEnemyDisplayName(enemy);
    const twins = combat.enemies.filter(
      (other) => getEnemyDisplayName(other) === name
    );
    return twins.length > 1
      ? `${name} ${twins.findIndex((e) => e.instanceId === enemy.instanceId) + 1}`
      : name;
  };

  const sentence = (enemy: EnemyState, state: CombatState) => {
    const def = enemyDefs.get(enemy.definitionId);
    const read = def && readSentence(state, enemy, def, t);
    if (!read) return null;
    const { target } = read;
    const victim =
      typeof target === "object" && target.type === "enemy"
        ? state.enemies.find((e) => e.instanceId === target.instanceId)
        : undefined;
    return (
      <>
        {t(stumbles(enemy) ? "rewrite.stumbles" : "rewrite.deals")}{" "}
        <Word tone="text-red-800">
          {t("rewrite.damage", { value: read.damage })}
        </Word>{" "}
        {t("rewrite.to")}{" "}
        <Word tone="text-stone-950">
          {victim ? nameOf(victim) : read.targetLabel}
        </Word>
        {stumbles(enemy) && (
          <>
            {" "}
            {t("rewrite.andBecomes")}{" "}
            <Word tone="text-emerald-800">{t("rewrite.vulnerable")}</Word>{" "}
            {t("rewrite.moreDamage")}
          </>
        )}
      </>
    );
  };

  return (
    <>
      <RewriteButton
        combat={combat}
        enemyDefs={enemyDefs}
        canAct={canAct}
        onOpen={() => onOpenChange(true)}
        place="battlefield"
      />
      <RogueModal
        open={open}
        onCancel={() => onOpenChange(false)}
        footer={null}
        centered
        destroyOnClose
        width={620}
        title={t("rewrite.title")}
        className="[&_.ant-modal-content]:!rounded-xl [&_.ant-modal-content]:!border [&_.ant-modal-content]:!border-slate-700 [&_.ant-modal-content]:!bg-slate-900 [&_.ant-modal-header]:!bg-transparent"
      >
        <div
          data-keep-selection="true"
          className="max-h-[70dvh] space-y-3 overflow-y-auto pr-1"
          onClick={(event) => event.stopPropagation()}
        >
          <p className="text-sm text-slate-300">
            {t(getHelpKey(combat), { count: getRewritesLeft(combat) })}{" "}
            <strong className="text-cyan-200">
              {t("rewrite.ink", {
                current: combat.player.inkCurrent,
                max: combat.player.inkMax,
              })}
            </strong>
          </p>
          {(blocker === "NO_ATTACK" || blocker === "INK_LOCKED") && (
            <p className="rounded-lg border border-amber-500/50 bg-amber-950/50 px-3 py-2 text-sm text-amber-50">
              {t(`rewrite.blocked.${blocker}`)}
            </p>
          )}
          {isGuiding && (
            <p className="rounded-lg border border-cyan-400/60 bg-cyan-950/60 px-3 py-2 text-sm text-cyan-50">
              {keepFrenchSpacing(t("rewrite.guide.inPanel", { context }))}
            </p>
          )}
          {living.map((enemy) => {
            const def = enemyDefs.get(enemy.definitionId);
            const options = getRewriteOptions(combat, enemy, def);
            const ability = getAnnouncedAbility(enemy, def);
            const isRewritten =
              enemy.rewrite?.intentIndex === enemy.intentIndex;
            const isLegible = hasLegibleAttack(combat, enemy, def);
            const endOfTurn = getActionAtEndOfTurn(combat, enemy, relicIds);
            const nextRead =
              endOfTurn && def
                ? readSentence(endOfTurn.state, endOfTurn.enemy, def, t)
                : null;
            const others =
              ability?.effects.filter(
                (effect) =>
                  effect.type !== "DAMAGE" &&
                  effect.type !== "DAMAGE_PER_TARGET_BLOCK"
              ) ?? [];
            return (
              <section
                key={enemy.instanceId}
                data-rewrite-enemy={enemy.instanceId}
                className="rounded-lg border border-amber-900/40 bg-[#efe2c4] p-3 text-stone-800 shadow-inner"
              >
                <p className="font-serif text-base leading-snug lg:text-lg">
                  <span className="font-bold">{nameOf(enemy)}</span>{" "}
                  {isLegible ? (
                    <>
                      {isRewritten && (
                        <s className="mr-1 text-stone-500">
                          {sentence(withoutRewrite(enemy), combat)}
                        </s>
                      )}
                      {sentence(enemy, combat)}
                    </>
                  ) : (
                    <span className="text-stone-600">
                      {t("rewrite.nothing")}
                    </span>
                  )}
                </p>
                {nextRead && (
                  <p
                    data-rewrite-switch
                    className="mt-2 rounded-md border border-red-800/50 bg-red-100 px-2.5 py-1.5 text-sm leading-snug text-red-950"
                  >
                    {t("rewrite.switch", {
                      action: localizeEnemyAbilityName(
                        enemy.definitionId,
                        nextRead.ability.name
                      ),
                      value: nextRead.damage,
                    })}{" "}
                    {enemy.definitionId === "ra_avatar" &&
                      t("rewrite.switchRa")}
                  </p>
                )}
                {isLegible && ability && others.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-1 text-xs">
                    {t("rewrite.also")}
                    {renderEnemyIntentEffects(
                      others,
                      t,
                      combat,
                      enemy,
                      { ...ability, effects: others },
                      resolveEnemyAbilityTarget(combat, enemy, ability)
                    )}
                  </div>
                )}
                {options.length > 0 && (
                  <div className="mt-2.5 grid gap-1.5">
                    {options.flatMap((option) =>
                      (option.targetIds.length > 0
                        ? option.targetIds
                        : [undefined]
                      ).map((targetId) => {
                        const after = markRewrite(
                          combat,
                          enemy.instanceId,
                          option.word,
                          targetId
                        );
                        const changed = after.enemies.find(
                          (e) => e.instanceId === enemy.instanceId
                        )!;
                        const blocked = option.obstacle !== null;
                        // Stumbling weakens whatever the enemy does next.
                        const isLost =
                          !blocked &&
                          option.word !== "VERB" &&
                          getActionAtEndOfTurn(
                            {
                              ...after,
                              player: {
                                ...after.player,
                                inkCurrent:
                                  after.player.inkCurrent - option.cost,
                              },
                            },
                            enemy,
                            relicIds
                          ) !== null;
                        return (
                          <RogueButton
                            key={`${option.word}-${targetId ?? ""}`}
                            type="text"
                            data-rewrite-word={option.word}
                            disabled={blocked || !canAct}
                            onClick={() => {
                              onRewrite(
                                enemy.instanceId,
                                option.word,
                                targetId
                              );
                            }}
                            className={cn(
                              "!flex !h-auto !min-h-11 !w-full !items-center !justify-between !gap-3 !whitespace-normal !rounded-md !border !px-3 !py-2 !text-left !text-sm",
                              blocked
                                ? "!border-stone-500/50 !bg-transparent !bg-none !text-stone-600"
                                : "!border-stone-700/60 !bg-[#fffaf0] !bg-none !text-stone-900 hover:!bg-white",
                              isGuiding &&
                                !blocked &&
                                option.word === "NUMBER" &&
                                "!ring-2 !ring-cyan-600"
                            )}
                          >
                            <span>
                              {blocked && option.obstacle !== "INK" ? (
                                <>
                                  {t(`rewrite.word.${option.word}`)} ·{" "}
                                  {t(`rewrite.obstacle.${option.obstacle}`)}
                                </>
                              ) : (
                                <>→ {sentence(changed, after)}</>
                              )}
                              {option.obstacle === "INK" &&
                                option.cost > combat.player.inkMax && (
                                  <span className="mt-0.5 block text-xs font-semibold">
                                    {t("inkGauge.capacityRequired", {
                                      cost: option.cost,
                                    })}
                                  </span>
                                )}
                              {isLost && (
                                <span className="mt-0.5 block text-xs font-semibold text-red-800">
                                  {t("rewrite.lost")}
                                </span>
                              )}
                            </span>
                            {(!blocked || option.obstacle === "INK") && (
                              <span className="shrink-0 rounded bg-cyan-900 px-2 py-0.5 text-xs font-bold text-cyan-50">
                                {t("rewrite.cost", { count: option.cost })}
                              </span>
                            )}
                          </RogueButton>
                        );
                      })
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </RogueModal>
    </>
  );
}
