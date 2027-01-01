import { type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { getInkRage } from "@/game/engine/ink-rage";
import {
  getSappedDamage,
  getTurnBonus,
  TURN_BONUSES,
} from "@/game/engine/creature-effects";
import { getStains } from "@/game/engine/ink-gambles";
import { getEliteRule } from "@/game/engine/elite-rules";
import {
  getCensorUiState,
  type CensorUiState,
} from "@/game/engine/elite-rules/the-censor";
import {
  getMisboundUiState,
  type MisboundUiState,
} from "@/game/engine/elite-rules/the-misbound";
import { getLateRule } from "@/game/engine/late-enemies";
import { getOrdinaryRule } from "@/game/engine/ordinary-rules";
import { getPackRule } from "@/game/engine/pack-synergies";
import { getLastingPower, LASTING_POWERS } from "@/game/engine/lasting-powers";
import {
  getStoryDiscount,
  STORY_DISCOUNTS,
} from "@/game/engine/story-discounts";
import type { IncomingDamagePreview } from "@/game/engine/incoming-damage";
import type { CombatState } from "@/game/schemas/combat-state";
import type {
  EnemyAbility,
  BuffInstance,
  PlayerState,
} from "@/game/schemas/entities";
import type { Effect } from "@/game/schemas/effects";
import {
  isCancelledByFullBlock,
  type EffectTarget,
} from "@/game/engine/effects";
import { buffMeta } from "../shared/buff-meta";
import {
  calculateDamage,
  computeDamageFromTargetBlock,
  scaleEnemyDamage,
} from "@/game/engine/damage";
import {
  getBuffsAfterAbility,
  getEnemyIntentAbilityExtraEffects,
  getEnemyIntentRuleExtras,
  getEnemyIntentDamageBonuses,
  getEnemyIntentPendingPhaseExtraEffects,
  getEnemyIntentActiveDamageBonusTotal,
  getEnemyIntentBonusHit,
  getEnemyIntentStrength,
  getTezcatlipocaEchoes,
  type EnemyIntentDamageBonus,
  type EnemyIntentExtraEffect,
} from "@/game/engine/enemy-intent-preview";
import {
  BABA_YAGA_CURSE_THRESHOLDS,
  getBabaYagaPunishmentValues,
  getBabaYagaUiState,
} from "@/game/engine/baba-yaga";
import { getCounterplayStrike } from "@/game/engine/counterplay";
import { getChapterGuardianUiState } from "@/game/engine/chapter-guardian";
import { getFenrirUiState } from "@/game/engine/fenrir";
import {
  getHelQueenDeathCashoutPerBleed,
  getHelQueenDeathWeak,
  getHelQueenLifeBleed,
  getHelQueenUiState,
} from "@/game/engine/hel-queen";
import { getHydraUiState } from "@/game/engine/hydra";
import { getKoscheiUiState } from "@/game/engine/koschei";
import { getMedusaUiState } from "@/game/engine/medusa";
import { getAnansiUiState } from "@/game/engine/anansi-weaver";
import { getCernunnosUiState } from "@/game/engine/cernunnos-shade";
import {
  getDagdaCauldronUiState,
  getDagdaUiState,
} from "@/game/engine/dagda-shadow";
import { getNyarlathotepUiState } from "@/game/engine/nyarlathotep";
import { getOsirisUiState } from "@/game/engine/osiris-judgment";
import { getQuetzalcoatlUiState } from "@/game/engine/quetzalcoatl";
import { getRaUiState } from "@/game/engine/ra-avatar";
import { getShubNestUiState, getShubUiState } from "@/game/engine/shub-spawn";
import { getSoundiataUiState } from "@/game/engine/soundiata-spirit";
import { getAnnouncedAbility } from "@/game/engine/intent-rewrite";
import { resolveEnemyAbilityTarget } from "@/game/engine/enemies";
import { enemyDefinitions, getCardDefinitionById } from "@/game/data";
import { localizeCardName } from "@/lib/i18n/card-text";
import { localizeAllyName, localizeEnemyName } from "@/lib/i18n/entity-text";
import { i18n } from "@/lib/i18n";

export interface StatusMarker {
  key: string;
  colorClass: string;
  compactLabel: string;
  symbolLabel: string;
  detailLabel: string;
  detailText?: string;
  pending?: boolean;
}

function renderCompactStatusMarkers(markers: StatusMarker[]): ReactNode {
  if (markers.length === 0) return null;

  const visible = markers.slice(0, 3);
  const remaining = markers.length - visible.length;

  return (
    <>
      {visible.map((marker) => (
        <span
          key={marker.key}
          className={cn(
            "rounded border border-slate-950/60 px-1 py-0.5 text-[13px] font-bold leading-tight",
            marker.colorClass,
            marker.pending && "border-dashed"
          )}
        >
          {marker.compactLabel}
        </span>
      ))}
      {remaining > 0 && (
        <span className="rounded bg-slate-900/80 px-1 py-0.5 text-[13px] font-bold leading-tight text-slate-200">
          +{remaining}
        </span>
      )}
    </>
  );
}

function renderStatusMarkerSymbols(markers: StatusMarker[]): ReactNode {
  if (markers.length === 0) return null;

  const visible = markers.slice(0, 4);
  const remaining = markers.length - visible.length;

  return (
    <>
      {visible.map((marker) => (
        <span
          key={`${marker.key}-symbol`}
          className={cn(
            "inline-flex h-4 min-w-4 items-center justify-center rounded-full border border-slate-950/70 px-1 text-[9px] font-black leading-none",
            marker.colorClass,
            marker.pending && "border-dashed"
          )}
        >
          {marker.symbolLabel}
        </span>
      ))}
      {remaining > 0 && (
        <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full border border-slate-900/70 bg-slate-900/85 px-1 text-[9px] font-black text-slate-200">
          +{remaining}
        </span>
      )}
    </>
  );
}

function renderStatusMarkerDetails(markers: StatusMarker[]): ReactNode {
  if (markers.length === 0) return null;

  return (
    <div className="space-y-0.5">
      {markers.map((marker) => (
        <p key={`${marker.key}-detail`} className="text-[11px] text-slate-200">
          <span
            className={cn(
              "rounded px-1 py-px font-semibold",
              marker.colorClass
            )}
          >
            {marker.detailLabel}
          </span>
          {marker.detailText ? ` - ${marker.detailText}` : ""}
        </p>
      ))}
    </div>
  );
}

function formatTurnCounter(duration?: number): string | null {
  if (duration === undefined || duration <= 0) return null;
  return `${duration}t`;
}

function usesDurationAsPrimaryCounter(buff: BuffInstance): boolean {
  return (
    buff.type === "WEAK" ||
    buff.type === "VULNERABLE" ||
    buff.type === "STUN" ||
    buff.type === "STUN_IMMUNITY"
  );
}

function formatCompactBuffCounter(buff: BuffInstance): string | null {
  const turnCounter = formatTurnCounter(buff.duration);

  if (usesDurationAsPrimaryCounter(buff)) {
    return turnCounter ?? (buff.stacks > 1 ? `${buff.stacks}` : null);
  }

  if (turnCounter) {
    return `${buff.stacks}/${turnCounter}`;
  }

  return buff.stacks > 1 ? `${buff.stacks}` : null;
}

function formatSymbolBuffCounter(buff: BuffInstance): string {
  if (usesDurationAsPrimaryCounter(buff)) {
    return buff.duration !== undefined && buff.duration > 0
      ? `${buff.duration}`
      : buff.stacks > 1
        ? `${buff.stacks}`
        : "";
  }

  if (buff.duration !== undefined && buff.duration > 0) {
    return `${buff.stacks}/${buff.duration}`;
  }

  return buff.stacks > 1 ? `${buff.stacks}` : "";
}

/** What matters on a small chip: the turns left when stacks change nothing. */
export function formatBuffChipCounter(buff: BuffInstance): string {
  const turns = formatTurnCounter(buff.duration);
  return turns && usesDurationAsPrimaryCounter(buff) ? turns : `${buff.stacks}`;
}

function buildBuffStatusMarker(buff: BuffInstance, key: string): StatusMarker {
  const meta = buffMeta[buff.type];
  const label = meta?.label() ?? buff.type;
  const description = meta?.description(buff.stacks) ?? "";
  const compactCounter = formatCompactBuffCounter(buff);
  const compactLabel = compactCounter ? `${label} ${compactCounter}` : label;
  const symbolCounter = formatSymbolBuffCounter(buff);
  const symbolLabel = `${getBuffSymbol(buff.type)}${symbolCounter}`;
  const durationLabel = formatTurnCounter(buff.duration);
  const detailParts: string[] = [];

  // Weak and Vulnerable do the same whatever their stacks: showing "x5" would
  // promise a stronger effect.
  if (
    buff.stacks > 1 &&
    !(durationLabel && usesDurationAsPrimaryCounter(buff))
  ) {
    detailParts.push(`x${buff.stacks}`);
  }
  if (durationLabel) {
    detailParts.push(`(${durationLabel})`);
  }

  const detailLabel = [label, ...detailParts].join(" ");
  const durationNote =
    buff.duration !== undefined && buff.duration > 0
      ? i18n.t("buff.durationNote", { count: buff.duration })
      : "";

  return {
    key,
    colorClass: meta?.color ?? "bg-slate-700 text-slate-200",
    compactLabel,
    symbolLabel,
    detailLabel,
    detailText: [description, durationNote].filter(Boolean).join(" "),
  };
}

function buildBuffStatusMarkers(buffs: BuffInstance[]): StatusMarker[] {
  return buffs.map((buff, index) =>
    buildBuffStatusMarker(buff, `${buff.type}-${index}`)
  );
}

const CARD_STEP_TOKENS: Record<string, "attack" | "skill" | "ink"> = {
  ATTACK: "attack",
  ATK: "attack",
  SKILL: "skill",
  SKL: "skill",
  INK: "ink",
};

/**
 * Medusa and Anansi patterns come from the engine as English labels
 * ("ATTACK -> SKILL", "ATK + INK"). Translate each step and keep the
 * separator: an arrow means "in this order", a plus means "any order".
 */
export function localizeCardStepPattern(
  label: string,
  variant: "short" | "long",
  t: (key: string) => string
): string {
  return label
    .split(/\s*(->|>|\+)\s*/)
    .map((part) => {
      if (part === "->" || part === ">") return " → ";
      if (part === "+") return " + ";
      const step = CARD_STEP_TOKENS[part.trim().toUpperCase()];
      if (!step) return part;
      return t(
        `enemyCard.cardSteps.${variant === "short" ? `${step}Short` : step}`
      );
    })
    .join("");
}

function buildChapterGuardianStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const guardianState = getChapterGuardianUiState(enemy);
  if (!guardianState) return [];

  const t = i18n.t.bind(i18n);
  const markers: StatusMarker[] = [];
  const brokenBinding = (
    binding: "martial" | "script" | "ink"
  ): StatusMarker => ({
    key: `chapter-guardian-${binding}-broken`,
    colorClass: "bg-emerald-950/85 text-emerald-100",
    compactLabel: t(`enemyCard.chapterGuardian.${binding}Broken`),
    symbolLabel: "✓",
    detailLabel: t(`enemyCard.chapterGuardian.${binding}Label`),
    detailText: t("enemyCard.chapterGuardian.brokenDetail"),
  });

  if (guardianState.open) {
    markers.push({
      key: "chapter-guardian-open",
      colorClass: "bg-emerald-950/85 text-emerald-100",
      compactLabel: t("enemyCard.chapterGuardian.openCompact", {
        multiplier: guardianState.openChapterDamageMultiplier.toLocaleString(
          i18n.language
        ),
      }),
      symbolLabel: "OP",
      detailLabel: t("enemyCard.chapterGuardian.openLabel"),
      detailText: t("enemyCard.chapterGuardian.openDetail", {
        multiplier: guardianState.openChapterDamageMultiplier.toLocaleString(
          i18n.language
        ),
      }),
    });
  }

  if (guardianState.rebindPending) {
    markers.push({
      key: "chapter-guardian-rebind",
      colorClass: "bg-amber-950/85 text-amber-100",
      compactLabel: t("enemyCard.chapterGuardian.rebindCompact"),
      symbolLabel: "RB",
      detailLabel: t("enemyCard.chapterGuardian.rebindLabel"),
      detailText: t("enemyCard.chapterGuardian.rebindDetail"),
    });
  }

  if (guardianState.martialActive) {
    markers.push({
      key: "chapter-guardian-martial",
      colorClass: "bg-rose-950/85 text-rose-100",
      compactLabel: t("enemyCard.chapterGuardian.martialCompact", {
        progress: guardianState.martialProgress,
        threshold: guardianState.martialThreshold,
      }),
      symbolLabel: `A${guardianState.martialProgress}/${guardianState.martialThreshold}`,
      detailLabel: t("enemyCard.chapterGuardian.martialLabel"),
      detailText: t("enemyCard.chapterGuardian.martialDetail", {
        progress: guardianState.martialProgress,
        threshold: guardianState.martialThreshold,
        cap: guardianState.damageCap ?? 0,
        bonus: guardianState.hitBonusPerBinding,
      }),
    });
  } else if (!guardianState.open) {
    markers.push(brokenBinding("martial"));
  }

  if (guardianState.scriptActive) {
    markers.push({
      key: "chapter-guardian-script",
      colorClass: "bg-blue-950/85 text-blue-100",
      compactLabel: t("enemyCard.chapterGuardian.scriptCompact", {
        progress: guardianState.scriptProgress,
        threshold: guardianState.scriptThreshold,
      }),
      symbolLabel: `B${guardianState.scriptProgress}/${guardianState.scriptThreshold}`,
      detailLabel: t("enemyCard.chapterGuardian.scriptLabel"),
      detailText: t("enemyCard.chapterGuardian.scriptDetail", {
        progress: guardianState.scriptProgress,
        threshold: guardianState.scriptThreshold,
        punish: guardianState.scriptPunishBlock,
        bonus: guardianState.hitBonusPerBinding,
      }),
    });
  } else if (!guardianState.open) {
    markers.push(brokenBinding("script"));
  }

  if (guardianState.inkActive) {
    const punishCardDefinition = getCardDefinitionById(
      guardianState.inkPunishCardId
    );
    markers.push({
      key: "chapter-guardian-ink",
      colorClass: "bg-cyan-950/85 text-cyan-100",
      compactLabel: t("enemyCard.chapterGuardian.inkCompact", {
        progress: guardianState.inkProgress,
        threshold: guardianState.inkThreshold,
      }),
      symbolLabel: `I${guardianState.inkProgress}/${guardianState.inkThreshold}`,
      detailLabel: t("enemyCard.chapterGuardian.inkLabel"),
      detailText: t("enemyCard.chapterGuardian.inkDetail", {
        progress: guardianState.inkProgress,
        threshold: guardianState.inkThreshold,
        card: punishCardDefinition
          ? localizeCardName(punishCardDefinition, t as never)
          : guardianState.inkPunishCardId,
        bonus: guardianState.hitBonusPerBinding,
      }),
    });
  } else if (!guardianState.open) {
    markers.push(brokenBinding("ink"));
  }

  return markers;
}

function buildFenrirStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const fenrir = getFenrirUiState(enemy);
  if (!fenrir) return [];

  const t = i18n.t.bind(i18n);
  const detailText =
    fenrir.huntRemaining > 0
      ? t("enemyCard.fenrir.huntDetail", {
          remaining: fenrir.huntRemaining,
          max: fenrir.huntMax,
          bonus: fenrir.damageBonus,
        })
      : t("enemyCard.fenrir.huntBrokenDetail");
  const howlText =
    fenrir.huntRemaining > 0
      ? ` ${t(
          fenrir.phaseTwo
            ? "enemyCard.fenrir.phaseTwoHowlDetail"
            : "enemyCard.fenrir.howlDetail"
        )}`
      : "";

  return [
    {
      key: "fenrir-hunt",
      colorClass:
        fenrir.huntRemaining > 0
          ? "bg-amber-950/85 text-amber-100"
          : "bg-slate-800/90 text-slate-200",
      compactLabel:
        fenrir.huntRemaining > 0
          ? t("enemyCard.fenrir.huntCompact", {
              remaining: fenrir.huntRemaining,
              max: fenrir.huntMax,
            })
          : t("enemyCard.fenrir.huntBrokenCompact"),
      symbolLabel: `H${fenrir.huntRemaining}/${fenrir.huntMax}`,
      detailLabel: t("enemyCard.fenrir.huntLabel"),
      detailText: `${detailText}${howlText}`,
    },
  ];
}

function buildHelQueenStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const hel = getHelQueenUiState(enemy);
  if (!hel) return [];

  const t = i18n.t.bind(i18n);
  const lifeBleed = getHelQueenLifeBleed(enemy);
  const deathWeak = getHelQueenDeathWeak(enemy);
  const isLife = hel.stance === "LIFE";
  const nextStanceLabel = t(
    hel.nextStance === "LIFE"
      ? "enemyCard.helQueen.lifeLabel"
      : "enemyCard.helQueen.deathLabel"
  );

  return [
    {
      key: "hel-queen-stance",
      colorClass: isLife
        ? "bg-emerald-950/85 text-emerald-100"
        : "bg-slate-900/90 text-rose-100",
      compactLabel: t(
        isLife
          ? "enemyCard.helQueen.lifeCompact"
          : "enemyCard.helQueen.deathCompact",
        { turns: hel.turnsUntilSwap }
      ),
      symbolLabel: `${isLife ? "L" : "D"}${hel.turnsUntilSwap}`,
      detailLabel: isLife
        ? t("enemyCard.helQueen.lifeLabel")
        : t("enemyCard.helQueen.deathLabel"),
      detailText: isLife
        ? t("enemyCard.helQueen.lifeDetail", {
            bleed: lifeBleed.stacks,
            next: nextStanceLabel,
            turns: hel.turnsUntilSwap,
          })
        : t(
            deathWeak.stacks > 0
              ? "enemyCard.helQueen.deathPhaseTwoDetail"
              : "enemyCard.helQueen.deathDetail",
            {
              weak: deathWeak.stacks,
              perBleed: getHelQueenDeathCashoutPerBleed(enemy),
              next: nextStanceLabel,
              turns: hel.turnsUntilSwap,
            }
          ),
    },
  ];
}

function getBabaYagaFaceLabelKey(face: string): string {
  switch (face) {
    case "BONES":
      return "enemyCard.babaYaga.bonesLabel";
    case "HEARTH":
      return "enemyCard.babaYaga.hearthLabel";
    case "CURSE":
      return "enemyCard.babaYaga.curseLabel";
    default:
      return "enemyCard.babaYaga.teethLabel";
  }
}

function buildBabaYagaStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const babaYaga = getBabaYagaUiState(enemy);
  if (!babaYaga) return [];

  const t = i18n.t.bind(i18n);
  const nextFaceLabel = t(getBabaYagaFaceLabelKey(babaYaga.nextFace));
  const punish = getBabaYagaPunishmentValues(babaYaga.phaseTwo);

  switch (babaYaga.face) {
    case "TEETH":
      return [
        {
          key: "baba-yaga-teeth",
          colorClass: "bg-amber-950/85 text-amber-100",
          compactLabel: t("enemyCard.babaYaga.teethCompact", {
            progress: babaYaga.attackProgress,
            threshold: babaYaga.attackThreshold,
          }),
          symbolLabel: `T${babaYaga.attackProgress}/${babaYaga.attackThreshold}`,
          detailLabel: t("enemyCard.babaYaga.teethLabel"),
          detailText: t("enemyCard.babaYaga.teethDetail", {
            progress: babaYaga.attackProgress,
            threshold: babaYaga.attackThreshold,
            punish: punish.strength,
            next: nextFaceLabel,
            turns: babaYaga.turnsUntilRotate,
          }),
        },
      ];
    case "BONES":
      return [
        {
          key: "baba-yaga-bones",
          colorClass: "bg-stone-900/90 text-stone-100",
          compactLabel: t("enemyCard.babaYaga.bonesCompact", {
            progress: babaYaga.blockProgress,
            threshold: babaYaga.blockThreshold,
          }),
          symbolLabel: `B${babaYaga.blockProgress}/${babaYaga.blockThreshold}`,
          detailLabel: t("enemyCard.babaYaga.bonesLabel"),
          detailText: t("enemyCard.babaYaga.bonesDetail", {
            progress: babaYaga.blockProgress,
            threshold: babaYaga.blockThreshold,
            punish: punish.block,
            next: nextFaceLabel,
            turns: babaYaga.turnsUntilRotate,
          }),
        },
      ];
    case "HEARTH":
      return [
        {
          key: "baba-yaga-hearth",
          colorClass: "bg-cyan-950/85 text-cyan-100",
          compactLabel: t("enemyCard.babaYaga.hearthCompact", {
            progress: babaYaga.inkProgress,
            threshold: babaYaga.inkThreshold,
          }),
          symbolLabel: `H${babaYaga.inkProgress}/${babaYaga.inkThreshold}`,
          detailLabel: t("enemyCard.babaYaga.hearthLabel"),
          detailText: t("enemyCard.babaYaga.hearthDetail", {
            progress: babaYaga.inkProgress,
            threshold: babaYaga.inkThreshold,
            punish: punish.hearthFreeze,
            next: nextFaceLabel,
            turns: babaYaga.turnsUntilRotate,
          }),
        },
      ];
    case "CURSE":
      return [
        {
          key: "baba-yaga-curse",
          colorClass: "bg-purple-950/85 text-purple-100",
          compactLabel: t("enemyCard.babaYaga.curseCompact", {
            progress: babaYaga.curseSatisfiedCount,
            threshold: babaYaga.curseRequirementCount,
          }),
          symbolLabel: `C${babaYaga.curseSatisfiedCount}/${babaYaga.curseRequirementCount}`,
          detailLabel: t("enemyCard.babaYaga.curseLabel"),
          detailText: t("enemyCard.babaYaga.curseDetail", {
            attacks: babaYaga.attackProgress,
            block: babaYaga.blockProgress,
            ink: babaYaga.inkProgress,
            attackThreshold: BABA_YAGA_CURSE_THRESHOLDS.attack,
            blockThreshold: BABA_YAGA_CURSE_THRESHOLDS.block,
            inkThreshold: BABA_YAGA_CURSE_THRESHOLDS.ink,
            freeze: punish.curseFreeze,
            cost: punish.curseCardCostIncrease,
            next: nextFaceLabel,
            turns: babaYaga.turnsUntilRotate,
          }),
        },
      ];
    default:
      return [];
  }
}

function buildKoscheiStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const koschei = getKoscheiUiState(enemy);
  if (!koschei) return [];

  const t = i18n.t.bind(i18n);

  if (koschei.mortal) {
    return [
      {
        key: "koschei-mortal",
        colorClass: "bg-emerald-950/85 text-emerald-100",
        compactLabel: t("enemyCard.koschei.mortalCompact"),
        symbolLabel: "MO",
        detailLabel: t("enemyCard.koschei.mortalLabel"),
        detailText: t("enemyCard.koschei.mortalDetail"),
      },
    ];
  }

  const vesselLabel = koschei.currentVesselId
    ? localizeEnemyName(
        koschei.currentVesselId,
        formatIntentFallbackLabel(koschei.currentVesselId)
      )
    : t("enemyCard.koschei.hiddenDeathLabel");
  const broken =
    koschei.stage === "CHEST" ? 0 : koschei.stage === "EGG" ? 1 : 2;
  // The phase 2 reseal never applies to the needle (advanceKoscheiVesselState).
  const detailText = koschei.resealPending
    ? t("enemyCard.koschei.resealDetail", { vessel: vesselLabel })
    : koschei.phaseTwo && !koschei.resealUsed && koschei.stage !== "NEEDLE"
      ? t("enemyCard.koschei.stagePhaseTwoDetail", {
          vessel: vesselLabel,
          broken,
        })
      : t("enemyCard.koschei.stageDetail", { vessel: vesselLabel, broken });
  const symbolStage =
    koschei.stage === "CHEST" ? "C" : koschei.stage === "EGG" ? "E" : "N";

  return [
    {
      key: "koschei-immortal",
      colorClass: "bg-slate-900/90 text-amber-100",
      compactLabel: t("enemyCard.koschei.immortalCompact", { broken }),
      symbolLabel: `I${symbolStage}`,
      detailLabel: t("enemyCard.koschei.immortalLabel"),
      detailText,
    },
  ];
}

const TEZCATLIPOCA = enemyDefinitions.find(
  (definition) => definition.id === "tezcatlipoca_echo"
);

function buildTezcatlipocaStatusMarkers(
  enemy: CombatState["enemies"][number],
  combat: CombatState | undefined
): StatusMarker[] {
  if (!combat || enemy.definitionId !== TEZCATLIPOCA?.id) return [];

  const t = i18n.t.bind(i18n);
  // The same figure as on the intent: what the next action really deals.
  const ability = getAnnouncedAbility(enemy, TEZCATLIPOCA);
  const echoes = getTezcatlipocaEchoes(
    combat,
    enemy,
    ability,
    ability && resolveEnemyAbilityTarget(combat, enemy, ability)
  );

  return echoes.map((slot, index) => {
    const inkBurnCount = Math.max(1, Math.ceil(slot.value / 4));
    const costTax = slot.value >= 10 ? 2 : 1;
    const compactLabel =
      slot.family === "ATTACK"
        ? t("enemyCard.tezcatlipoca.attackCompact", { value: slot.value })
        : slot.family === "BLOCK"
          ? t("enemyCard.tezcatlipoca.blockCompact", { value: slot.value })
          : slot.family === "INK"
            ? t("enemyCard.tezcatlipoca.inkCompact", { value: inkBurnCount })
            : t("enemyCard.tezcatlipoca.hexCompact", { value: costTax });
    const colorClass =
      slot.family === "ATTACK"
        ? "bg-red-950/85 text-red-100"
        : slot.family === "BLOCK"
          ? "bg-blue-950/85 text-blue-100"
          : slot.family === "INK"
            ? "bg-cyan-950/85 text-cyan-100"
            : "bg-stone-900/90 text-stone-100";
    const detailText =
      slot.family === "ATTACK"
        ? t("enemyCard.tezcatlipoca.attackDetail", { value: slot.value })
        : slot.family === "BLOCK"
          ? t("enemyCard.tezcatlipoca.blockDetail", { value: slot.value })
          : slot.family === "INK"
            ? t("enemyCard.tezcatlipoca.inkDetail", { value: inkBurnCount })
            : t("enemyCard.tezcatlipoca.hexDetail", { value: costTax });

    return {
      key: `tezcatlipoca-slot-${index}`,
      colorClass,
      compactLabel,
      symbolLabel: `M${index + 1}`,
      detailLabel: t("enemyCard.tezcatlipoca.mirrorLabel"),
      detailText,
    };
  });
}

function buildRaStatusMarkers(
  enemy: CombatState["enemies"][number],
  context?: CombatState
): StatusMarker[] {
  const ra = getRaUiState(enemy);
  if (!ra) return [];

  const t = i18n.t.bind(i18n);
  // Ending the turn with Ink would fill the sun: Judgment lands this round.
  const judgmentImminent =
    !ra.judgmentReady &&
    ra.charge + ra.chargePerTurn >= ra.chargeMax &&
    context?.player.inkCurrent !== 0;
  const markers: StatusMarker[] = [
    {
      key: "ra-sun",
      colorClass: ra.judgmentReady
        ? "bg-amber-950/85 text-amber-100"
        : "bg-orange-950/85 text-orange-100",
      compactLabel: t(
        ra.judgmentReady
          ? "enemyCard.ra.sunReadyCompact"
          : judgmentImminent
            ? "enemyCard.ra.sunImminentCompact"
            : "enemyCard.ra.sunCompact",
        { charge: ra.charge, max: ra.chargeMax }
      ),
      symbolLabel: `S${ra.charge}`,
      detailLabel: t("enemyCard.ra.sunLabel"),
      detailText: ra.judgmentReady
        ? t("enemyCard.ra.sunReadyDetail", {
            bonus: ra.judgmentBonusDamage,
          })
        : t(
            judgmentImminent
              ? "enemyCard.ra.sunImminentDetail"
              : "enemyCard.ra.sunDetail",
            {
              charge: ra.charge,
              max: ra.chargeMax,
              value: ra.chargePerTurn,
              bonus: ra.judgmentBonusDamage,
            }
          ),
    },
  ];

  if (ra.canEclipse) {
    markers.push({
      key: "ra-eclipse",
      colorClass: "bg-slate-900/90 text-slate-100",
      compactLabel: t("enemyCard.ra.eclipseCompact"),
      symbolLabel: "EC",
      detailLabel: t("enemyCard.ra.eclipseLabel"),
      detailText: t("enemyCard.ra.eclipseDetail"),
    });
  }

  return markers;
}

function buildOsirisStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const osiris = getOsirisUiState(enemy);
  if (!osiris) return [];

  const t = i18n.t.bind(i18n);
  const markers: StatusMarker[] = [
    {
      key: "osiris-scales",
      colorClass:
        osiris.verdict === "ATTACK"
          ? "bg-rose-950/85 text-rose-100"
          : osiris.verdict === "BLOCK"
            ? "bg-blue-950/85 text-blue-100"
            : "bg-stone-900/90 text-stone-100",
      compactLabel: t("enemyCard.osiris.scalesCompact", {
        damage: osiris.damageDealt,
        block: osiris.blockGained,
      }),
      symbolLabel: `M${osiris.damageDealt}/${osiris.blockGained}`,
      detailLabel: t("enemyCard.osiris.scalesLabel"),
      detailText:
        osiris.verdict === "ATTACK"
          ? t("enemyCard.osiris.attackVerdictDetail", {
              damage: osiris.damageDealt,
              block: osiris.blockGained,
              bonus: osiris.damageBonus,
              weak: osiris.weakValue,
            })
          : osiris.verdict === "BLOCK"
            ? t("enemyCard.osiris.blockVerdictDetail", {
                damage: osiris.damageDealt,
                block: osiris.blockGained,
                bonus: osiris.blockBonus,
                vulnerable: osiris.vulnerableValue,
              })
            : t("enemyCard.osiris.balancedDetail", {
                damage: osiris.damageDealt,
                block: osiris.blockGained,
                threshold: osiris.threshold,
              }),
    },
  ];

  if (osiris.verdict !== "BALANCED") {
    markers.push({
      key: "osiris-verdict",
      colorClass:
        osiris.verdict === "ATTACK"
          ? "bg-rose-950/85 text-rose-100"
          : "bg-blue-950/85 text-blue-100",
      compactLabel:
        osiris.verdict === "ATTACK"
          ? t("enemyCard.osiris.attackVerdictCompact")
          : t("enemyCard.osiris.blockVerdictCompact"),
      symbolLabel: osiris.verdict === "ATTACK" ? "VA" : "VB",
      detailLabel:
        osiris.verdict === "ATTACK"
          ? t("enemyCard.osiris.attackVerdictLabel")
          : t("enemyCard.osiris.blockVerdictLabel"),
      detailText:
        osiris.verdict === "ATTACK"
          ? t("enemyCard.osiris.attackVerdictShort", {
              bonus: osiris.damageBonus,
              weak: osiris.weakValue,
            })
          : t("enemyCard.osiris.blockVerdictShort", {
              bonus: osiris.blockBonus,
              vulnerable: osiris.vulnerableValue,
            }),
    });
  }

  return markers;
}

function getDagdaBrewName(
  brewType: "FEAST" | "FAMINE",
  t: (key: string) => string
): string {
  return t(
    brewType === "FEAST"
      ? "enemyCard.dagda.feastName"
      : "enemyCard.dagda.famineName"
  );
}

function buildDagdaStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const dagda = getDagdaUiState(enemy);
  if (dagda) {
    const t = i18n.t.bind(i18n);
    if (!dagda.cauldronPresent) {
      return [
        {
          key: "dagda-cauldron-down",
          colorClass: "bg-stone-900/90 text-stone-100",
          compactLabel: t("enemyCard.dagda.cauldronDownCompact"),
          symbolLabel: "CD",
          detailLabel: t("enemyCard.dagda.cauldronDownLabel"),
          detailText: t("enemyCard.dagda.cauldronDownDetail"),
        },
      ];
    }

    const famineCards = dagda.famineCardIds
      .map((cardId) => getLocalizedIntentCardName(cardId, t))
      .join(", ");
    const phaseTwoText = dagda.phaseTwo
      ? ` ${t("enemyCard.dagda.phaseTwoBrewDetail")}`
      : "";
    return [
      {
        key: "dagda-brew",
        colorClass:
          dagda.brewType === "FEAST"
            ? "bg-emerald-950/85 text-emerald-100"
            : "bg-stone-900/90 text-amber-100",
        compactLabel: t("enemyCard.dagda.brewCompact", {
          brew: getDagdaBrewName(dagda.brewType, t),
          progress: dagda.progress,
          length: dagda.length,
        }),
        symbolLabel: `${dagda.brewType === "FEAST" ? "F" : "M"}${dagda.progress}`,
        detailLabel: t("enemyCard.dagda.brewLabel"),
        detailText: `${
          dagda.brewType === "FEAST"
            ? t("enemyCard.dagda.feastDetail", {
                progress: dagda.progress,
                length: dagda.length,
                heal: dagda.feastHeal,
                strength: dagda.feastStrength,
              })
            : t("enemyCard.dagda.famineDetail", {
                progress: dagda.progress,
                length: dagda.length,
                cards: famineCards,
                weak: dagda.famineWeak,
                duration: dagda.famineWeakDuration,
              })
        }${phaseTwoText}`,
      },
    ];
  }

  const cauldron = getDagdaCauldronUiState(enemy);
  if (!cauldron) return [];

  const t = i18n.t.bind(i18n);
  return [
    {
      key: "dagda-cauldron",
      colorClass:
        cauldron.brewType === "FEAST"
          ? "bg-emerald-950/85 text-emerald-100"
          : "bg-stone-900/90 text-amber-100",
      compactLabel: t("enemyCard.dagda.brewCompact", {
        brew: getDagdaBrewName(cauldron.brewType, t),
        progress: cauldron.progress,
        length: cauldron.length,
      }),
      symbolLabel: `${cauldron.brewType === "FEAST" ? "F" : "M"}${cauldron.progress}`,
      detailLabel: t("enemyCard.dagda.cauldronLabel"),
      detailText: t("enemyCard.dagda.cauldronDetail", {
        brew: getDagdaBrewName(cauldron.brewType, t),
        progress: cauldron.progress,
        length: cauldron.length,
        maxLoss: cauldron.maxLossPerCard,
      }),
    },
  ];
}

function buildCernunnosStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const cernunnos = getCernunnosUiState(enemy);
  if (!cernunnos) return [];

  const t = i18n.t.bind(i18n);
  if (cernunnos.exposed) {
    return [
      {
        key: "cernunnos-exposed",
        colorClass: "bg-emerald-950/85 text-emerald-100",
        compactLabel: t("enemyCard.cernunnos.exposedCompact"),
        symbolLabel: "EX",
        detailLabel: t("enemyCard.cernunnos.exposedLabel"),
        detailText: t("enemyCard.cernunnos.exposedDetail", {
          bonus: Math.round((cernunnos.exposedDamageMultiplier - 1) * 100),
          regrow: cernunnos.regrowPerTurn,
        }),
      },
    ];
  }

  return [
    {
      key: "cernunnos-crown",
      colorClass: "bg-amber-950/85 text-amber-100",
      compactLabel: t("enemyCard.cernunnos.crownCompact", {
        layers: cernunnos.antlerLayers,
        max: cernunnos.maxAntlerLayers,
      }),
      symbolLabel: `C${cernunnos.antlerLayers}`,
      detailLabel: t("enemyCard.cernunnos.crownLabel"),
      detailText: t("enemyCard.cernunnos.crownDetail", {
        layers: cernunnos.antlerLayers,
        max: cernunnos.maxAntlerLayers,
        cap: cernunnos.damageCap,
        wrath: cernunnos.ancientWrathBonus,
        perLayer: cernunnos.ancientWrathPerLayer,
        regrow: cernunnos.regrowPerTurn,
      }),
    },
  ];
}

function buildNyarlathotepStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const nyarl = getNyarlathotepUiState(enemy);
  if (!nyarl) return [];

  const t = i18n.t.bind(i18n);
  return nyarl.prophecies.map((prophecy, index) => {
    const cardName = getLocalizedIntentCardName(prophecy.cardId, t);
    const detailText =
      prophecy.omen === "DRAW"
        ? t("enemyCard.nyarlathotep.drawDetail", { card: cardName })
        : prophecy.omen === "INK"
          ? t("enemyCard.nyarlathotep.inkDetail", { card: cardName })
          : prophecy.omen === "ATTACK"
            ? t("enemyCard.nyarlathotep.attackDetail", { card: cardName })
            : t("enemyCard.nyarlathotep.skillDetail", { card: cardName });

    const omenShort = t(`enemyCard.nyarlathotep.omenShort.${prophecy.omen}`);
    return {
      key: `nyarl-prophecy-${index}`,
      colorClass: prophecy.consumed
        ? "bg-stone-900/90 text-stone-100"
        : "bg-violet-950/85 text-violet-100",
      compactLabel: prophecy.consumed
        ? t("enemyCard.nyarlathotep.freeCompact", { omen: omenShort })
        : t("enemyCard.nyarlathotep.tabooCompact", { omen: omenShort }),
      symbolLabel: prophecy.consumed
        ? `X${prophecy.compactLabel[0]}`
        : `O${prophecy.compactLabel[0]}`,
      detailLabel: prophecy.consumed
        ? t("enemyCard.nyarlathotep.spentLabel")
        : t("enemyCard.nyarlathotep.prophecyLabel"),
      detailText: prophecy.consumed
        ? t("enemyCard.nyarlathotep.spentDetail", {
            omen: t(`enemyCard.nyarlathotep.omen.${prophecy.omen}`),
            card: cardName,
          })
        : nyarl.phaseTwo && index === 1
          ? `${detailText} ${t("enemyCard.nyarlathotep.phaseTwoDetail")}`
          : detailText,
    };
  });
}

function buildShubStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const shub = getShubUiState(enemy);
  if (!shub) return [];

  const t = i18n.t.bind(i18n);
  return [
    {
      key: "shub-brood",
      colorClass: "bg-lime-950/85 text-lime-100",
      compactLabel: t("enemyCard.shub.broodCompact", {
        count: shub.nestCount,
        max: shub.maxNests,
      }),
      symbolLabel: `B${shub.nestCount}`,
      detailLabel: t("enemyCard.shub.broodLabel"),
      detailText:
        shub.nestCount > 0
          ? t("enemyCard.shub.broodDetail", {
              count: shub.nestCount,
              max: shub.maxNests,
              timer: shub.nextHatch,
              heal: shub.consumeHeal,
              poison: shub.consumePoison,
            })
          : t("enemyCard.shub.broodEmptyDetail", {
              max: shub.maxNests,
              heal: shub.consumeHeal,
              poison: shub.consumePoison,
            }),
    },
  ];
}

function buildShubNestStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const nest = getShubNestUiState(enemy);
  if (!nest) return [];

  const t = i18n.t.bind(i18n);
  return [
    {
      key: "shub-nest-hatch",
      colorClass: "bg-emerald-950/85 text-emerald-100",
      compactLabel: t("enemyCard.shub.hatchCompact", { timer: nest.timer }),
      symbolLabel: `H${nest.timer}`,
      detailLabel: t("enemyCard.shub.nestLabel"),
      detailText: t("enemyCard.shub.nestDetail", {
        timer: nest.timer,
        max: nest.maxTimer,
      }),
    },
  ];
}

function buildSoundiataStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const soundiata = getSoundiataUiState(enemy);
  if (!soundiata) return [];

  const t = i18n.t.bind(i18n);
  return soundiata.verses.map((verse, index) => {
    const colorClass =
      verse.chapter === "RALLY"
        ? "bg-red-950/85 text-red-100"
        : verse.chapter === "SHIELD"
          ? "bg-blue-950/85 text-blue-100"
          : "bg-amber-950/85 text-amber-100";
    const verseParams = {
      progress: verse.progress,
      length: verse.length,
      value: verse.value,
      interrupt: verse.interruptProgress,
      threshold: verse.interruptThreshold,
      remaining: Math.max(
        0,
        verse.interruptThreshold - verse.interruptProgress
      ),
    };
    const chapterName = t(`enemyCard.soundiata.chapter.${verse.chapter}`);
    const isInterrupted = verseParams.remaining === 0;
    const detailText = isInterrupted
      ? t("enemyCard.soundiata.interruptedDetail", { chapter: chapterName })
      : verse.chapter === "RALLY"
        ? t("enemyCard.soundiata.rallyDetail", verseParams)
        : verse.chapter === "SHIELD"
          ? t("enemyCard.soundiata.shieldDetail", verseParams)
          : t("enemyCard.soundiata.warDetail", verseParams);

    return {
      key: `soundiata-verse-${index}`,
      colorClass,
      compactLabel: isInterrupted
        ? t("enemyCard.soundiata.interruptedCompact", { chapter: chapterName })
        : t("enemyCard.soundiata.verseCompact", {
            chapter: chapterName,
            interrupt: verse.interruptProgress,
            threshold: verse.interruptThreshold,
          }),
      symbolLabel: `${verse.chapter[0]}${verse.progress}`,
      detailLabel: t("enemyCard.soundiata.verseLabel"),
      detailText:
        soundiata.phaseTwo && index === 1
          ? `${detailText} ${t("enemyCard.soundiata.phaseTwoDetail")}`
          : detailText,
    };
  });
}

function buildAnansiStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const anansi = getAnansiUiState(enemy);
  if (!anansi) return [];

  const t = i18n.t.bind(i18n);
  const markers: StatusMarker[] = [];

  if (anansi.stalled) {
    markers.push({
      key: "anansi-stalled",
      colorClass: "bg-stone-900/90 text-stone-100",
      compactLabel: t("enemyCard.anansi.stalledCompact"),
      symbolLabel: "LS",
      detailLabel: t("enemyCard.anansi.stalledLabel"),
      detailText: t("enemyCard.anansi.stalledDetail"),
    });
  }

  markers.push({
    key: "anansi-loom",
    colorClass: "bg-purple-950/85 text-purple-100",
    compactLabel: t("enemyCard.anansi.loomCompact", {
      pattern: localizeCardStepPattern(anansi.compactLabel, "short", t),
      progress: anansi.progress,
      length: anansi.length,
    }),
    symbolLabel: `L${anansi.progress}`,
    detailLabel: t("enemyCard.anansi.loomLabel"),
    detailText: anansi.phaseTwo
      ? t("enemyCard.anansi.loomPhaseTwoDetail", {
          pattern: localizeCardStepPattern(anansi.patternLabel, "long", t),
          progress: anansi.progress,
          length: anansi.length,
        })
      : t("enemyCard.anansi.loomDetail", {
          pattern: localizeCardStepPattern(anansi.patternLabel, "long", t),
          progress: anansi.progress,
          length: anansi.length,
        }),
  });

  if (anansi.webbedCount > 0) {
    markers.push({
      key: "anansi-webbed",
      colorClass: "bg-amber-950/85 text-amber-100",
      compactLabel: t("enemyCard.anansi.webbedCompact", {
        count: anansi.webbedCount,
      }),
      symbolLabel: `W${anansi.webbedCount}`,
      detailLabel: t("enemyCard.anansi.webbedLabel"),
      detailText: t("enemyCard.anansi.webbedDetail", {
        count: anansi.webbedCount,
      }),
    });
  }

  return markers;
}

function buildQuetzalcoatlStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const quetzalcoatl = getQuetzalcoatlUiState(enemy);
  if (!quetzalcoatl) return [];

  const t = i18n.t.bind(i18n);
  const markers: StatusMarker[] = [];

  if (quetzalcoatl.stance === "AIRBORNE") {
    markers.push({
      key: "quetzalcoatl-airborne",
      colorClass: "bg-sky-950/85 text-sky-100",
      compactLabel: t("enemyCard.quetzalcoatl.airborneCompact"),
      symbolLabel: "AIR",
      detailLabel: t("enemyCard.quetzalcoatl.airborneLabel"),
      detailText: t("enemyCard.quetzalcoatl.airborneDetail", {
        cap: quetzalcoatl.airborneDamageCap,
      }),
    });
    markers.push({
      key: "quetzalcoatl-counter",
      colorClass: "bg-amber-950/85 text-amber-100",
      compactLabel: t("enemyCard.quetzalcoatl.counterCompact", {
        hits: quetzalcoatl.hits,
        threshold: quetzalcoatl.knockdownThreshold,
      }),
      symbolLabel: `D${quetzalcoatl.hits}`,
      detailLabel: t("enemyCard.quetzalcoatl.counterLabel"),
      detailText: quetzalcoatl.phaseTwo
        ? t("enemyCard.quetzalcoatl.counterPhaseTwoDetail", {
            hits: quetzalcoatl.hits,
            threshold: quetzalcoatl.knockdownThreshold,
            bleed: quetzalcoatl.missBleed,
          })
        : t("enemyCard.quetzalcoatl.counterDetail", {
            hits: quetzalcoatl.hits,
            threshold: quetzalcoatl.knockdownThreshold,
          }),
    });
    return markers;
  }

  const groundedBonus = Math.round(
    (quetzalcoatl.groundedDamageMultiplier - 1) * 100
  );
  markers.push({
    key: "quetzalcoatl-grounded",
    colorClass: "bg-emerald-950/85 text-emerald-100",
    compactLabel: t("enemyCard.quetzalcoatl.groundedCompact", {
      bonus: groundedBonus,
    }),
    symbolLabel: "GRD",
    detailLabel: t("enemyCard.quetzalcoatl.groundedLabel"),
    detailText: t("enemyCard.quetzalcoatl.groundedDetail", {
      bonus: groundedBonus,
    }),
  });

  return markers;
}

function buildMedusaStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const medusa = getMedusaUiState(enemy);
  if (!medusa) return [];

  const t = i18n.t.bind(i18n);

  return medusa.patterns.map((pattern, index) => ({
    key: `medusa-gaze-${index}`,
    colorClass:
      index === 0
        ? "bg-violet-950/85 text-violet-100"
        : "bg-stone-900/90 text-stone-100",
    compactLabel: t("enemyCard.medusa.gazeCompact", {
      pattern: localizeCardStepPattern(pattern.compactLabel, "short", t),
      progress: pattern.progress,
      length: pattern.length,
    }),
    symbolLabel: `G${index + 1}`,
    detailLabel: t("enemyCard.medusa.gazeLabel"),
    detailText: t("enemyCard.medusa.gazeDetail", {
      pattern: localizeCardStepPattern(pattern.label, "long", t),
      progress: pattern.progress,
      length: pattern.length,
      petrify: medusa.petrifyCostBonus,
    }),
  }));
}

function buildHydraStatusMarkers(
  enemy: CombatState["enemies"][number]
): StatusMarker[] {
  const hydra = getHydraUiState(enemy);
  if (!hydra) return [];

  const t = i18n.t.bind(i18n);
  const markers: StatusMarker[] = [
    {
      key: "hydra-heads",
      colorClass: "bg-emerald-950/85 text-emerald-100",
      compactLabel: t("enemyCard.hydra.headsCompact", {
        alive: hydra.aliveHeads,
        total: hydra.totalHeads,
      }),
      symbolLabel: `H${hydra.aliveHeads}`,
      detailLabel: t("enemyCard.hydra.headsLabel"),
      detailText: t("enemyCard.hydra.headsDetail", {
        alive: hydra.aliveHeads,
        total: hydra.totalHeads,
      }),
    },
  ];

  if (hydra.pendingHeads > 0) {
    markers.push({
      key: "hydra-regrow",
      colorClass: "bg-cyan-950/85 text-cyan-100",
      compactLabel: t("enemyCard.hydra.regrowCompact", {
        count: hydra.pendingHeads,
      }),
      symbolLabel: `R${hydra.pendingHeads}`,
      detailLabel: t("enemyCard.hydra.regrowLabel"),
      detailText: t("enemyCard.hydra.regrowDetail", {
        count: hydra.pendingHeads,
      }),
    });
  }

  if (hydra.cauterizedHeads > 0) {
    markers.push({
      key: "hydra-cauterized",
      colorClass: "bg-amber-950/85 text-amber-100",
      compactLabel: t("enemyCard.hydra.cauterizedCompact", {
        count: hydra.cauterizedHeads,
      }),
      symbolLabel: `S${hydra.cauterizedHeads}`,
      detailLabel: t("enemyCard.hydra.cauterizedLabel"),
      detailText: t("enemyCard.hydra.cauterizedDetail", {
        count: hydra.cauterizedHeads,
      }),
    });
  }

  return markers;
}

function buildPlayerDisruptionMarkers(
  disruption:
    | CombatState["playerDisruption"]
    | CombatState["nextPlayerDisruption"]
    | undefined,
  scope: "current" | "next"
): StatusMarker[] {
  if (!disruption) return [];

  const pending = scope === "next";
  const prefix = pending ? ">" : "";
  const inWords = (key: string, value: number) => {
    const label = i18n.t(`enemyCard.${key}`, { value });
    return pending ? i18n.t("combat.nextTurnBadge", { label }) : label;
  };
  const markers: StatusMarker[] = [];

  if ((disruption.extraCardCost ?? 0) > 0) {
    const value = disruption.extraCardCost;
    markers.push({
      key: `${scope}-extra-card-cost`,
      colorClass: pending
        ? "bg-amber-950/85 text-amber-200"
        : "bg-amber-900/85 text-amber-100",
      compactLabel: inWords("cardCostUp", value),
      symbolLabel: `${prefix}+${value}C`,
      detailLabel: pending
        ? i18n.t("reward.effect.increaseCardCostNextTurn", { value })
        : i18n.t("reward.effect.increaseCardCostThisTurn", { value }),
      pending,
    });
  }

  if ((disruption.drawPenalty ?? 0) > 0) {
    const value = disruption.drawPenalty;
    markers.push({
      key: `${scope}-draw-penalty`,
      colorClass: pending
        ? "bg-slate-800/90 text-slate-200"
        : "bg-slate-700 text-slate-100",
      compactLabel: inWords("drawDown", value),
      symbolLabel: `${prefix}-${value}D`,
      detailLabel: pending
        ? i18n.t("reward.effect.reduceDrawNextTurn", { value })
        : i18n.t("reward.effect.reduceDrawThisTurn", { value }),
      pending,
    });
  }

  if (!pending && (disruption.drawsToDiscardRemaining ?? 0) > 0) {
    markers.push({
      key: `${scope}-draw-to-discard`,
      colorClass: "bg-purple-900/85 text-purple-100",
      compactLabel: i18n.t("enemyCard.nextDrawDiscard"),
      symbolLabel: "D>",
      detailLabel: i18n.t("reward.effect.nextDrawToDiscardThisTurn"),
    });
  }

  if (!pending && (disruption.disabledInkPowers ?? []).length > 0) {
    markers.push(buildInkLockedMarker());
  }

  return markers;
}

export function renderCompactBuffs(buffs: BuffInstance[]): ReactNode {
  return renderCompactStatusMarkers(buildBuffStatusMarkers(buffs));
}

export function renderBuffSymbols(buffs: BuffInstance[]): ReactNode {
  return renderStatusMarkerSymbols(buildBuffStatusMarkers(buffs));
}

function getBuffSymbol(buffType: string): string {
  switch (buffType) {
    case "POISON":
      return "\u2620";
    case "WEAK":
      return "\u2304";
    case "VULNERABLE":
      return "\u25C9";
    case "STUN":
      return "Z";
    case "STUN_IMMUNITY":
      return "R";
    case "STRENGTH":
      return "\u2694";
    case "FOCUS":
      return "\u2726";
    case "THORNS":
      return "\u2736";
    case "BLEED":
      return "\uD83E\uDE78";
    default:
      return "\u2022";
  }
}

export function renderBuffTooltipDetails(buffs: BuffInstance[]): ReactNode {
  return renderStatusMarkerDetails(buildBuffStatusMarkers(buffs));
}

const ARCHIVIST_INKWELL_IDS = [
  "archivist_black_inkwell",
  "archivist_pale_inkwell",
] as const;

function countRedactions(
  context: CombatState,
  sourceEnemyDefinitionId: string
): number {
  return (context.cardRedactions ?? []).filter(
    (redaction) => redaction.sourceEnemyDefinitionId === sourceEnemyDefinitionId
  ).length;
}

function buildArchivistStatusMarkers(
  enemy: CombatState["enemies"][number],
  context: CombatState | undefined
): StatusMarker[] {
  if (!context || enemy.currentHp <= 0) return [];
  const t = i18n.t.bind(i18n);

  if (enemy.definitionId === "the_archivist") {
    const count = ARCHIVIST_INKWELL_IDS.filter((id) =>
      context.enemies.some(
        (other) => other.definitionId === id && other.currentHp > 0
      )
    ).length;
    return [
      {
        key: "archivist-inkwells",
        colorClass:
          count > 0
            ? "bg-indigo-950/85 text-indigo-100"
            : "bg-slate-800/90 text-slate-200",
        compactLabel: t("enemyCard.archivist.inkwellsCompact", { count }),
        symbolLabel: `I${count}`,
        detailLabel: t("enemyCard.archivist.inkwellsLabel"),
        detailText: t("enemyCard.archivist.inkwellsDetail", {
          count,
          cost: countRedactions(context, "archivist_black_inkwell"),
          text: countRedactions(context, "archivist_pale_inkwell"),
        }),
      },
    ];
  }

  const isBlack = enemy.definitionId === "archivist_black_inkwell";
  if (!isBlack && enemy.definitionId !== "archivist_pale_inkwell") return [];
  const count = countRedactions(context, enemy.definitionId);
  if (count <= 0) return [];
  const prefix = isBlack ? "cost" : "text";
  return [
    {
      key: `archivist-${prefix}-redactions`,
      colorClass: isBlack
        ? "bg-stone-900/90 text-amber-100"
        : "bg-teal-950/85 text-teal-100",
      compactLabel: t(`enemyCard.archivist.${prefix}Compact`, { count }),
      symbolLabel: `${isBlack ? "C" : "R"}${count}`,
      detailLabel: t(`enemyCard.archivist.${prefix}Label`),
      detailText: t(`enemyCard.archivist.${prefix}Detail`, { count }),
    },
  ];
}

/** `context`: the fight, for the markers that need more than the enemy. */
export function buildEnemyStatusMarkers(
  enemy: CombatState["enemies"][number],
  context?: CombatState
): StatusMarker[] {
  // Its own rule first: it has no other place, and only a few markers fit. The
  // counters of a boss come last: they have a panel of their own.
  return [
    ...buildEnemyRuleMarkers(enemy, context),
    ...buildBuffStatusMarkers(enemy.buffs),
    ...buildBossCounterMarkers(enemy, context),
  ];
}

/** What this enemy does of its own, without ordinary buffs. */
export function buildEnemyMechanicMarkers(
  enemy: CombatState["enemies"][number],
  context?: CombatState
): StatusMarker[] {
  return [
    ...buildBossCounterMarkers(enemy, context),
    ...buildEnemyRuleMarkers(enemy, context),
  ];
}

/** Boss mechanics only: crown, cauldron, verse… */
function buildBossCounterMarkers(
  enemy: CombatState["enemies"][number],
  context?: CombatState
): StatusMarker[] {
  return [
    ...buildChapterGuardianStatusMarkers(enemy),
    ...buildArchivistStatusMarkers(enemy, context),
    ...buildFenrirStatusMarkers(enemy),
    ...buildHelQueenStatusMarkers(enemy),
    ...buildDagdaStatusMarkers(enemy),
    ...buildCernunnosStatusMarkers(enemy),
    ...buildRaStatusMarkers(enemy, context),
    ...buildOsirisStatusMarkers(enemy),
    ...buildNyarlathotepStatusMarkers(enemy),
    ...buildShubStatusMarkers(enemy),
    ...buildShubNestStatusMarkers(enemy),
    ...buildSoundiataStatusMarkers(enemy),
    ...buildAnansiStatusMarkers(enemy),
    ...buildTezcatlipocaStatusMarkers(enemy, context),
    ...buildQuetzalcoatlStatusMarkers(enemy),
    ...buildMedusaStatusMarkers(enemy),
    ...buildHydraStatusMarkers(enemy),
    ...buildBabaYagaStatusMarkers(enemy),
    ...buildKoscheiStatusMarkers(enemy),
  ];
}

/** What this enemy does for its group, or a rule of its own. */
const CENSOR_MARKER = {
  colorClass: "border border-red-300/60 bg-red-950/90 text-red-100",
};

/** What the Censor copies from the hero, then what he erases. */
function buildCensorMarkers(censor: CensorUiState): StatusMarker[] {
  const text = (key: string, values: Record<string, unknown> = {}) =>
    i18n.t(`enemyCard.censor.${key}`, values);
  if (censor.nextPhaseHp === null) {
    const badge = text("eraseBadge", { value: censor.erased });
    return [
      {
        ...CENSOR_MARKER,
        key: "censor-erase",
        compactLabel: badge,
        symbolLabel: badge,
        detailLabel: text("eraseLabel"),
        detailText: text("eraseText", { value: censor.erased }),
      },
    ];
  }
  return censor.copies.map(({ style, rate, percent, value }) => {
    const badge = text("copyBadge", { style: text(`short.${style}`), value });
    return {
      ...CENSOR_MARKER,
      key: `censor-copy-${style}`,
      compactLabel: badge,
      symbolLabel: badge,
      detailLabel: text(`label.${style}`),
      detailText: text(`text.${style}`, { rate, percent, value }),
    };
  });
}

