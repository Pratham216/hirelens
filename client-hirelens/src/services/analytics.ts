import { createAnalytics } from "@hirelens/client-utils/analytics";
import posthog from "posthog-js";
import { getUserId } from "@/api/auth-token";
import { ENV } from "@/config/env";

const { initAnalytics, captureError, initErrorHandlers, analytics } =
  createAnalytics({
    posthog,
    getUserId,
    posthogKey: ENV.POSTHOG.KEY,
    apiHost: ENV.POSTHOG.HOST,
    enabled: ENV.POSTHOG.ENABLED,
    sessionSampleRate: 0.02,
  });

export { analytics, captureError, initAnalytics, initErrorHandlers };
