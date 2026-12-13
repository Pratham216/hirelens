import { DEFAULT_MAX_CONSECUTIVE_POLL_ERRORS } from "./polling-fallback";

export interface TaskPollIntervalInfo<TState> {
  data: TState | undefined;
  error: Error | null;
  dataUpdateCount: number;
}

export interface TaskTerminalCallbacks<TState, TResult> {
  pickResult?: (state: TState) => TResult | undefined;
  onCompleted?: (value: TResult) => void;
  onFailed?: (state: TState) => void;
  onError?: (error: unknown) => void;
}

function getFetchErrorStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) {
    return;
  }
  const record = error as { status?: unknown; response?: { status?: unknown } };
  const status = record.response?.status ?? record.status;
  return typeof status === "number" ? status : undefined;
}

export function isPermanentFetchError(error: unknown): boolean {
  const status = getFetchErrorStatus(error);
  return (
    status !== undefined &&
    status >= 400 &&
    status < 500 &&
    status !== 408 &&
    status !== 429
  );
}

export function fireTaskFetchError(
  firedKeys: Set<string>,
  taskKey: string,
  aborted: boolean | undefined,
  error: unknown,
  onError: ((error: unknown) => void) | undefined
): void {
  if (!aborted && taskKey && !firedKeys.has(taskKey)) {
    firedKeys.add(taskKey);
    onError?.(error);
  }
}

export function recordTaskFetchError(
  firedKeys: Set<string>,
  taskKey: string,
  errorCount: { count: number },
  error: unknown,
  onError: ((error: unknown) => void) | undefined
): void {
  if (isPermanentFetchError(error)) {
    fireTaskFetchError(firedKeys, taskKey, false, error, onError);
    return;
  }
  errorCount.count += 1;
}

interface TaskGiveUpCallbacks {
  maxConsecutiveFetchErrors?: number;
  onFetchGiveUp?: (error: unknown) => void;
  onError?: (error: unknown) => void;
}

function resolveMaxFetchErrors(callbacks: TaskGiveUpCallbacks): number {
  if (callbacks.maxConsecutiveFetchErrors !== undefined) {
    return callbacks.maxConsecutiveFetchErrors;
  }
  return callbacks.onFetchGiveUp || callbacks.onError
    ? DEFAULT_MAX_CONSECUTIVE_POLL_ERRORS
    : 0;
}

export function giveUpTaskPollIfExhausted(
  firedKeys: Set<string>,
  taskKey: string,
  errorCount: number,
  reason: unknown,
  callbacks: TaskGiveUpCallbacks
): boolean {
  const maxErrors = resolveMaxFetchErrors(callbacks);
  if (!taskKey || maxErrors <= 0 || errorCount < maxErrors) {
    return false;
  }
  firedKeys.add(taskKey);
  if (callbacks.onFetchGiveUp) {
    callbacks.onFetchGiveUp(reason);
  } else {
    callbacks.onError?.(reason);
  }
  return true;
}

export function emitTaskProgress<TState>(
  lastProgress: { current: unknown },
  state: TState,
  selectProgress: ((state: TState) => unknown) | undefined,
  onProgress: ((state: TState) => void) | undefined
): void {
  if (!onProgress) {
    return;
  }
  if (selectProgress) {
    const progress = selectProgress(state);
    if (progress === lastProgress.current) {
      return;
    }
    lastProgress.current = progress;
  }
  onProgress(state);
}

export function fireTaskTerminal<TState, TResult>(
  firedKeys: Set<string>,
  taskKey: string,
  state: TState,
  callbacks: TaskTerminalCallbacks<TState, TResult>
): void {
  if (!taskKey || firedKeys.has(taskKey)) {
    return;
  }
  firedKeys.add(taskKey);
  if (!callbacks.pickResult) {
    callbacks.onFailed?.(state);
    return;
  }
  let value: TResult | undefined;
  try {
    value = callbacks.pickResult(state);
  } catch (error) {
    callbacks.onError?.(error);
    return;
  }
  if (value === undefined) {
    if (callbacks.onFailed) {
      callbacks.onFailed(state);
    } else {
      callbacks.onError?.(new Error("Task completed without a result"));
    }
    return;
  }
  callbacks.onCompleted?.(value);
}