/** Which of his three stories strikes now, and what follows. */
function buildMisboundMarkers({
  bossIds,
  activeBossId,
}: MisboundUiState): StatusMarker[] {
  const text = (key: string, values: Record<string, unknown> = {}) =>
    i18n.t(`enemyCard.misbound.${key}`, values);
  const order = [
    ...bossIds.map((id) => localizeEnemyName(id, id)),
    text("all"),
  ];
  const now = activeBossId ? bossIds.indexOf(activeBossId) : bossIds.length;
  const badge = activeBossId
    ? text("badge", { step: now + 1 })
    : text("badgeAll");
  const next = [...order.slice(now + 1), ...order.slice(0, now)];
  return [
    {
      ...CENSOR_MARKER,
      key: "misbound",
      compactLabel: badge,
      symbolLabel: badge,
      detailLabel: text("label"),
      detailText: text("text", {
        now: order[now],
        next: next.join(text("then")),
      }),
    },
  ];
}

function buildEnemyRuleMarkers(
  enemy: CombatState["enemies"][number],
  context?: CombatState
): StatusMarker[] {
  const misbound = getMisboundUiState(enemy);
  if (misbound) return buildMisboundMarkers(misbound);
  const censor = context ? getCensorUiState(context, enemy) : null;
  if (censor) return buildCensorMarkers(censor);
  const ownRule = context
    ? (getEliteRule(context, enemy) ?? getOrdinaryRule(context, enemy))
    : null;
  const lateRule = getLateRule(enemy);
  const rule =
    ownRule ?? lateRule ?? (context ? getPackRule(context, enemy) : null);
  if (!rule) return [];
  const kind = ownRule ? "ownRule" : lateRule ? "late" : "pack";
  const text = (part: string) =>
    i18n.t(`enemyCard.${kind}.${rule.id}.${part}`, {
      ...rule,
      count: rule.value,
    });
  return [
    {
      key: `rule-${rule.id}`,
      colorClass: "bg-amber-950/85 text-amber-100",
      compactLabel: text("badge"),
      symbolLabel: text("badge"),
      detailLabel: text("label"),
      detailText: text("text"),
    },
  ];
}

export function renderCompactEnemyStatusMarkers(
  markers: StatusMarker[]
): ReactNode {
  return renderCompactStatusMarkers(markers);
}

export function renderEnemyStatusMarkerDetails(
  markers: StatusMarker[]
): ReactNode {
  return renderStatusMarkerDetails(markers);
}

export function buildPlayerMarkerBuffs(player: PlayerState): BuffInstance[] {
  const markers: BuffInstance[] = [...player.buffs];
  if (player.strength > 0) {
    markers.push({ type: "STRENGTH", stacks: player.strength });
  }
  if (player.focus > 0) {
    markers.push({ type: "FOCUS", stacks: player.focus });
  }
  return markers;
}

/** The next card that deals damage hits twice as hard. */
export function buildInkLockedMarker(): StatusMarker {
  return {
    key: "player-ink-locked",
    colorClass: "bg-cyan-900/85 text-cyan-100",
    compactLabel: i18n.t("playerStats.inkPowersLockedBadge"),
    symbolLabel: "IX",
    detailLabel: i18n.t("playerStats.inkPowersLocked"),
    detailText: i18n.t("playerStats.inkPowersLockedDetail"),
  };
}

export function buildDoubledDamageMarker(): StatusMarker {
  return {
    key: "player-doubled-damage",
    colorClass: "bg-amber-300 text-amber-950",
    compactLabel: i18n.t("playerStats.doubledDamageBadge"),
    symbolLabel: "×2",
    detailLabel: i18n.t("playerStats.doubledDamageLabel"),
    detailText: i18n.t("playerStats.doubledDamageTooltip"),
  };
}

export function buildPlayerStatusMarkers(
  player: PlayerState,
  disruption?: CombatState["playerDisruption"],
  nextDisruption?: CombatState["nextPlayerDisruption"],
  attackBonus = 0,
  powers: Pick<CombatState, "relicCounters" | "nextCardDoubleDamage"> = {}
): StatusMarker[] {
  const markers: StatusMarker[] = [
    ...(powers.nextCardDoubleDamage ? [buildDoubledDamageMarker()] : []),
    ...buildPlayerDisruptionMarkers(disruption, "current"),
    ...buildPlayerDisruptionMarkers(nextDisruption, "next"),
    ...buildBuffStatusMarkers(player.buffs),
  ];

  if (player.strength > 0) {
    markers.push(
      buildBuffStatusMarker(
        { type: "STRENGTH", stacks: player.strength },
        "player-strength"
      )
    );
  }
  if (player.focus > 0) {
    markers.push(
      buildBuffStatusMarker(
        { type: "FOCUS", stacks: player.focus },
        "player-focus"
      )
    );
  }
  if (attackBonus > 0) {
    markers.push({
      key: "player-attack-bonus",
      colorClass: "bg-red-950/85 text-red-100",
      compactLabel: i18n.t("playerStats.attackBonusBadge", {
        value: attackBonus,
      }),
      symbolLabel: `A+${attackBonus}`,
      detailLabel: i18n.t("library.bonus.attackBonus", { value: attackBonus }),
      detailText: i18n.t("playerStats.attackBonusTooltip", {
        value: attackBonus,
      }),
    });
  }
  const inkRage = getInkRage(powers);
  if (inkRage > 0) {
    markers.push({
      key: "player-ink-rage",
      colorClass: "bg-red-950/85 text-red-100",
      compactLabel: i18n.t("playerStats.inkRageBadge", { value: inkRage }),
      symbolLabel: `R+${inkRage}`,
      detailLabel: i18n.t("playerStats.inkRageLabel"),
      detailText: i18n.t("playerStats.inkRageTooltip", { value: inkRage }),
    });
  }
  for (const power of LASTING_POWERS) {
    const value = getLastingPower(powers, power);
    if (value <= 0) continue;
    markers.push({
      key: `player-power-${power}`,
      colorClass: "bg-violet-950/85 text-violet-100",
      compactLabel: i18n.t(`lastingPowers.${power}.badge`, { value }),
      symbolLabel: i18n.t(`lastingPowers.${power}.badge`, { value }),
      detailLabel: i18n.t(`lastingPowers.${power}.label`),
      detailText: i18n.t(`lastingPowers.${power}.text`, {
        value,
        count: value,
      }),
    });
  }
  for (const discount of STORY_DISCOUNTS) {
    const value = getStoryDiscount(powers, discount);
    if (value <= 0) continue;
    markers.push({
      key: `player-story-${discount}`,
      colorClass: "bg-teal-950/85 text-teal-100",
      compactLabel: i18n.t(`storyDiscounts.${discount}.badge`, { value }),
      symbolLabel: i18n.t(`storyDiscounts.${discount}.badge`, { value }),
      detailLabel: i18n.t(`storyDiscounts.${discount}.label`),
      detailText: i18n.t(`storyDiscounts.${discount}.text`, { value }),
    });
  }
  for (const bonus of TURN_BONUSES) {
    const value = getTurnBonus(powers, bonus);
    if (value <= 0) continue;
    markers.push({
      key: `player-turn-${bonus}`,
      colorClass: "bg-teal-950/85 text-teal-100",
      compactLabel: i18n.t(`turnBonuses.${bonus}.badge`, { value }),
      symbolLabel: i18n.t(`turnBonuses.${bonus}.badge`, { value }),
      detailLabel: i18n.t(`turnBonuses.${bonus}.label`),
      detailText: i18n.t(
        [`turnBonuses.${bonus}.text`, `creatureEffects.${bonus}`],
        { value, count: value }
      ),
    });
  }

  return markers;
}

export function renderCompactStatusMarkersForPlayer(
  markers: StatusMarker[]
): ReactNode {
  return renderCompactStatusMarkers(markers);
}

export function renderStatusMarkerSymbolsForPlayer(
  markers: StatusMarker[]
): ReactNode {
  return renderStatusMarkerSymbols(markers);
}

export function renderStatusMarkerDetailsForPlayer(
  markers: StatusMarker[]
): ReactNode {
  return renderStatusMarkerDetails(markers);
}

type EnemyIntentEntry = {
  key: string;
  label: string;
  colorClass: string;
  /** The hero's Armor stops the attack: this part of it will not apply. */
  cancelled?: boolean;
  /** Damage of its own, never folded away. */
  isDamage?: boolean;
  /** Weak or Vulnerable aimed at the hero: only the longest one counts. */
  heroDebuff?: { buff: string; duration: number };
};

type Translate = (key: string, options?: Record<string, unknown>) => string;

/**
 * Only the duration of Weak and Vulnerable matters, and an enemy applies them
 * at the end of the turn, which already uses one: announce the turns that the
 * player will really feel.
 */
function describeAnnouncedDebuff(
  buff: string | undefined,
  value: number,
  duration: number | undefined,
  t: Translate
): string {
  const label = buffMeta[buff ?? ""]?.label() ?? buff ?? "status";
  if ((buff === "WEAK" || buff === "VULNERABLE") && duration !== undefined)
    return duration > 1
      ? t("enemyCard.timedDebuff", { buff: label, count: duration - 1 })
      : t("enemyCard.debuffThisTurn", { buff: label });
  const text = `${label} ${value}`;
  return buff === "BLEED" && duration
    ? t("gameCard.effect.forTurns", { text, count: duration })
    : text;
}

function formatIntentFallbackLabel(id: string): string {
  return id
    .split("_")
    .map((chunk) =>
      chunk.length > 0 ? chunk[0]!.toUpperCase() + chunk.slice(1) : chunk
    )
    .join(" ");
}

function getLocalizedIntentCardName(
  cardId: string,
  t: (key: string, options?: Record<string, unknown>) => string
): string {
  const definition = getCardDefinitionById(cardId);
  return definition
    ? localizeCardName(definition, t as never)
    : formatIntentFallbackLabel(cardId);
}

function getLocalizedIntentEnemyName(enemyId: string): string {
  return localizeEnemyName(enemyId, formatIntentFallbackLabel(enemyId));
}

function applyPhasePrefix(
  label: string,
  source: EnemyIntentExtraEffect["source"],
  t: (key: string, options?: Record<string, unknown>) => string
): string {
  if (source !== "phase2") return label;
  return `${t("enemyCard.phase2Badge")} ${label}`;
}

