"use client";

import {
  useEffect,
  useLayoutEffect,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { CENSOR_ID } from "@/game/data/censor";
import { getBossPhaseText } from "@/game/data/boss-phase-texts";
import { getMisboundUiState } from "@/game/engine/elite-rules/the-misbound";
import type { CombatState } from "@/game/schemas/combat-state";
import type { EnemyDefinition } from "@/game/schemas/entities";
import type { BiomeType } from "@/game/schemas/enums";
import { bossPhaseDuration } from "@/lib/boss-phase-timing";
import { localizeEnemyName } from "@/lib/i18n/entity-text";
import { CensorRises } from "../censor/CensorRises";
import { getFighterRect } from "./fighter-rect";
import type { BossPhaseScene } from "./use-boss-phase-scene";
import "./boss-phase-scene.css";

/** The light of each realm, behind the torn page. */
const BIOME_LIGHT: Record<BiomeType, string> = {
  LIBRARY: "#ffc861",
  VIKING: "#8fdcff",
  GREEK: "#c3b5ff",
  EGYPTIAN: "#ffd447",
  LOVECRAFTIAN: "#7ff0b2",
  AZTEC: "#ff9a52",
  CELTIC: "#b2ec62",
  RUSSIAN: "#a9d8ff",
  AFRICAN: "#ffb03b",
};
const CENSOR_LIGHT = "#ff5c5c";

/** Scraps of the page: where each one flies, how far and how much it turns. */
const SCRAPS = Array.from({ length: 14 }, (_, index) => ({
  angle: index * 26 + (index % 3) * 9,
  distance: 0.75 + ((index * 7) % 5) * 0.16,
  spin: (index % 2 ? -1 : 1) * (140 + ((index * 53) % 5) * 60),
  size: 9 + ((index * 5) % 4) * 4,
}));

/** A slit from top to bottom, widest in the middle. */
const TEAR =
  "M51 -3 43 12 55 26 39 41 53 56 42 70 54 84 48 103 57 85 49 70 63 55 49 41 62 27 47 12Z";
const STITCHES = [6, 20, 34, 48, 62, 76, 90];

interface BossPhaseSceneLayerProps {
  scene: BossPhaseScene;
  combat: CombatState;
  enemyDefs: Map<string, EnemyDefinition>;
  getEnemyDisplayName: (enemy: CombatState["enemies"][number]) => string;
  onContinue: () => void;
  onSkip: () => void;
}

export function BossPhaseSceneLayer({
  scene,
  combat,
  enemyDefs,
  getEnemyDisplayName,
  onContinue,
  onSkip,
}: BossPhaseSceneLayerProps) {
  const { t, i18n } = useTranslation();
  const { step, enemyId, definitionId, phase, arrivalIds } = scene;
  const [place, setPlace] = useState<CSSProperties>({});

  useLayoutEffect(() => {
    const measure = () => {
      const rect = getFighterRect(enemyId);
      if (!rect) return;
      setPlace({
        "--boss-left": `${rect.left}px`,
        "--boss-top": `${rect.top}px`,
        "--boss-width": `${rect.width}px`,
        "--boss-height": `${rect.height}px`,
      } as CSSProperties);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [enemyId, step]);

  // Any key goes on, and none reaches the cards behind the scene.
  useEffect(() => {
    if (step === "PAGE") return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "Tab" || /^F\d+$/.test(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      onSkip();
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [step, onSkip]);

  const boss = combat.enemies.find((enemy) => enemy.instanceId === enemyId);
  if (step === "PAGE")
    return (
      <>
        {/* What he has become stays in the dark until the page is read. */}
        {createPortal(
          <div className="boss-phase-scene" data-boss-phase-scene={step}>
            <div className="boss-phase-veil" />
          </div>,
          document.fullscreenElement ?? document.body
        )}
        <CensorRises
          isOpen
          bossIds={(boss && getMisboundUiState(boss)?.bossIds) ?? []}
          onContinue={onContinue}
        />
      </>
    );

  const language = i18n.language.startsWith("fr") ? "fr" : "en";
  const text = getBossPhaseText(definitionId, phase);
  const biome = enemyDefs.get(definitionId)?.biome ?? "LIBRARY";
  const isCensor = step !== "PHASE" || definitionId === CENSOR_ID;
  const arrivals = combat.enemies
    .filter((enemy) => arrivalIds.includes(enemy.instanceId))
    .map(getEnemyDisplayName);
  const name = localizeEnemyName(definitionId, definitionId);

  return createPortal(
    <div
      className="boss-phase-scene"
      data-boss-phase-scene={step}
      style={
        {
          ...place,
          "--phase-duration": `${bossPhaseDuration()}ms`,
          "--phase-light": isCensor ? CENSOR_LIGHT : BIOME_LIGHT[biome],
        } as CSSProperties
      }
      onClick={(event) => {
        event.stopPropagation();
        onSkip();
      }}
    >
      <div aria-hidden="true">
        <div className="boss-phase-veil" />
        {step !== "FALL" && (
          <div className="boss-phase-spot">
            <span className="boss-phase-ring" />
            <span className="boss-phase-ring" />
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <path className="boss-phase-tear" d={TEAR} />
              {step === "RISE" &&
                STITCHES.map((y, index) => (
                  <path
                    key={y}
                    className="boss-phase-stitch"
                    style={{ animationDelay: `${350 + index * 110}ms` }}
                    d={`M36 ${y - 3} 64 ${y + 3}`}
                  />
                ))}
            </svg>
            {SCRAPS.map((scrap) => (
              <span
                key={scrap.angle}
                className="boss-phase-scrap"
                style={
                  {
                    width: scrap.size,
                    height: scrap.size * 1.4,
                    "--angle": `${scrap.angle}deg`,
                    "--distance": scrap.distance,
                    "--spin": `${scrap.spin}deg`,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        )}
      </div>
      <div className="boss-phase-band" role="alert">
        {step === "FALL" ? (
          <p className="boss-phase-title">{t("combat.phaseScene.fall")}</p>
        ) : (
          <>
            <p className="boss-phase-kicker">
              {step === "RISE"
                ? t("combat.phaseScene.last", { boss: name })
                : t("combat.phaseScene.kicker", { boss: name, phase })}
            </p>
            <p className="boss-phase-title">{text?.title[language]}</p>
            <p className="boss-phase-rule">
              {[text?.once?.[language], text?.rule?.[language]]
                .filter(Boolean)
                .join(" ")}
            </p>
            {arrivals.length > 0 && (
              <p className="boss-phase-arrivals">
                {t("combat.phaseScene.arrivals", {
                  names: arrivals.join(", "),
                })}
              </p>
            )}
            <p className="boss-phase-skip">{t("combat.phaseScene.skip")}</p>
          </>
        )}
      </div>
    </div>,
    document.fullscreenElement ?? document.body
  );
}
