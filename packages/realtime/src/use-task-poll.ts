import type {
  DefinedUseQueryResult,
  UseQueryOptions,
  UseQueryResult,
} from "@tanstack/react-query";
import { useQuery } from "@tanstack/react-query";
import { useRef } from "react";
import { STANDARD_POLL_INTERVAL_MS } from "./polling-fallback";
import {
  emitTaskProgress,
  fireTaskTerminal,
  giveUpTaskPollIfExhausted,
  recordTaskFetchError,
  type TaskPollIntervalInfo,
} from "./task-poll-helpers";

type TaskPollQueryPassthrough<TState, TSelected> = Pick<
  UseQueryOptions<TState, Error, TSelected>,
  | "staleTime"
  | "gcTime"
  | "retry"
  | "retryDelay"
  | "refetchOnWindowFocus"
  | "refetchIntervalInBackground"
  | "refetchOnReconnect"
  | "select"
  | "initialData"
>;

export interface UseTaskPollOptions<TState, TResult, TSelected = TState>
  extends TaskPollQueryPassthrough<TState, TSelected> {
  queryKey: readonly unknown[];
  enabled?: boolean;
  fetch: (signal?: AbortSignal) => Promise<TState>;
  isTerminal: (state: TState | undefined) => boolean;
  onProgress?: (state: TState) => void;
  selectProgress?: (state: TState) => unknown;
  pickResult?: (state: TState) => TResult | undefined;
  onCompleted?: (value: TResult) => void;
  onFailed?: (state: TState) => void;
  onError?: (error: unknown) => void;
  onFetchGiveUp?: (error: unknown) => void;
  maxConsecutiveFetchErrors?: number;
  intervalMs?: number;
  getInterval?: (info: TaskPollIntervalInfo<TState>) => number | false;
  dedupeKey?: string;
}

export function useTaskPoll<TState, TResult, TSelected = TState>(
  options: UseTaskPollOptions<TState, TResult, TSelected> & {
    initialData: TState | (() => TState);
  }
): DefinedUseQueryResult<TSelected, Error>;
export function useTaskPoll<TState, TResult, TSelected = TState>(
  options: UseTaskPollOptions<TState, TResult, TSelected>
): UseQueryResult<TSelected, Error>;
export function useTaskPoll<TState, TResult, TSelected = TState>(
  options: UseTaskPollOptions<TState, TResult, TSelected>
): UseQueryResult<TSelected, Error> {
  const {
    queryKey,
    enabled = true,
    intervalMs = STANDARD_POLL_INTERVAL_MS,
    staleTime = 0,
    gcTime = 5 * 60 * 1000,
    retry = 1,
    refetchOnWindowFocus = false,
    refetchIntervalInBackground = false,
  } = options;
  const taskKey = options.dedupeKey ?? JSON.stringify(queryKey);

  const firedKeysRef = useRef<Set<string>>(new Set());
  const fetchErrorsRef = useRef({ key: taskKey, count: 0 });
  if (fetchErrorsRef.current.key !== taskKey) {
    fetchErrorsRef.current = { key: taskKey, count: 0 };
  }
  const lastProgressRef = useRef<unknown>(null);
  const callbacksRef = useRef(options);
  callbacksRef.current = options;

  return useQuery<TState, Error, TSelected>({
    queryKey,
    queryFn: async ({ signal }) => {
      const callbacks = callbacksRef.current;
      const state = await callbacks.fetch(signal).catch((error: unknown) => {
        if (!signal?.aborted) {
          recordTaskFetchError(
            firedKeysRef.current,
            taskKey,
            fetchErrorsRef.current,
            error,
            callbacks.onError
          );
        }
        throw error;
      });
      fetchErrorsRef.current.count = 0;
      if (signal?.aborted) {
        return state;
      }
      emitTaskProgress(
        lastProgressRef,
        state,
        callbacks.selectProgress,
        callbacks.onProgress
      );
      if (!(taskKey && callbacks.isTerminal(state))) {
        return state;
      }
      fireTaskTerminal(firedKeysRef.current, taskKey, state, callbacks);
      return state;
    },
    enabled,
    staleTime,
    gcTime,
    retry,
    retryDelay: options.retryDelay,
    refetchOnWindowFocus,
    refetchOnReconnect: options.refetchOnReconnect,
    refetchInterval: (query) => {
      const callbacks = callbacksRef.current;
      const raw = query.state.data;
      if (
        callbacks.isTerminal(raw) ||
        firedKeysRef.current.has(taskKey) ||
        giveUpTaskPollIfExhausted(
          firedKeysRef.current,
          taskKey,
          fetchErrorsRef.current.count,
          query.state.fetchFailureReason ?? null,
          callbacks
        )
      ) {
        return false;
      }
      if (callbacks.getInterval) {
        return callbacks.getInterval({
          data: raw,
          error: query.state.error,
          dataUpdateCount: query.state.dataUpdateCount,
        });
      }
      return intervalMs;
    },
    refetchIntervalInBackground,
    select: options.select,
    initialData: options.initialData,
  });
}
