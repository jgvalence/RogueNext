"use client";

import { useTranslation } from "react-i18next";
import { GAME_CONSTANTS } from "@/game/constants";
import { buildUpgradedCardDefinition } from "@/game/engine/card-upgrades";
import {
  FIRST_COMBAT_TUTORIAL_STEPS,
  getInkedCardTotalInkCost,
  type FirstCombatTutorialStep,
} from "@/game/engine/first-combat-tutorial";
import type { CardDefinition, CardInstance } from "@/game/schemas/cards";
import type { InkPowerType } from "@/game/schemas/enums";
import {
  localizeCardName,
  localizeInkedDescription,
} from "@/lib/i18n/card-text";
import { usePointerContext, useWideLayout } from "../../_hooks/use-media-query";
import { CombatHelp } from "./combat-help";

interface FirstCombatTutorialOverlayProps {
  step: FirstCombatTutorialStep;
  card: CardInstance | null;
  cardDefs: Map<string, CardDefinition>;
  inkPower: InkPowerType | null;
  enemyName: string;
  /** What the enemy is about to deal, before Block. */
  announcedDamage: number;
  energyMax: number;
  onQuit: () => void;
}

/** Asks for one gesture, then says what it is for. The player makes it for real. */
export function FirstCombatTutorialOverlay({
  step,
  card,
  cardDefs,
  inkPower,
  enemyName,
  announcedDamage,
  energyMax,
  onQuit,
}: FirstCombatTutorialOverlayProps) {
  const { t } = useTranslation();
  const context = usePointerContext();
  // The powers have their own window on a phone, and stay in view on a computer.
  const isWide = useWideLayout();
  const base = card ? cardDefs.get(card.definitionId) : undefined;
  const definition =
    base && card?.upgraded
      ? buildUpgradedCardDefinition(base, card.upgradeBranch ?? "A")
      : base;
  const values = {
    card: definition ? localizeCardName(definition, t) : "",
    enemy: enemyName,
    energy: energyMax,
    damage: announcedDamage,
    announced: `${t("enemyCard.dmg")} ${announcedDamage}`,
    power: inkPower ? t(`inkGauge.powers.${inkPower}.label`) : "",
    ink:
      step === "inkPowers" && inkPower
        ? GAME_CONSTANTS.INK_POWER_COSTS[inkPower]
        : card
          ? getInkedCardTotalInkCost(card, cardDefs)
          : 0,
    effect:
      step === "inkPowers"
        ? t(`inkGauge.powers.${inkPower}.desc`)
        : ((definition && localizeInkedDescription(definition, t)) ?? ""),
  };
  const text = `combat.firstCombatTutorial.steps.${step}`;

  return (
    <CombatHelp
      kicker={t("combat.firstCombatTutorial.kicker", {
        current: FIRST_COMBAT_TUTORIAL_STEPS.indexOf(step) + 1,
        total: FIRST_COMBAT_TUTORIAL_STEPS.length,
      })}
      corner={
        <button type="button" onClick={onQuit}>
          {t("combat.firstCombatTutorial.skip")}
        </button>
      }
      title={t(
        step === "inkPowers" && isWide
          ? `${text}.actionWide`
          : `${text}.action`,
        { ...values, context }
      )}
    >
      {t(`${text}.why`, values)}
    </CombatHelp>
  );
}
