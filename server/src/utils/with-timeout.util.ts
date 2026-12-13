import { logger } from "./logger";

export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  message: string
): Promise<T> {
  const startEpoch = Date.now();
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      logger.warn(
        `[withTimeout] TIMED OUT after ${Date.now() - startEpoch}ms (budget ${timeoutMs}ms): ${message}`
      );
      reject(new Error(message));
    }, timeoutMs);

    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

export interface AbortTimeoutContext {
  label?: string;
}

export function withAbortTimeout<T>(
  operation: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
  message: string,
  context?: AbortTimeoutContext
): Promise<T> {
  const label = context?.label ?? "operation";
  const startEpoch = Date.now();
  const controller = new AbortController();
  let settled = false;

  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      if (settled) {
        return;
      }
      settled = true;
      logger.warn(
        `[withAbortTimeout] TIMED OUT ${label} after ${Date.now() - startEpoch}ms (budget ${timeoutMs}ms): ${message}`
      );
      try {
        controller.abort(new Error(message));
      } catch {
        controller.abort();
      }
      reject(new Error(message));
    }, timeoutMs);

    operation(controller.signal).then(
      (value) => {
        if (settled) {
          return;
        }
        settled = true;
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        if (settled) {
          return;
        }
        settled = true;
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}
