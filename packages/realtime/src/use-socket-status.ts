import { useSyncExternalStore } from "react";
import { isSocketConnected, subscribeSocketStatus } from "./socket-client";

function subscribeToSocketStatus(onStoreChange: () => void): () => void {
  return subscribeSocketStatus(() => onStoreChange());
}

export function useSocketStatus(): {
  connected: boolean;
} {
  const connected = useSyncExternalStore(
    subscribeToSocketStatus,
    isSocketConnected,
    () => false
  );

  return { connected };
}