function buildEffectIntentEntry(
  effect: Effect,
  index: number,
  t: (key: string, options?: Record<string, unknown>) => string,
  combat: CombatState,
  enemy: CombatState["enemies"][number],
  ability: EnemyAbility | undefined,
  resolvedTarget:
    | "player"
    | "all_enemies"
    | "all_allies"
    | { type: "enemy"; instanceId: string }
    | { type: "ally"; instanceId: string }
): EnemyIntentEntry {
  let label = "";
  let colorClass = "bg-slate-700 text-slate-100";

  switch (effect.type) {
    case "DAMAGE":
    case "DAMAGE_PER_TARGET_BLOCK":
      label = `${t("enemyCard.dmg")} ${computeEnemyEffectDamagePreview(
        combat,
        enemy,
        resolvedTarget,
        effect,
        ability
      )}`;
      colorClass = "bg-red-900/70 text-red-200";
      break;
    case "DAMAGE_BONUS_IF_UPGRADED_IN_HAND":
      label = t("reward.effect.damageBonusIfUpgradedInHand", {
        value: effect.value,
      });
      colorClass = "bg-red-900/70 text-red-200";
      break;
    case "DAMAGE_PER_DEBUFF":
      label = t("reward.effect.damagePerDebuff", {
        buff: buffMeta[effect.buff ?? ""]?.label() ?? effect.buff ?? "status",
        value: effect.value,
      });
      colorClass = "bg-red-900/70 text-red-200";
      break;
    case "DAMAGE_PER_CURRENT_INK":
      label = t("reward.effect.damagePerCurrentInk", { value: effect.value });
      colorClass = "bg-cyan-950/80 text-cyan-200";
      break;
    case "DAMAGE_PER_CLOG_IN_DISCARD":
      label = t("reward.effect.damagePerClogInDiscard", {
        value: effect.value,
      });
      colorClass = "bg-purple-950/80 text-purple-200";
      break;
    case "DAMAGE_PER_EXHAUSTED_CARD":
      label = t("reward.effect.damagePerExhaustedCard", {
        value: effect.value,
      });
      colorClass = "bg-amber-950/80 text-amber-200";
      break;
    case "DAMAGE_PER_DRAWN_THIS_TURN":
      label = t("reward.effect.damagePerDrawnThisTurn", {
        value: effect.value,
      });
      colorClass = "bg-indigo-950/80 text-indigo-200";
      break;
    case "HEAL":
      label = t("reward.effect.heal", { value: effect.value });
      colorClass = "bg-emerald-900/70 text-emerald-200";
      break;
    case "BLOCK":
      label = t("reward.effect.block", { value: effect.value });
      colorClass = "bg-blue-900/70 text-blue-200";
      break;
    case "BLOCK_PER_CURRENT_INK":
      label = t("reward.effect.blockPerCurrentInk", { value: effect.value });
      colorClass = "bg-cyan-950/80 text-cyan-200";
      break;
    case "BLOCK_PER_DEBUFF":
      label = t("reward.effect.blockPerDebuff", {
        buff: buffMeta[effect.buff ?? ""]?.label() ?? effect.buff ?? "status",
        value: effect.value,
      });
      colorClass = "bg-blue-900/70 text-blue-200";
      break;
    case "BLOCK_PER_EXHAUSTED_CARD":
      label = t("reward.effect.blockPerExhaustedCard", {
        value: effect.value,
      });
      colorClass = "bg-blue-950/80 text-blue-200";
      break;
    case "APPLY_BUFF_PER_EXHAUSTED_CARD":
      label = t("reward.effect.applyBuffPerExhaustedCard", {
        buff: buffMeta[effect.buff ?? ""]?.label() ?? effect.buff ?? "status",
        value: effect.value,
      });
      colorClass = "bg-amber-950/80 text-amber-200";
      break;
    case "STRENGTH_ON_INK_SPENT":
      label = t("reward.effect.strengthOnInkSpent", { value: effect.value });
      colorClass = "bg-red-900/70 text-red-200";
      break;
    case "RETRIGGER_THORNS_ON_WEAK_ATTACK":
      label = t("reward.effect.retriggerThornsOnWeakAttack", {
        value: effect.value,
      });
      colorClass = "bg-amber-900/70 text-amber-200";
      break;
    case "DRAW_CARDS":
      label = t("reward.effect.drawCards", { value: effect.value });
      colorClass = "bg-indigo-900/70 text-indigo-200";
      break;
    case "GAIN_INK":
      label = t("reward.effect.gainInk", { value: effect.value });
      colorClass = "bg-cyan-900/70 text-cyan-200";
      break;
    case "APPLY_BUFF":
      label = t("reward.effect.applyBuff", {
        buff: buffMeta[effect.buff ?? ""]?.label() ?? effect.buff ?? "status",
        value: effect.value,
      });
      colorClass = "bg-amber-900/70 text-amber-200";
      break;
    case "APPLY_DEBUFF":
      label = describeAnnouncedDebuff(
        effect.buff,
        effect.value,
        effect.duration,
        t
      );
      colorClass = "bg-purple-900/70 text-purple-200";
      break;
    case "DRAIN_INK":
      label = t("reward.effect.drainInk", { value: effect.value });
      colorClass = "bg-cyan-900/70 text-cyan-200";
      break;
    case "ADD_CARD_TO_DRAW":
      label = effect.cardId
        ? t("enemyCard.addCardToDrawNamed", {
            value: effect.value,
            card: getLocalizedIntentCardName(effect.cardId, t),
          })
        : t("gameCard.effect.addToDraw");
      colorClass = "bg-indigo-950/80 text-indigo-200";
      break;
    case "ADD_CARD_TO_DISCARD":
      label = effect.cardId
        ? t("enemyCard.addCardToDiscardNamed", {
            value: effect.value,
            card: getLocalizedIntentCardName(effect.cardId, t),
          })
        : t("gameCard.effect.addToDiscard");
      colorClass = "bg-slate-800 text-slate-100";
      break;
    case "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND":
      label = t("reward.effect.moveRandomNonClogDiscardToHand", {
        value: effect.value,
      });
      colorClass = "bg-purple-950/80 text-purple-200";
      break;
    case "FREEZE_HAND_CARDS":
      label = t("reward.effect.freezeHandCards", { value: effect.value });
      colorClass = "bg-cyan-950/80 text-cyan-200";
      break;
    case "NEXT_DRAW_TO_DISCARD_THIS_TURN":
      label = t("reward.effect.nextDrawToDiscardThisTurn");
      colorClass = "bg-purple-950/80 text-purple-200";
      break;
    case "DISABLE_INK_POWER_THIS_TURN":
      label = t("enemyCard.lockInk");
      colorClass = "bg-cyan-900/80 text-cyan-100";
      break;
    case "INCREASE_CARD_COST_THIS_TURN":
      label = t("reward.effect.increaseCardCostThisTurn", {
        value: effect.value,
      });
      colorClass = "bg-amber-900/80 text-amber-100";
      break;
    case "INCREASE_CARD_COST_NEXT_TURN":
      label = t("reward.effect.increaseCardCostNextTurn", {
        value: effect.value,
      });
      colorClass = "bg-amber-900/80 text-amber-100";
      break;
    case "REDUCE_DRAW_THIS_TURN":
      label = t("reward.effect.reduceDrawThisTurn", { value: effect.value });
      colorClass = "bg-slate-700 text-slate-100";
      break;
    case "REDUCE_DRAW_NEXT_TURN":
      label = t("reward.effect.reduceDrawNextTurn", { value: effect.value });
      colorClass = "bg-slate-700 text-slate-100";
      break;
    case "FORCE_DISCARD_RANDOM":
      label = t("enemyCard.randomDiscard", { value: effect.value });
      colorClass = "bg-rose-900/80 text-rose-100";
      break;
    default:
      label = t("reward.effect.fallback", {
        type: effect.type.toLowerCase(),
        value: effect.value,
      });
      colorClass = "bg-slate-700 text-slate-100";
      break;
  }

  return {
    key: `${effect.type}-${index}`,
    label,
    colorClass,
  };
}

function buildDamageBonusIntentEntry(
  bonus: EnemyIntentDamageBonus,
  index: number,
  t: (key: string, options?: Record<string, unknown>) => string,
  strikesAlly: boolean,
  felt: (value: number) => number
): EnemyIntentEntry {
  // The announced damage already contains every active bonus: say so.
  switch (bonus.type) {
    case "FLAT":
      return {
        key: `bonus-flat-${index}`,
        label: t("enemyCard.bonusDamageFlat", { bonus: felt(bonus.value) }),
        colorClass: "bg-amber-900/70 text-amber-100",
      };
    case "PLAYER_DEBUFFED":
      return {
        key: `bonus-debuff-${index}`,
        label: t(
          bonus.active
            ? "enemyCard.includedBonusVsDebuffed"
            : "enemyCard.conditionalBonusVsDebuffed",
          { bonus: felt(bonus.value) }
        ),
        colorClass: bonus.active
          ? "bg-amber-800/70 text-amber-100 ring-1 ring-amber-300/50"
          : "bg-gray-700/80 text-gray-200",
      };
    case "PLAYER_INK_BELOW":
      return {
        key: `bonus-low-ink-${index}`,
        label: t(
          bonus.active
            ? "enemyCard.includedBonusVsLowInk"
            : "enemyCard.conditionalBonusVsLowInk",
          { bonus: felt(bonus.value), threshold: bonus.threshold }
        ),
        colorClass: bonus.active
          ? "bg-cyan-900/75 text-cyan-100 ring-1 ring-cyan-300/40"
          : "bg-slate-700/80 text-slate-200",
      };
    case "PER_CURSE_CARD":
      return {
        key: `bonus-curse-${index}`,
        label: t("enemyCard.conditionalBonusPerCurse", {
          perCurse: felt(bonus.valuePerCurse),
          total: felt(bonus.totalBonus),
        }),
        colorClass:
          bonus.totalBonus > 0
            ? "bg-purple-900/75 text-purple-100 ring-1 ring-purple-300/40"
            : "bg-slate-700/80 text-slate-200",
      };
    case "PER_REMAINING_HUNT":
      return {
        key: `bonus-hunt-${index}`,
        label: t("enemyCard.conditionalBonusPerHunt", {
          perPip: felt(bonus.valuePerPip),
          remaining: bonus.remainingPips,
          total: felt(bonus.totalBonus),
        }),
        colorClass: bonus.active
          ? "bg-amber-900/75 text-amber-100 ring-1 ring-amber-300/40"
          : "bg-slate-700/80 text-slate-200",
      };
    case "PER_PLAYER_BLEED":
      return {
        key: `bonus-bleed-${index}`,
        label: t("enemyCard.conditionalBonusPerBleed", {
          perBleed: felt(bonus.valuePerBleed),
          total: strikesAlly ? 0 : felt(bonus.totalBonus),
        }),
        colorClass: bonus.active
          ? "bg-rose-900/75 text-rose-100 ring-1 ring-rose-300/40"
          : "bg-slate-700/80 text-slate-200",
      };
    case "PER_ANTLER_LAYER":
      return {
        key: `bonus-antler-${index}`,
        label: t("enemyCard.conditionalBonusPerAntler", {
          perAntler: felt(bonus.valuePerLayer),
          total: felt(bonus.totalBonus),
        }),
        colorClass:
          bonus.totalBonus > 0
            ? "bg-amber-900/75 text-amber-100 ring-1 ring-amber-300/40"
            : "bg-slate-700/80 text-slate-200",
      };
    default:
      return {
        key: `bonus-fallback-${index}`,
        label: "",
        colorClass: "bg-slate-700 text-slate-100",
      };
  }
}

function buildExtraIntentEntry(
  extra: EnemyIntentExtraEffect,
  index: number,
  t: (key: string, options?: Record<string, unknown>) => string
): EnemyIntentEntry {
  let label = "";
  let colorClass = "bg-slate-700 text-slate-100";

  switch (extra.type) {
    case "OWN_RULE":
      label = t(`enemyCard.ruleIntent.${extra.rule}`, { value: extra.value });
      colorClass = "bg-amber-950/85 text-amber-100";
      break;
    case "SUMMON_ENEMY":
      label = `${t("enemyCard.summon")} ${getLocalizedIntentEnemyName(
        extra.enemyId
      )}`;
      colorClass = "bg-orange-900/70 text-orange-200";
      break;
    case "EMBALM_ENEMY":
      label = t("enemyCard.embalmEnemy", {
        enemy: getLocalizedIntentEnemyName(extra.enemyId),
        value: extra.value,
      });
      colorClass = "bg-blue-950/80 text-blue-100";
      break;
    case "SACRIFICE_ENEMY":
      label = t("enemyCard.sacrificeEnemy", {
        enemy: getLocalizedIntentEnemyName(extra.enemyId),
        heal: extra.heal,
        value: extra.value,
      });
      colorClass = "bg-orange-950/80 text-amber-100";
      break;
    case "REINVOKE_ENEMY":
      label = t("enemyCard.reinvokeEnemy", {
        enemy: getLocalizedIntentEnemyName(extra.enemyId),
      });
      colorClass = "bg-orange-950/80 text-amber-100";
      break;
    case "ADD_CARD_TO_DRAW":
      label = t("enemyCard.addCardToDrawNamed", {
        value: extra.value,
        card: getLocalizedIntentCardName(extra.cardId, t),
      });
      colorClass = "bg-indigo-950/80 text-indigo-200";
      break;
    case "ADD_CARD_TO_DISCARD":
      label = t("enemyCard.addCardToDiscardNamed", {
        value: extra.value,
        card: getLocalizedIntentCardName(extra.cardId, t),
      });
      colorClass = "bg-slate-800 text-slate-100";
      break;
    case "HEAL_SELF":
      label = t("reward.effect.heal", { value: extra.value });
      colorClass = "bg-emerald-900/70 text-emerald-200";
      break;
    case "GAIN_STRENGTH_SELF":
      label = `${buffMeta.STRENGTH?.label() ?? "Strength"} +${extra.value}`;
      colorClass = "bg-red-900/70 text-red-200";
      break;
    case "GAIN_THORNS_SELF":
      label = `${buffMeta.THORNS?.label() ?? "Thorns"} +${extra.value}`;
      colorClass = "bg-rose-900/70 text-rose-200";
      break;
    case "GAIN_BLOCK_SELF":
      label = `${t("playerStats.block")} +${extra.value}`;
      colorClass = "bg-blue-950/80 text-blue-100";
      break;
    case "APPLY_DEBUFF_TO_PLAYER":
      label = describeAnnouncedDebuff(
        extra.buff,
        extra.value,
        extra.duration,
        t
      );
      colorClass = "bg-purple-900/70 text-purple-200";
      break;
    case "FREEZE_HAND":
      label = t("reward.effect.freezeHandCards", { value: extra.value });
      colorClass = "bg-cyan-950/80 text-cyan-200";
      break;
    case "INCREASE_CARD_COST_NEXT_TURN":
      label = t("reward.effect.increaseCardCostNextTurn", {
        value: extra.value,
      });
      colorClass = "bg-amber-900/80 text-amber-100";
      break;
    case "DRAIN_ALL_INK":
      label = t("enemyCard.drainAllInk");
      colorClass = "bg-cyan-900/80 text-cyan-100";
      break;
    case "SELF_DAMAGE":
      label = t("enemyCard.selfDamage", { value: extra.value });
      colorClass = "bg-rose-950/80 text-rose-100";
      break;
    case "GAIN_STRENGTH_ALL_ENEMIES":
      label = t(`enemyCard.${extra.othersOnly ? "others" : "allies"}GainBuff`, {
        buff: buffMeta.STRENGTH?.label() ?? "Strength",
        value: extra.value,
      });
      colorClass = "bg-red-950/80 text-red-100";
      break;
    case "GAIN_BLOCK_ALL_ENEMIES":
      label = t(
        `enemyCard.${extra.othersOnly ? "others" : "allies"}GainBlock`,
        {
          value: extra.value,
        }
      );
      colorClass = "bg-blue-950/80 text-blue-100";
      break;
    case "GAIN_THORNS_ALL_ENEMIES":
      label = t(
        `enemyCard.${extra.othersOnly ? "others" : "allies"}GainThorns`,
        {
          value: extra.value,
        }
      );
      colorClass = "bg-amber-950/80 text-amber-100";
      break;
    case "REDACT_CARD":
      label =
        extra.redaction === "COST"
          ? t("enemyCard.redactCardCost", { value: extra.value })
          : extra.redaction === "TEXT"
            ? t("enemyCard.redactCardText", { value: extra.value })
            : t("enemyCard.redactCardFlexible", { value: extra.value });
      colorClass =
        extra.redaction === "COST"
          ? "bg-amber-950/80 text-amber-100"
          : extra.redaction === "TEXT"
            ? "bg-slate-700 text-slate-100"
            : "bg-stone-800 text-stone-100";
      break;
    case "RESTORE_REDACTIONS_ON_DEFEAT":
      label =
        extra.redaction === "COST"
          ? t("enemyCard.restoreCostRedactionsOnDefeat")
          : t("enemyCard.restoreTextRedactionsOnDefeat");
      colorClass =
        extra.redaction === "COST"
          ? "bg-emerald-950/80 text-emerald-100"
          : "bg-teal-950/80 text-teal-100";
      break;
    case "CASH_OUT_PLAYER_BLEED":
      label = t("enemyCard.cashOutPlayerBleed", {
        bleed: extra.bleedStacks,
        damage: extra.totalDamage,
      });
      colorClass = "bg-rose-950/80 text-rose-100";
      break;
    case "SET_HUNT_COUNTER":
      label = t("enemyCard.phase2FenrirHunt", { value: extra.value });
      colorClass = "bg-amber-950/80 text-amber-100";
      break;
    case "ROTATE_STANCE_EVERY_TURN":
      label = t("enemyCard.phase2HelRotate");
      colorClass = "bg-slate-800 text-slate-100";
      break;
    case "MEDUSA_DOUBLE_PATTERN":
      label = t("enemyCard.phase2MedusaDoubleGaze");
      colorClass = "bg-violet-950/80 text-violet-100";
      break;
    case "TEZCATLIPOCA_MIRROR_ECHO":
      label =
        extra.family === "ATTACK"
          ? t("enemyCard.tezcatlipoca.intentAttackEcho", {
              value: extra.value,
            })
          : extra.family === "BLOCK"
            ? t("enemyCard.tezcatlipoca.intentBlockEcho", {
                value: extra.value,
              })
            : extra.family === "INK"
              ? t("enemyCard.tezcatlipoca.intentInkEcho", {
                  value: Math.max(1, Math.ceil(extra.value / 4)),
                })
              : t("enemyCard.tezcatlipoca.intentHexEcho", {
                  value: extra.value >= 10 ? 2 : 1,
                });
      colorClass =
        extra.family === "ATTACK"
          ? "bg-red-950/80 text-red-100"
          : extra.family === "BLOCK"
            ? "bg-blue-950/80 text-blue-100"
            : extra.family === "INK"
              ? "bg-cyan-950/80 text-cyan-100"
              : "bg-stone-900/90 text-stone-100";
      break;
    case "TEZCATLIPOCA_DOUBLE_ECHO":
      label = t("enemyCard.phase2TezcatlipocaDoubleEcho");
      colorClass = "bg-stone-900/90 text-amber-100";
      break;
    case "QUETZALCOATL_FAST_KNOCKDOWN":
      label = t("enemyCard.phase2QuetzalcoatlFastKnockdown", {
        value: extra.value,
      });
      colorClass = "bg-sky-950/80 text-sky-100";
      break;
    case "QUETZALCOATL_BLEED_ON_MISS":
      label = t("enemyCard.phase2QuetzalcoatlBleedOnMiss", {
        value: extra.value,
      });
      colorClass = "bg-rose-950/80 text-rose-100";
      break;
    case "RA_SOLAR_CHARGE":
      label = t("enemyCard.ra.chargeIntent", { value: extra.value });
      colorClass = "bg-orange-950/80 text-orange-100";
      break;
    case "RA_ECLIPSE_BARRIER":
      label = t("enemyCard.ra.eclipseIntent");
      colorClass = "bg-slate-900/90 text-slate-100";
      break;
    case "RA_PHASE_TWO_CHARGE_RATE":
      label = t("enemyCard.phase2RaChargeRate", { value: extra.value });
      colorClass = "bg-orange-950/80 text-orange-100";
      break;
    case "OSIRIS_STRICTER_THRESHOLD":
      label = t("enemyCard.phase2OsirisThreshold", { value: extra.value });
      colorClass = "bg-stone-900/90 text-amber-100";
      break;
    case "SOUNDIATA_DOUBLE_VERSE":
      label = t("enemyCard.phase2SoundiataDoubleVerse");
      colorClass = "bg-amber-950/80 text-amber-100";
      break;
    case "NYARLATHOTEP_PROPHECY":
      label =
        extra.omen === "DRAW"
          ? t("enemyCard.nyarlathotep.intentDraw", {
              card: getLocalizedIntentCardName(extra.cardId, t),
            })
          : extra.omen === "INK"
            ? t("enemyCard.nyarlathotep.intentInk", {
                card: getLocalizedIntentCardName(extra.cardId, t),
              })
            : extra.omen === "ATTACK"
              ? t("enemyCard.nyarlathotep.intentAttack", {
                  card: getLocalizedIntentCardName(extra.cardId, t),
                })
              : t("enemyCard.nyarlathotep.intentSkill", {
                  card: getLocalizedIntentCardName(extra.cardId, t),
                });
      colorClass = "bg-violet-950/80 text-violet-100";
      break;
    case "NYARLATHOTEP_DOUBLE_PROPHECY":
      label = t("enemyCard.phase2NyarlathotepDoubleProphecy");
      colorClass = "bg-violet-950/80 text-violet-100";
      break;
    case "SHUB_DOUBLE_BROOD":
      label = t("enemyCard.phase2ShubDoubleBrood");
      colorClass = "bg-lime-950/80 text-lime-100";
      break;
    case "DAGDA_FAST_BREW":
      label = t("enemyCard.phase2DagdaFastBrew");
      colorClass = "bg-emerald-950/80 text-emerald-100";
      break;
    case "CERNUNNOS_FAST_REGROW":
      label = t("enemyCard.phase2CernunnosFastRegrow", {
        value: extra.value,
      });
      colorClass = "bg-amber-950/80 text-amber-100";
      break;
    case "ANANSI_LOOM_PATTERN":
      label = extra.phaseTwo
        ? t("enemyCard.anansi.intentPatternPhaseTwo", {
            pattern: localizeCardStepPattern(extra.pattern, "short", t),
            progress: extra.progress,
            length: extra.length,
          })
        : t("enemyCard.anansi.intentPattern", {
            pattern: localizeCardStepPattern(extra.pattern, "short", t),
            progress: extra.progress,
            length: extra.length,
          });
      colorClass = "bg-purple-950/80 text-purple-100";
      break;
    case "ANANSI_THREE_STEP_PATTERN":
      label = t("enemyCard.phase2AnansiThreeStepPattern");
      colorClass = "bg-purple-950/80 text-purple-100";
      break;
    case "ANANSI_DOUBLE_OUTCOME":
      label = t("enemyCard.phase2AnansiDoubleOutcome");
      colorClass = "bg-rose-950/80 text-rose-100";
      break;
    default:
      break;
  }

  return {
    key: `extra-${extra.type}-${index}`,
    label: applyPhasePrefix(label, extra.source, t),
    colorClass,
  };
}

