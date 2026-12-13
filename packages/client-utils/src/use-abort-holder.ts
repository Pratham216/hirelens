import { useCallback, useEffect, useRef } from "react";

export interface AbortHolder {
  signal: AbortSignal | null;
  start: () => AbortController;
  abort: () => void;
  clearIfCurrent: (controller: AbortController) => void;
  isCurrent: (controller: AbortController) => boolean;
  isAborted: () => boolean;
}

export function useAbortHolder(): AbortHolder {
  const abortRef = useRef<AbortController | null>(null);

  const abort = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      abortRef.current = null;
    };
  }, []);

  const start = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    return controller;
  }, []);

  const clearIfCurrent = useCallback((controller: AbortController) => {
    if (abortRef.current === controller) {
      abortRef.current = null;
    }
  }, []);

  const isCurrent = useCallback(
    (controller: AbortController) => abortRef.current === controller,
    []
  );

  const isAborted = useCallback(
    () => Boolean(abortRef.current?.signal.aborted),
    []
  );

  return {
    get signal() {
      return abortRef.current?.signal ?? null;
    },
    start,
    abort,
    clearIfCurrent,
    isCurrent,
    isAborted,
  };
}
