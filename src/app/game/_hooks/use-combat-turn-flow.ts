import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import { isBossPhaseDue } from "@/game/engine/boss-mechanics/phase-shift";
import { getEnemyTurnOrder } from "@/game/engine/enemies";
import type { RunState } from "@/game/schemas/run-state";
import type { GameAction } from "../_providers/game-reducer";
import { bossPhaseDuration } from "@/lib/boss-phase-timing";
import {
  COMBAT_SPEED_EVENT,
  readCombatSpeed,
  type CombatSpeed,
} from "@/lib/combat-speed";

interface UseCombatTurnFlowParams {
  dispatch: (action: GameAction) => void;
  stateRef: MutableRefObject<RunState>;
}

export function useCombatTurnFlow({
  dispatch,
  stateRef,
}: UseCombatTurnFlowParams) {
  const [actingEnemyId, setActingEnemyId] = useState<string | null>(null);
  const [attackingEnemyId, setAttackingEnemyId] = useState<string | null>(null);
  const [isDiscarding, setIsDiscarding] = useState(false);
  const [isResolvingEndTurn, setIsResolvingEndTurn] = useState(false);
  const [combatSpeed, setCombatSpeed] = useState<CombatSpeed>(1);

  const enemyTurnCancelledRef = useRef(false);
  const endTurnInFlightRef = useRef(false);

  // A boss that changes phase strikes only once the player has seen it.
  const goOnRef = useRef<(() => void) | null>(null);
  const onPhaseSceneSeen = useCallback(() => goOnRef.current?.(), []);

  useEffect(() => {
    setCombatSpeed(readCombatSpeed());
    const onSpeedChange = (event: Event) => {
      const speed = (event as CustomEvent<{ speed: CombatSpeed }>).detail.speed;
      setCombatSpeed(speed);
    };
    window.addEventListener(COMBAT_SPEED_EVENT, onSpeedChange);
    return () => window.removeEventListener(COMBAT_SPEED_EVENT, onSpeedChange);
  }, []);

  const cancelEnemyTurnFlow = useCallback(() => {
    enemyTurnCancelledRef.current = true;
    setActingEnemyId(null);
    setAttackingEnemyId(null);
  }, []);

  const handleEndTurn = useCallback(async () => {
    const combat = stateRef.current.combat;
    if (!combat || combat.phase !== "PLAYER_TURN") return;
    if ((combat.pendingHandOverflowExhaust ?? 0) > 0) return;
    if (combat.pendingHandDiscard) return;
    if (endTurnInFlightRef.current) return;

    const sleep = (ms: number) =>
      new Promise<void>((resolve) => setTimeout(resolve, ms / combatSpeed));

    endTurnInFlightRef.current = true;
    setIsResolvingEndTurn(true);
    try {
      if (combat.hand.length > 0) {
        setIsDiscarding(true);
        await sleep(350);
        setIsDiscarding(false);
      }

      const actingIds = getEnemyTurnOrder(combat);

      enemyTurnCancelledRef.current = false;
      dispatch({ type: "BEGIN_ENEMY_TURN" });
      await sleep(150);

      for (const instanceId of actingIds) {
        if (enemyTurnCancelledRef.current) break;

        setActingEnemyId(instanceId);
        await sleep(350);

        if (enemyTurnCancelledRef.current) break;

        const now = stateRef.current.combat;
        if (now && isBossPhaseDue(now, instanceId)) {
          const seen = new Promise<void>((resolve) => {
            goOnRef.current = resolve;
            // The fight never stays stuck behind a scene that did not show.
            setTimeout(resolve, bossPhaseDuration() + 1000);
          });
          dispatch({
            type: "ENTER_BOSS_PHASE",
            payload: { enemyInstanceId: instanceId },
          });
          await seen;
          goOnRef.current = null;
          await sleep(250);
          if (enemyTurnCancelledRef.current) break;
        }

        setAttackingEnemyId(instanceId);
        dispatch({
          type: "EXECUTE_ENEMY_STEP",
          payload: { enemyInstanceId: instanceId },
        });
        await sleep(300);

        setAttackingEnemyId(null);
        setActingEnemyId(null);
        await sleep(150);
      }

      if (!enemyTurnCancelledRef.current) {
        dispatch({ type: "FINALIZE_ENEMY_TURN" });
      }
      setActingEnemyId(null);
      setAttackingEnemyId(null);
    } finally {
      endTurnInFlightRef.current = false;
      setIsResolvingEndTurn(false);
      setIsDiscarding(false);
    }
  }, [combatSpeed, dispatch, stateRef]);

  // Older saves could stop in the middle of this turn, which only this hook
  // carries on: finish it, or the fight would stay stuck.
  const hasFinishedOldTurn = useRef(false);
  useEffect(() => {
    if (hasFinishedOldTurn.current) return;
    if (stateRef.current.combat?.phase !== "ALLIES_ENEMIES_TURN") return;
    hasFinishedOldTurn.current = true;
    dispatch({ type: "FINALIZE_ENEMY_TURN" });
  }, [dispatch, stateRef]);

  useEffect(() => {
    const onTopMenuEndTurn = () => {
      void handleEndTurn();
    };
    window.addEventListener("game:end-turn-request", onTopMenuEndTurn);
    return () =>
      window.removeEventListener("game:end-turn-request", onTopMenuEndTurn);
  }, [handleEndTurn]);

  return {
    actingEnemyId,
    attackingEnemyId,
    isDiscarding,
    isResolvingEndTurn,
    handleEndTurn,
    cancelEnemyTurnFlow,
    onPhaseSceneSeen,
  };
}
