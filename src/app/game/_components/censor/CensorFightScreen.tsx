"use client";

import { useEffect, useRef, useState } from "react";
import { CENSOR_ID } from "@/game/data/censor";
import { prepareCensorRun } from "@/game/engine/censor-fight";
import { getMisboundUiState } from "@/game/engine/elite-rules/the-misbound";
import type { CensorFight, RunState } from "@/game/schemas/run-state";
import { startMusic, stopMusic } from "@/lib/music";
import { playSound } from "@/lib/sound";
import { useActiveRunDuration } from "../../_hooks/use-active-run-duration";
import { useCombatFeedbackSettled } from "../../_hooks/use-combat-feedback-settled";
import { useCombatTurnFlow } from "../../_hooks/use-combat-turn-flow";
import { GameProvider, useGame } from "../../_providers/game-provider";
import { RunCombat } from "../combat/RunCombat";
import { GameLayout } from "../shared/GameLayout";
import { CensorRises } from "./CensorRises";

/** The last blow is seen before the page that tells what it did. */
const RISE_DELAY_MS = 900;

interface CensorFightScreenProps {
  run: RunState;
  onEnd: (fight: CensorFight) => void;
}

/**
 * The fight behind the door, on a copy of the run: the run itself is over and
 * saved, and stays as it was.
 */
export function CensorFightScreen({ run, onEnd }: CensorFightScreenProps) {
  const { cardDefs, enemyDefs, allyDefs } = useGame();
  const [ready] = useState(() => prepareCensorRun(run));
  return (
    <GameProvider
      initialState={ready}
      cardDefs={cardDefs}
      enemyDefs={enemyDefs}
      allyDefs={allyDefs}
    >
      <Arena onEnd={onEnd} />
    </GameProvider>
  );
}

function Arena({ onEnd }: Pick<CensorFightScreenProps, "onEnd">) {
  const { state, dispatch } = useGame();
  const { combat } = state;
  const stateRef = useRef(state);
  stateRef.current = state;
  const turnFlow = useCombatTurnFlow({ dispatch, stateRef });
  const { cancelEnemyTurnFlow } = turnFlow;
  const { elapsedMs } = useActiveRunDuration(state.activePlayMs);
  const isSettled = useCombatFeedbackSettled(combat, CENSOR_ID);

  const hasStarted = useRef(false);
  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    dispatch({ type: "START_COMBAT", payload: { enemyIds: [CENSOR_ID] } });
  }, [dispatch]);

  useEffect(() => {
    startMusic("boss");
    return () => stopMusic();
  }, []);

  const bossIds = combat?.enemies.flatMap(
    (enemy) => getMisboundUiState(enemy)?.bossIds ?? []
  );
  const hasRisen = Boolean(bossIds?.length);
  const [rise, setRise] = useState<"WAITING" | "TOLD" | "READ">("WAITING");
  useEffect(() => {
    if (!hasRisen) return;
    const timer = setTimeout(() => {
      playSound("ENEMY_DEATH", 0.8);
      setRise("TOLD");
    }, RISE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [hasRisen]);

  const hasEnded = useRef(false);
  useEffect(() => {
    if (!combat || !isSettled || hasEnded.current) return;
    if (combat.phase !== "COMBAT_WON" && combat.phase !== "COMBAT_LOST") return;
    hasEnded.current = true;
    const won = combat.phase === "COMBAT_WON";
    cancelEnemyTurnFlow();
    playSound(won ? "VICTORY" : "DEFEAT", 0.8);
    onEnd({
      won,
      turns: combat.turnNumber,
      hpLeft: Math.max(0, combat.player.currentHp),
    });
  }, [combat, isSettled, cancelEnemyTurnFlow, onEnd]);

  return (
    <GameLayout elapsedMs={elapsedMs} screenKey="CENSOR" isLeavingRoom>
      <div className="flex h-full min-h-0 animate-screen-enter flex-col overflow-hidden">
        <RunCombat turnFlow={turnFlow} />
      </div>
      <CensorRises
        isOpen={rise === "TOLD"}
        bossIds={bossIds ?? []}
        onContinue={() => setRise("READ")}
      />
    </GameLayout>
  );
}
