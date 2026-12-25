import { useSyncExternalStore } from "react";

const KEY = "panlibrarium.forecast";
const EVENT = "game:forecast-preference";

/** Shown unless the player chose to work the damage out alone. */
export function readForecastVisible(): boolean {
  try {
    return localStorage.getItem(KEY) !== "hidden";
  } catch {
    return true;
  }
}

export function writeForecastVisible(visible: boolean): void {
  try {
    localStorage.setItem(KEY, visible ? "shown" : "hidden");
  } catch {
    /* Private browsing can deny storage. */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

export function useForecastVisible(): boolean {
  return useSyncExternalStore(subscribe, readForecastVisible, () => true);
}