const HERO_EXTRA_EFFECTS: ReadonlySet<EnemyIntentExtraEffect["type"]> = new Set(
  [
    "ADD_CARD_TO_DRAW",
    "ADD_CARD_TO_DISCARD",
    "APPLY_DEBUFF_TO_PLAYER",
    "CASH_OUT_PLAYER_BLEED",
    "DRAIN_ALL_INK",
    "FREEZE_HAND",
    "INCREASE_CARD_COST_NEXT_TURN",
    "REDACT_CARD",
  ]
);
const strikesHero = (extra: EnemyIntentExtraEffect) =>
  HERO_EXTRA_EFFECTS.has(extra.type);

/** What the end-of-turn forecast knows about one enemy's attack. */
export interface AttackOutcome {
  isFullyBlocked?: boolean;
  /** Block the hero still has when this enemy strikes. */
  heroBlock?: number;
}

export const getAttackOutcome = (
  { blockedAttackerIds, playerBlockWhenStruck }: IncomingDamagePreview,
  enemyId: string
): AttackOutcome => ({
  isFullyBlocked: blockedAttackerIds?.includes(enemyId) ?? false,
  heroBlock: playerBlockWhenStruck?.[enemyId],
});

const readHeroDebuff = ({
  buff,
  duration,
}: Pick<Effect, "buff" | "duration">): EnemyIntentEntry["heroDebuff"] =>
  (buff === "WEAK" || buff === "VULNERABLE") && duration !== undefined
    ? { buff, duration }
    : undefined;

/** The same debuff twice in one action does not add up: keep the longest. */
function mergeHeroDebuffs(entries: EnemyIntentEntry[]): EnemyIntentEntry[] {
  const weight = ({ cancelled, heroDebuff }: EnemyIntentEntry) =>
    cancelled ? 0 : heroDebuff!.duration;
  return entries.filter(
    (entry, index) =>
      !entry.heroDebuff ||
      !entries.some(
        (other, otherIndex) =>
          other.heroDebuff?.buff === entry.heroDebuff!.buff &&
          (weight(other) > weight(entry) ||
            (weight(other) === weight(entry) && otherIndex < index))
      )
  );
}

function buildEnemyIntentEntries(
  current: CombatState,
  enemy: CombatState["enemies"][number],
  resolvedTarget:
    | "player"
    | "all_enemies"
    | "all_allies"
    | { type: "enemy"; instanceId: string }
    | { type: "ally"; instanceId: string },
  ability: EnemyAbility,
  t: (key: string, options?: Record<string, unknown>) => string,
  { isFullyBlocked = false, heroBlock = current.player.block }: AttackOutcome
): EnemyIntentEntry[] {
  const combat = {
    ...current,
    player: { ...current.player, block: heroBlock },
  };
  const strikesAllies =
    resolvedTarget === "all_allies" ||
    (typeof resolvedTarget === "object" && resolvedTarget.type === "ally");
  const blockBreak = ability.effects.find(
    (effect) => effect.type === "DAMAGE_PER_TARGET_BLOCK"
  );
  const firstHit = ability.effects.find((effect) => effect.type === "DAMAGE");
  const preview = (effect: Effect) =>
    computeEnemyEffectDamagePreview(
      combat,
      enemy,
      resolvedTarget,
      effect,
      ability
    );
  // Second hits on the same target: they add up in the first number.
  const strike = getCounterplayStrike(
    ability.name,
    combat.allies.filter((ally) => ally.currentHp > 0).length
  );
  const afterAbility = {
    ...combat,
    player: {
      ...combat.player,
      buffs: getBuffsAfterAbility(ability, combat.player.buffs),
    },
  };
  const secondHits =
    resolvedTarget === "player"
      ? [
          ...(strike?.target === "player" ? strike.effects : [])
            .filter(({ type }) => type === "DAMAGE")
            .map(({ value }) =>
              computeHit(afterAbility, enemy, "player", value)
            ),
          ...getTezcatlipocaEchoes(combat, enemy, ability, resolvedTarget)
            .filter(({ family }) => family === "ATTACK")
            .map(({ value }) => value),
        ]
      : [];
  const firstNumber = (damage: number) => [damage, ...secondHits].join(" + ");
  const baseEntries: EnemyIntentEntry[] = ability.effects
    // One attack, one number: the Block it breaks is told inside the first hit.
    .filter((effect) => !(firstHit && effect === blockBreak))
    .map((effect, index) => {
      const entry = {
        ...buildEffectIntentEntry(
          effect,
          index,
          t,
          combat,
          enemy,
          ability,
          resolvedTarget
        ),
        cancelled:
          isFullyBlocked && isCancelledByFullBlock(effect, ability.effects),
        isDamage:
          effect.type === "DAMAGE" || effect.type === "DAMAGE_PER_TARGET_BLOCK",
        heroDebuff:
          resolvedTarget === "player" && effect.type === "APPLY_DEBUFF"
            ? readHeroDebuff(effect)
            : undefined,
      };
      if (effect !== firstHit && effect !== blockBreak) return entry;
      if (!blockBreak)
        return {
          ...entry,
          label: `${t("enemyCard.dmg")} ${firstNumber(preview(effect))}`,
        };
      const fromBlock = preview(blockBreak);
      return {
        ...entry,
        label: t(
          fromBlock > 0
            ? "enemyCard.dmgWithBlock"
            : "enemyCard.dmgPerTargetBlock",
          {
            damage: firstNumber((firstHit ? preview(firstHit) : 0) + fromBlock),
            bonus: fromBlock,
            value: blockBreak.value,
          }
        ),
      };
    });
  const strikesOneAlly =
    typeof resolvedTarget === "object" && resolvedTarget.type === "ally";
  const activeBonus = getEnemyIntentActiveDamageBonusTotal(
    combat,
    enemy,
    ability,
    strikesOneAlly
  );
  // The bonus as the target will feel it: the same share as in the total.
  const bonusShare =
    activeBonus > 0
      ? computeBonusHit(combat, enemy, resolvedTarget, ability) / activeBonus
      : (combat.enemyDamageScale ?? 1);
  const bonusEntries = getEnemyIntentDamageBonuses(combat, enemy, ability).map(
    (bonus, index) =>
      buildDamageBonusIntentEntry(bonus, index, t, strikesOneAlly, (value) =>
        Math.round(value * bonusShare)
      )
  );
  const extraEntries: EnemyIntentEntry[] = [
    ...getEnemyIntentAbilityExtraEffects(
      combat,
      enemy,
      ability,
      resolvedTarget
    ),
    ...getEnemyIntentRuleExtras(combat, enemy),
    ...getEnemyIntentPendingPhaseExtraEffects(combat, enemy),
  ]
    // What the hero will suffer comes before what the enemy gives itself.
    .sort((a, b) => Number(strikesHero(b)) - Number(strikesHero(a)))
    .map((extra, index) => {
      const entry = buildExtraIntentEntry(extra, index, t);
      const isHeroDebuff = extra.type === "APPLY_DEBUFF_TO_PLAYER";
      return {
        ...entry,
        // The attack aims at an ally, this part of it still at the hero.
        label:
          isHeroDebuff && strikesAllies
            ? t("enemyCard.onHero", { text: entry.label })
            : entry.label,
        isDamage:
          extra.type === "TEZCATLIPOCA_MIRROR_ECHO" &&
          extra.family === "ATTACK",
        heroDebuff: isHeroDebuff ? readHeroDebuff(extra) : undefined,
      };
    });

  // Part of the attack itself: it reads before the powers of a boss.
  extraEntries.unshift(
    ...(strike?.effects ?? []).map((effect, index) => ({
      key: `counterplay-${index}`,
      label:
        effect.type === "DAMAGE"
          ? t(
              strike!.target === "player"
                ? "enemyCard.strikeForAllies"
                : "enemyCard.strikeOnAllies",
              {
                value: computeHit(combat, enemy, strike!.target, effect.value),
              }
            )
          : describeAnnouncedDebuff(
              effect.buff,
              effect.value,
              effect.duration,
              t
            ),
      colorClass:
        effect.type === "DAMAGE"
          ? "bg-red-900/70 text-red-200"
          : "bg-purple-900/70 text-purple-200",
      isDamage: effect.type === "DAMAGE",
      heroDebuff:
        strike!.target === "player" && effect.type === "APPLY_DEBUFF"
          ? readHeroDebuff(effect)
          : undefined,
    }))
  );

  if (enemy.mechanicFlags?.deferredStrike != null) {
    extraEntries.push({
      key: "deferred-strike",
      label: t("enemyCard.deferredStrike"),
      colorClass: "bg-amber-950/80 text-amber-100",
    });
  }

  const sapped = getSappedDamage(enemy);
  if (sapped > 0) {
    extraEntries.push({
      key: "sapped",
      label: t("enemyCard.sapped", { value: sapped }),
      colorClass: "bg-teal-950/80 text-teal-100",
    });
  }

  for (const { turn, damage } of getStains(enemy)) {
    extraEntries.push({
      key: `stain-${turn}`,
      label: t("enemyCard.stain", {
        damage,
        count: Math.max(1, turn - combat.turnNumber),
      }),
      colorClass: "bg-slate-900/90 text-cyan-100",
    });
  }

  // The bonus is already in the damage: its detail can wait behind the rest.
  // Every line that deals damage comes first, what the Armor cancels last.
  const rank = ({ isDamage, cancelled }: EnemyIntentEntry) =>
    isDamage ? 0 : cancelled ? 2 : 1;
  return mergeHeroDebuffs([...baseEntries, ...extraEntries, ...bonusEntries])
    .filter((entry) => entry.label.length > 0)
    .sort((a, b) => rank(a) - rank(b));
}

