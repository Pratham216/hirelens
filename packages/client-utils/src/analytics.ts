import { createPosthogOptions } from "./create-posthog-options";
import { createErrorHandlers, type PostHogLike } from "./error-handlers";

export interface CreateAnalyticsInput {
  posthog: PostHogLike & {
    __loaded?: boolean;
    init?: (
      key: string,
      options: ReturnType<typeof createPosthogOptions>
    ) => void;
  };
  getUserId: () => string | undefined;
  posthogKey: string;
  apiHost: string;
  enabled: boolean;
  sessionSampleRate: number;
}

export function createAnalytics(input: CreateAnalyticsInput) {
  const {
    posthog,
    getUserId,
    posthogKey,
    apiHost,
    enabled,
    sessionSampleRate,
  } = input;
  const posthogOptions = createPosthogOptions({ apiHost, sessionSampleRate });

  function initAnalytics(): void {
    if (enabled && !posthog.__loaded) {
      posthog.init?.(posthogKey, posthogOptions);
    }
  }

  const { captureError, initErrorHandlers } = createErrorHandlers(
    posthog,
    getUserId
  );

  const analytics = {
    captureEvent: (
      event: string,
      properties?: Record<string, unknown>
    ): void => {
      if (posthog.__loaded) {
        posthog.capture(event, properties);
      }
    },
    captureException: (
      error: Error | unknown,
      context?: Record<string, unknown>
    ): void => {
      captureError(error, context);
    },
    capturePageview: (
      event: "$pageview",
      properties: Record<string, string>
    ): void => {
      if (posthog.__loaded) {
        posthog.capture(event, properties);
      }
    },
  };

  return {
    posthogOptions,
    initAnalytics,
    captureError,
    initErrorHandlers,
    analytics,
  };
}
