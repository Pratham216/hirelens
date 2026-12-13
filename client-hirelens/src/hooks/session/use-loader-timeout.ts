import { useEffect, useState } from "react";

const LOADER_TIMEOUT_MS = 15_000;

export function useLoaderTimeout(
  isPending: boolean,
  timeoutMs: number = LOADER_TIMEOUT_MS
): boolean {
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!isPending) {
      setTimedOut(false);
      return;
    }
    const id = window.setTimeout(() => {
      setTimedOut(true);
    }, timeoutMs);
    return () => {
      window.clearTimeout(id);
    };
  }, [isPending, timeoutMs]);

  return timedOut;
}
