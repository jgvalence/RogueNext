"use client";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { RogueButton } from "@/components/ui/rogue";
import {
  getPhaseTwoHp,
  hasEnteredPhaseTwo,
  hasPhaseGate,
} from "@/game/engine/boss-mechanics/phase-two";
import {
  getChapterGuardianRebindTurn,
  getChapterGuardianUiState,
} from "@/game/engine/chapter-guardian";
import type { CombatState } from "@/game/schemas/combat-state";
import type { EnemyState } from "@/game/schemas/entities";
import { bossGuides } from "@/game/data/boss-guides";
import { getBossPhaseText } from "@/game/data/boss-phase-texts";
import { CENSOR_ID } from "@/game/data/censor";
import { MISBOUND_ID } from "@/game/data/misbound";
import { getCensorUiState } from "@/game/engine/elite-rules/the-censor";
import { localizeEnemyName } from "@/lib/i18n/entity-text";
import {
  buildEnemyStatusMarkers,
  renderEnemyStatusMarkerDetails,
} from "./combat-view-helpers";

/**
 * The Chapter Guardian's bindings are the whole fight: keep their progress in
 * sight, on a phone too, instead of behind a folded panel.
 */
function bindingsSummary(
  enemy: EnemyState,
  turnNumber: number,
  t: TFunction,
  language: string
): string | null {
  const state = getChapterGuardianUiState(enemy);
  if (!state) return null;
  const key = "enemyCard.chapterGuardian";
  if (state.open) {
    return t(`${key}.summaryOpen`, {
      multiplier: state.openChapterDamageMultiplier.toLocaleString(language),
    });
  }
  const bindings = ["martial", "script", "ink"] as const;
  const broken = bindings.filter((binding) => !state[`${binding}Active`]);
  if (state.rebindPending && broken.length === bindings.length) {
    return t(`${key}.summaryRebind`);
  }
  const progress = bindings.map((binding) =>
    state[`${binding}Active`]
      ? t(`${key}.${binding}Compact`, {
          progress: state[`${binding}Progress`],
          threshold: state[`${binding}Threshold`],
        })
      : t(`${key}.${binding}Broken`)
  );
  // What he will undo, and when: the player chooses what to break by it.
  if (state.rebindPending) {
    progress.push(t(`${key}.summaryRebindDue`));
  } else if (broken.length > 0) {
    progress.push(
      t(`${key}.summaryRebindTurn`, {
        turn: getChapterGuardianRebindTurn(turnNumber),
      })
    );
  }
  return t(`${key}.summary`, { progress: progress.join(" · ") });
}

/** They have no phase 2, and what they are doing now is their whole rule. */
const isLastBoss = ({ definitionId }: EnemyState) =>
  definitionId === CENSOR_ID || definitionId === MISBOUND_ID;

/** What phase 2 changed for good, still there once its scene is over. */
function phaseTwoRule(
  { definitionId }: EnemyState,
  t: TFunction,
  language: "fr" | "en"
) {
  const text = getBossPhaseText(definitionId, 2);
  if (!text?.rule) return null;
  return (
    <p>
      <strong>
        {t("combat.phaseScene.badge", { phase: 2 })} · {text.title[language]}
      </strong>
      <br />
      {text.rule[language]}
    </p>
  );
}

/** The Censor has three phases: which one, and what opens the next. */
function censorPhase(combat: CombatState, enemy: EnemyState, t: TFunction) {
  const censor = getCensorUiState(combat, enemy);
  if (!censor) return null;
  const { phase, nextPhaseHp } = censor;
  return (
    <p>
      {t(`enemyCard.censor.phase${phase}`)}
      {nextPhaseHp !== null &&
        ` ${t("enemyCard.censor.nextPhase", { hp: nextPhaseHp })} ${t("combat.phaseGate")}`}
    </p>
  );
}

interface BossMechanicsPanelProps {
  combat: CombatState;
  /** Kills of the account: the rules of a boss never beaten open turn 1. */
  enemyKillCounts?: Record<string, number>;
}

export function BossMechanicsPanel({
  combat,
  enemyKillCounts = {},
}: BossMechanicsPanelProps) {
  const { t, i18n } = useTranslation();
  /** What the player asked for, boss by boss: it wins over the first turn. */
  const [asked, setAsked] = useState<Record<string, boolean>>({});
  const french = i18n.language.startsWith("fr");
  const bosses = combat.enemies.filter(
    (enemy) => enemy.currentHp > 0 && bossGuides[enemy.definitionId]
  );
  if (!bosses.length) return null;
  const show = (enemyId: string, open: boolean) =>
    setAsked({ ...asked, [enemyId]: open });
  return (
    // On a phone the open rule lies over the fight, and moves nothing in it.
    <div className="combat-boss-mechanics relative z-20 w-full shrink-0 space-y-1 text-xs lg:absolute lg:right-4 lg:top-1.5 lg:z-30 lg:w-[min(440px,42%)]">
      {bosses.map((enemy) => (
        <details
          key={enemy.instanceId}
          open={
            asked[enemy.instanceId] ??
            (combat.turnNumber <= 1 && !enemyKillCounts[enemy.definitionId])
          }
          className="rounded-lg border border-amber-300/30 bg-slate-950/95 p-2 text-amber-50 lg:px-2 lg:py-1"
        >
          <summary
            onClick={(event) => {
              event.preventDefault();
              const details = event.currentTarget.parentElement;
              const isOpen = (details as HTMLDetailsElement).open;
              show(enemy.instanceId, !isOpen);
            }}
            className="cursor-pointer font-semibold focus-visible:outline focus-visible:outline-2"
          >
            <span className="boss-rule-title">
              {bindingsSummary(enemy, combat.turnNumber, t, i18n.language) ?? (
                <>
                  {localizeEnemyName(enemy.definitionId, enemy.definitionId)} —{" "}
                  {french ? "Objectif et progression" : "Goal and progress"}
                </>
              )}
            </span>
            {/* A phone held sideways has no line to spare: a small button. */}
            <span className="boss-rule-button">{t("combat.bossRule")}</span>
          </summary>
          <div className="max-h-44 space-y-2 overflow-y-auto py-2 text-sm leading-relaxed lg:max-h-[max(150px,calc(100dvh-495px))]">
            <p>{bossGuides[enemy.definitionId]![french ? "fr" : "en"]}</p>
            {censorPhase(combat, enemy, t)}
            {!isLastBoss(enemy) && !hasEnteredPhaseTwo(enemy) && (
              <p>
                {t("combat.phaseTwoAt", {
                  hp: getPhaseTwoHp(enemy, combat.difficultyLevel),
                })}
                {hasPhaseGate(enemy) && ` ${t("combat.phaseGate")}`}
              </p>
            )}
            {!isLastBoss(enemy) &&
              hasEnteredPhaseTwo(enemy) &&
              phaseTwoRule(enemy, t, french ? "fr" : "en")}
            {combat.enemies.some(
              (other) => !other.isBoss && other.currentHp > 0
            ) && <p>{t("combat.creaturesFallWithBoss")}</p>}
            {/* Opened by itself, it keeps to the rule: it lies over the fight. */}
            {(asked[enemy.instanceId] || isLastBoss(enemy)) &&
              renderEnemyStatusMarkerDetails(
                buildEnemyStatusMarkers(enemy, combat)
              )}
          </div>
          <RogueButton
            onClick={() => show(enemy.instanceId, false)}
            className="!sticky !bottom-0 !ml-auto !block !min-h-11 lg:!hidden"
          >
            {t("combat.gotIt")}
          </RogueButton>
        </details>
      ))}
    </div>
  );
}
