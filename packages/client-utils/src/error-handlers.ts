export interface PostHogLike {
  __loaded?: boolean;
  captureException?: (error: Error, context?: Record<string, unknown>) => void;
  capture: (event: string, properties?: Record<string, unknown>) => void;
}

export interface ErrorContext {
  url?: string;
  userAgent?: string;
  timestamp?: string;
  route?: string;
  userId?: string;
  [key: string]: unknown;
}

function getCurrentRoute(): string {
  return window.location.pathname;
}

function buildErrorContext(
  getUserId: (() => string | undefined) | undefined,
  additionalContext?: Record<string, unknown>
): ErrorContext {
  return {
    url: window.location.href,
    userAgent: navigator.userAgent,
    timestamp: new Date().toISOString(),
    route: getCurrentRoute(),
    userId: getUserId?.(),
    ...additionalContext,
  };
}

export interface ErrorHandlers {
  captureError: (
    error: Error | unknown,
    context?: Record<string, unknown>
  ) => void;
  initErrorHandlers: () => void;
  setupGlobalErrorHandler: () => void;
  setupUnhandledRejectionHandler: () => void;
}

export function createErrorHandlers(
  posthog: PostHogLike,
  getUserId?: () => string | undefined
): ErrorHandlers {
  function captureErrorToPostHog(
    error: Error | string,
    errorInfo?: {
      componentStack?: string;
      errorBoundary?: string;
      [key: string]: unknown;
    }
  ): void {
    if (!posthog.__loaded) {
      return;
    }

    const errorObj = typeof error === "string" ? new Error(error) : error;

    const context = {
      ...buildErrorContext(getUserId, errorInfo),
      ...(errorInfo?.componentStack && {
        $exception_component_stack: errorInfo.componentStack,
      }),
      ...(errorInfo?.errorBoundary && {
        $exception_error_boundary: errorInfo.errorBoundary,
      }),
    };

    if (typeof posthog.captureException === "function") {
      posthog.captureException(errorObj, context);
    } else {
      posthog.capture("$exception", {
        $exception_message: errorObj.message,
        $exception_type: errorObj.name,
        $exception_stack: errorObj.stack,
        ...context,
      });
    }
  }

  function handleUncaughtError(
    error: Error | string,
    source?: string,
    lineno?: number,
    colno?: number
  ): void {
    if (error instanceof Error) {
      captureErrorToPostHog(error, {
        source,
        lineno,
        colno,
        errorType: "uncaught_error",
      });
    } else {
      captureErrorToPostHog(String(error), {
        source,
        lineno,
        colno,
        errorType: "uncaught_error",
      });
    }
  }

  function setupGlobalErrorHandler(): void {
    window.addEventListener("error", (event: ErrorEvent) => {
      const error = event.error ?? new Error(event.message);
      handleUncaughtError(error, event.filename, event.lineno, event.colno);
    });
  }

  function setupUnhandledRejectionHandler(): void {
    window.addEventListener(
      "unhandledrejection",
      (event: PromiseRejectionEvent) => {
        const error =
          event.reason instanceof Error
            ? event.reason
            : new Error(String(event.reason));

        captureErrorToPostHog(error, {
          errorType: "unhandled_promise_rejection",
          reason: String(event.reason),
        });
      }
    );
  }

  function initErrorHandlers(): void {
    setupGlobalErrorHandler();
    setupUnhandledRejectionHandler();
  }

  function captureError(
    error: Error | unknown,
    context?: Record<string, unknown>
  ): void {
    if (error instanceof Error) {
      captureErrorToPostHog(error, context);
    } else {
      captureErrorToPostHog(String(error), context);
    }
  }

  return {
    captureError,
    initErrorHandlers,
    setupGlobalErrorHandler,
    setupUnhandledRejectionHandler,
  };
}
