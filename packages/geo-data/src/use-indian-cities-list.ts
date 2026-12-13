import { useSyncExternalStore } from "react";
import {
  getIndianCitiesListSync,
  loadIndianCitiesList,
} from "./indian-cities-loader.util";

const listeners = new Set<() => void>();

function notifyCitiesListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function subscribeCities(listener: () => void): () => void {
  listeners.add(listener);

  loadIndianCitiesList().then(
    () => {
      notifyCitiesListeners();
    },
    () => undefined
  );
  return () => {
    listeners.delete(listener);
  };
}

function getCitiesSnapshot(): readonly string[] {
  return getIndianCitiesListSync();
}

export function useIndianCitiesList(): readonly string[] {
  return useSyncExternalStore(
    subscribeCities,
    getCitiesSnapshot,
    getCitiesSnapshot
  );
}
