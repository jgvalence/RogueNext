"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RunState } from "@/game/schemas/run-state";
import {
  persistRunState,
  SaveConflictError,
} from "../_services/run-save-client";

const terminal = (state: RunState) =>
  (state.status !== "IN_PROGRESS" &&
    !(state.status === "VICTORY" && state.pendingRewards)) ||
  state.combat?.phase === "COMBAT_LOST";
// The enemies act one by one, driven by the screen: a save taken in the middle
// could never go on.
const resumable = (state: RunState) =>
  state.combat?.phase !== "ALLIES_ENEMIES_TURN";
const stateKey = (state: RunState) => JSON.stringify(state);
const checkpoint = (state: RunState) =>
  JSON.stringify([
    state.floor,
    state.currentRoom,
    state.status,
    state.pendingRewards,
    state.merchantCheckpoint,
    state.pendingEventPurge,
    state.map,
    state.combat === null,
    state.combat?.phase === "COMBAT_WON",
    state.combat?.phase === "COMBAT_LOST",
    // A Scribe answer is remembered by the account: never leave it unsaved.
    state.scribeChoices,
  ]);
export function useAutoSave(
  state: RunState,
  buildStateSnapshot?: (state: RunState) => RunState
) {
  const [saveError, setSaveError] = useState<
    "offline" | "failed" | "conflict" | null
  >(null);
  const currentCheckpoint = useMemo(() => checkpoint(state), [state]);
  // The run was just read from the server: it is saved there.
  const [savedCheckpoint, setSavedCheckpoint] = useState(currentCheckpoint);
  /** The last moment the player could act on: the only one worth saving. */
  const latest = useRef(state);
  const buildSnapshot = useRef(buildStateSnapshot);
  const confirmed = useRef("");
  const previousCheckpoint = useRef(currentCheckpoint);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(true);
  if (resumable(state)) latest.current = state;
  buildSnapshot.current = buildStateSnapshot;
  /** Resolves to true once the server holds the run. */
  const save = useCallback(async (keepalive = false, force = keepalive) => {
    const current = latest.current;
    if (terminal(current)) return false;
    const snapshot = buildSnapshot.current?.(current) ?? current;
    const key = stateKey(current);
    if (key === confirmed.current && !force) return true;
    try {
      await persistRunState(snapshot, keepalive);
      confirmed.current = key;
      if (mounted.current) {
        setSaveError(null);
        setSavedCheckpoint(checkpoint(current));
      }
      return true;
    } catch (error) {
      if (!mounted.current) return false;
      const conflict = error instanceof SaveConflictError;
      setSaveError(
        conflict
          ? "conflict"
          : navigator.onLine === false
            ? "offline"
            : "failed"
      );
      if (!conflict && !keepalive) {
        if (retryTimer.current) clearTimeout(retryTimer.current);
        retryTimer.current = setTimeout(() => {
          void save();
        }, 5000);
      }
      return false;
    }
  }, []);
  useEffect(() => {
    const immediate = currentCheckpoint !== previousCheckpoint.current;
    previousCheckpoint.current = currentCheckpoint;
    if (terminal(state)) return;
    if (immediate) {
      void save();
      return;
    }
    const timer = setTimeout(() => {
      void save();
    }, 2000);
    return () => clearTimeout(timer);
  }, [state, currentCheckpoint, save]);
  useEffect(() => {
    mounted.current = true;
    const flush = () => {
      void save(true);
    };
    const visibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    const online = () => {
      void save();
    };
    const offline = () => setSaveError("offline");
    window.addEventListener("pagehide", flush);
    window.addEventListener("online", online);
    window.addEventListener("offline", offline);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      mounted.current = false;
      // The browser's Back button leaves without hiding the page.
      flush();
      if (retryTimer.current) clearTimeout(retryTimer.current);
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("online", online);
      window.removeEventListener("offline", offline);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [save]);
  /** Saves at once, clock included, before leaving the game. */
  const saveNow = useCallback(() => save(false, true), [save]);
  return {
    saveError,
    retrySave: () => save(),
    saveNow,
    isSaved: savedCheckpoint === currentCheckpoint,
  };
}