/** Struck out: the hero's Armor stops the attack that carries this effect. */
export const CANCELLED_INTENT_CLASS = "line-through opacity-60";

export function renderEnemyIntentEffects(
  effects: Effect[],
  t: (key: string, options?: Record<string, unknown>) => string,
  combat: CombatState,
  enemy: CombatState["enemies"][number],
  ability: EnemyAbility | undefined,
  resolvedTarget:
    | "player"
    | "all_enemies"
    | "all_allies"
    | { type: "enemy"; instanceId: string }
    | { type: "ally"; instanceId: string },
  outcome: AttackOutcome = {}
): ReactNode[] {
  const effectiveAbility = ability ?? {
    name: "",
    weight: 1,
    effects,
  };

  return buildEnemyIntentEntries(
    combat,
    enemy,
    resolvedTarget,
    effectiveAbility,
    t,
    outcome
  ).map((entry) => (
    <span
      key={entry.key}
      className={cn(
        "rounded px-1.5 py-0.5 text-[10px] font-bold",
        entry.colorClass,
        entry.cancelled && CANCELLED_INTENT_CLASS
      )}
    >
      {entry.label}
    </span>
  ));
}

export function formatAllyIntent(
  ability: EnemyAbility,
  t: (key: string, options?: Record<string, unknown>) => string
): string {
  const effects = ability.effects.map((effect) => {
    switch (effect.type) {
      case "DAMAGE":
        return t("reward.effect.damage", { value: effect.value });
      case "DAMAGE_BONUS_IF_UPGRADED_IN_HAND":
        return t("reward.effect.damageBonusIfUpgradedInHand", {
          value: effect.value,
        });
      case "DAMAGE_PER_CURRENT_INK":
        return t("reward.effect.damagePerCurrentInk", {
          value: effect.value,
        });
      case "DAMAGE_PER_CLOG_IN_DISCARD":
        return t("reward.effect.damagePerClogInDiscard", {
          value: effect.value,
        });
      case "DAMAGE_PER_EXHAUSTED_CARD":
        return t("reward.effect.damagePerExhaustedCard", {
          value: effect.value,
        });
      case "DAMAGE_PER_DRAWN_THIS_TURN":
        return t("reward.effect.damagePerDrawnThisTurn", {
          value: effect.value,
        });
      case "HEAL":
        return t("reward.effect.heal", { value: effect.value });
      case "BLOCK":
        return t("reward.effect.block", { value: effect.value });
      case "BLOCK_PER_CURRENT_INK":
        return t("reward.effect.blockPerCurrentInk", {
          value: effect.value,
        });
      case "BLOCK_PER_EXHAUSTED_CARD":
        return t("reward.effect.blockPerExhaustedCard", {
          value: effect.value,
        });
      case "APPLY_BUFF_PER_EXHAUSTED_CARD":
        return t("reward.effect.applyBuffPerExhaustedCard", {
          buff: effect.buff ?? "status",
          value: effect.value,
        });
      case "STRENGTH_ON_INK_SPENT":
        return t("reward.effect.strengthOnInkSpent", { value: effect.value });
      case "RETRIGGER_THORNS_ON_WEAK_ATTACK":
        return t("reward.effect.retriggerThornsOnWeakAttack", {
          value: effect.value,
        });
      case "DRAW_CARDS":
        return t("reward.effect.drawCards", { value: effect.value });
      case "GAIN_INK":
        return t("reward.effect.gainInk", { value: effect.value });
      case "GAIN_FOCUS":
        return t("reward.effect.gainFocus", { value: effect.value });
      case "GAIN_STRENGTH":
        return t("reward.effect.gainStrength", { value: effect.value });
      case "GAIN_ENERGY":
        return t("reward.effect.gainEnergy", { value: effect.value });
      case "APPLY_BUFF":
        return t("reward.effect.applyBuff", {
          buff: effect.buff ?? "status",
          value: effect.value,
        });
      case "APPLY_DEBUFF":
        return t("reward.effect.applyDebuff", {
          buff: effect.buff ?? "status",
          value: effect.value,
        });
      case "DRAIN_INK":
        return t("reward.effect.drainInk", { value: effect.value });
      case "EXHAUST":
        return t("reward.effect.exhaust");
      case "ADD_CARD_TO_DRAW":
        return t("gameCard.effect.addToDraw");
      case "ADD_CARD_TO_DISCARD":
        return t("gameCard.effect.addToDiscard");
      case "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND":
        return t("reward.effect.moveRandomNonClogDiscardToHand", {
          value: effect.value,
        });
      case "FORCE_DISCARD_RANDOM":
        return t("reward.effect.forceDiscardRandom", { value: effect.value });
      default:
        return t("reward.effect.fallback", {
          type: effect.type.toLowerCase(),
          value: effect.value,
        });
    }
  });

  const targetLabel =
    ability.target === "ALL_ENEMIES"
      ? t("reward.target.allEnemies")
      : ability.target === "LOWEST_HP_ENEMY"
        ? t("reward.target.lowestHpEnemy")
        : ability.target === "ALLY_PRIORITY"
          ? t("reward.target.allyPriority")
          : ability.target === "SELF"
            ? t("reward.target.self")
            : t("reward.target.player");

  return `${targetLabel}: ${effects.join(", ")}`;
}

export interface EnemyIntentChip {
  label: string;
  cancelled: boolean;
  /** Damage the player must see: it never hides behind "+1". */
  isDamage: boolean;
}

export function buildEnemyIntentChips(
  combat: CombatState,
  enemy: CombatState["enemies"][number],
  resolvedTarget: Parameters<typeof buildEnemyIntentEntries>[2],
  ability: EnemyAbility | undefined,
  hideIntent: boolean,
  t: Translate,
  outcome: AttackOutcome = {}
): EnemyIntentChip[] {
  if (!ability || hideIntent)
    return [
      {
        label: t("enemyCard.intentHidden"),
        cancelled: false,
        isDamage: false,
      },
    ];

  const chips = buildEnemyIntentEntries(
    combat,
    enemy,
    resolvedTarget,
    ability,
    t,
    outcome
  ).map(({ label, cancelled = false, isDamage = false }) => ({
    label,
    cancelled,
    isDamage,
  }));
  // Show that the player changed this attack, and whom it now hits.
  const first = chips[0];
  if (first && enemy.rewrite?.intentIndex === enemy.intentIndex) {
    first.label =
      enemy.rewrite.word === "TARGET"
        ? `✒ ${first.label} → ${resolveEnemyIntentTargetLabel(combat, resolvedTarget, t)}`
        : `✒ ${first.label}`;
  }
  return chips;
}

export function summarizeEnemyIntentChips(
  chips: EnemyIntentChip[],
  maxVisible: number
): {
  visibleChips: EnemyIntentChip[];
  remaining: number;
} {
  const safeMaxVisible = Math.max(
    1,
    Math.floor(maxVisible),
    chips.filter(({ isDamage }) => isDamage).length
  );

  return {
    visibleChips: chips.slice(0, safeMaxVisible),
    remaining: Math.max(0, chips.length - safeMaxVisible),
  };
}

export function computeEnemyDamagePreview(
  combat: CombatState,
  enemy: CombatState["enemies"][number],
  resolvedTarget:
    | "player"
    | "all_enemies"
    | "all_allies"
    | { type: "enemy"; instanceId: string }
    | { type: "ally"; instanceId: string },
  baseDamage: number,
  ability?: EnemyAbility
): number {
  return (
    computeHit(combat, enemy, resolvedTarget, baseDamage) +
    (ability ? computeBonusHit(combat, enemy, resolvedTarget, ability) : 0)
  );
}

/** The bonus of a boss lands on the hero or on the one ally it strikes. */
function computeBonusHit(
  combat: CombatState,
  enemy: CombatState["enemies"][number],
  resolvedTarget: Parameters<typeof resolveEnemyIntentTargetBuffs>[1],
  ability: EnemyAbility
): number {
  const strikesAlly =
    typeof resolvedTarget === "object" && resolvedTarget.type === "ally";
  if (resolvedTarget !== "player" && !strikesAlly) return 0;
  return getEnemyIntentBonusHit(
    combat,
    enemy,
    ability,
    {
      buffs: resolveEnemyIntentTargetBuffs(combat, resolvedTarget),
      vulnerableMultiplier: getVulnerableMultiplier(combat, resolvedTarget),
    },
    strikesAlly
  );
}

function computeHit(
  combat: CombatState,
  enemy: CombatState["enemies"][number],
  resolvedTarget: Parameters<typeof resolveEnemyIntentTargetBuffs>[1],
  baseDamage: number
): number {
  return calculateDamage(
    scaleEnemyDamage(baseDamage, combat.enemyDamageScale),
    { strength: getEnemyIntentStrength(combat, enemy), buffs: enemy.buffs },
    { buffs: resolveEnemyIntentTargetBuffs(combat, resolvedTarget) },
    { vulnerableMultiplier: getVulnerableMultiplier(combat, resolvedTarget) }
  );
}

/** A relic may soften what Vulnerable adds, for the hero only. */
const getVulnerableMultiplier = (
  combat: CombatState,
  resolvedTarget: Parameters<typeof resolveEnemyIntentTargetBuffs>[1]
) =>
  resolvedTarget === "player"
    ? combat.relicModifiers?.playerVulnerableDamageMultiplier
    : undefined;

function resolveEnemyIntentTargetBlock(
  combat: CombatState,
  resolvedTarget:
    | "player"
    | "all_enemies"
    | "all_allies"
    | { type: "enemy"; instanceId: string }
    | { type: "ally"; instanceId: string }
): number {
  if (resolvedTarget === "player") return combat.player.block;

  if (resolvedTarget === "all_enemies") {
    return combat.enemies.find((entry) => entry.currentHp > 0)?.block ?? 0;
  }

  if (resolvedTarget === "all_allies") {
    return combat.allies.find((entry) => entry.currentHp > 0)?.block ?? 0;
  }

  if (resolvedTarget.type === "ally") {
    return (
      combat.allies.find(
        (entry) => entry.instanceId === resolvedTarget.instanceId
      )?.block ?? 0
    );
  }

  return (
    combat.enemies.find(
      (entry) => entry.instanceId === resolvedTarget.instanceId
    )?.block ?? 0
  );
}

export function computeEnemyEffectDamagePreview(
  combat: CombatState,
  enemy: CombatState["enemies"][number],
  resolvedTarget:
    | "player"
    | "all_enemies"
    | "all_allies"
    | { type: "enemy"; instanceId: string }
    | { type: "ally"; instanceId: string },
  effect: Effect,
  ability?: EnemyAbility
): number {
  if (effect.type === "DAMAGE") {
    return computeEnemyDamagePreview(
      combat,
      enemy,
      resolvedTarget,
      effect.value,
      ability
    );
  }

  if (effect.type !== "DAMAGE_PER_TARGET_BLOCK") {
    return 0;
  }

  // The first hit eats into the Block before this part counts it. The bonus of
  // a boss strikes last, so it takes nothing away here.
  const firstHit = ability?.effects.find((entry) => entry.type === "DAMAGE");
  const targetBlock = Math.max(
    0,
    resolveEnemyIntentTargetBlock(combat, resolvedTarget) -
      (firstHit ? computeHit(combat, enemy, resolvedTarget, firstHit.value) : 0)
  );
  return computeHit(
    combat,
    enemy,
    resolvedTarget,
    computeDamageFromTargetBlock(targetBlock, effect.value)
  );
}

function resolveEnemyIntentTargetBuffs(
  combat: CombatState,
  resolvedTarget:
    | "player"
    | "all_enemies"
    | "all_allies"
    | { type: "enemy"; instanceId: string }
    | { type: "ally"; instanceId: string }
): BuffInstance[] {
  if (resolvedTarget === "player") return combat.player.buffs;

  if (resolvedTarget === "all_enemies") {
    return combat.player.buffs;
  }

  if (resolvedTarget === "all_allies") {
    return combat.enemies.find((entry) => entry.currentHp > 0)?.buffs ?? [];
  }

  if (resolvedTarget.type === "ally") {
    return (
      combat.allies.find(
        (entry) => entry.instanceId === resolvedTarget.instanceId
      )?.buffs ?? []
    );
  }

  return (
    combat.enemies.find(
      (entry) => entry.instanceId === resolvedTarget.instanceId
    )?.buffs ?? []
  );
}

/** Protection always goes to the enemy that plays it. */
const SELF_SERVING_EFFECTS: ReadonlySet<Effect["type"]> = new Set([
  "BLOCK",
  "HEAL",
]);

/** Whom the announcement names: a move that only protects is not aimed at you. */
export function getAnnouncedTarget(
  enemy: CombatState["enemies"][number],
  ability: EnemyAbility,
  resolvedTarget: EffectTarget
): EffectTarget {
  const onlyProtects =
    ability.effects.length > 0 &&
    ability.effects.every((effect) => SELF_SERVING_EFFECTS.has(effect.type));
  return onlyProtects
    ? { type: "enemy", instanceId: enemy.instanceId }
    : resolvedTarget;
}

export function resolveEnemyIntentTargetLabel(
  combat: CombatState,
  target:
    | "player"
    | "all_enemies"
    | "all_allies"
    | { type: "enemy"; instanceId: string }
    | { type: "ally"; instanceId: string },
  t: (key: string, options?: Record<string, unknown>) => string
): string | null {
  if (target === "player") return t("combat.you");
  if (target === "all_enemies") return t("combat.allEnemies");
  if (target === "all_allies") return t("combat.allAllies");
  if (target.type === "ally") {
    const ally = combat.allies.find((a) => a.instanceId === target.instanceId);
    return ally
      ? localizeAllyName(ally.definitionId, ally.name)
      : t("combat.ally");
  }
  if (target.type === "enemy") {
    const enemy = combat.enemies.find(
      (e) => e.instanceId === target.instanceId
    );
    return enemy
      ? localizeEnemyName(enemy.definitionId, enemy.name)
      : t("combat.enemy");
  }
  return t("combat.you");
}
