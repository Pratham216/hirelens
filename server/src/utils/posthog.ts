import { PostHog } from "posthog-node";
import { isLocalEnv } from "./app-env";

const apiKey = process.env.POSTHOG_API_KEY;
const host = process.env.POSTHOG_HOST || "https://us.i.posthog.com";

const posthog =
  apiKey && !isLocalEnv
    ? new PostHog(apiKey, { host, flushAt: 20, flushInterval: 10_000 })
    : null;

export const captureEvent = (
  distinctId: string | null | undefined,
  event: string,
  properties: Record<string, unknown> = {}
) => {
  if (posthog) {
    posthog.capture({
      distinctId: distinctId || "anonymous",
      event,
      properties: {
        ...properties,
        $lib: "hirelens-server",
      },
    });
  }
};

export const captureException = (
  distinctId: string | null | undefined,
  error: unknown,
  properties: Record<string, unknown> = {}
) => {
  if (posthog) {
    const rawMessage =
      typeof error === "string" ? error : "Unknown worker error";
    posthog.capture({
      distinctId: distinctId || "anonymous",
      event: "$exception",
      properties: {
        ...properties,
        $exception_message: error instanceof Error ? error.message : rawMessage,
        $exception_stack: error instanceof Error ? error.stack : undefined,
        $exception_type: error instanceof Error ? error.name : typeof error,
        $lib: "hirelens-server",
      },
    });
  }
};

process.on("SIGINT", async () => {
  if (posthog) {
    await posthog.shutdown();
  }
});

process.on("SIGTERM", async () => {
  if (posthog) {
    await posthog.shutdown();
  }
});
