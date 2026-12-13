import { logger } from "./logger";

const PING_INTERVAL_MS = 10 * 60 * 1000;

/**
 * Render's free plan sleeps a service after 15 minutes without inbound
 * traffic. Pinging our own public URL every 10 minutes counts as inbound
 * traffic and keeps it awake. Runs only on Render (RENDER_EXTERNAL_URL is set
 * by Render); set KEEP_AWAKE=false to turn it off.
 */
export const startKeepAwake = () => {
  const baseUrl = process.env.RENDER_EXTERNAL_URL;
  if (!baseUrl || process.env.KEEP_AWAKE === "false") {
    return;
  }
  const url = `${baseUrl.replace(/\/$/, "")}/api/v1/health`;

  const timer = setInterval(() => {
    fetch(url, { signal: AbortSignal.timeout(30_000) })
      .then((res) => {
        if (!res.ok) {
          logger.warn("Keep-awake ping got a non-OK status", {
            status: res.status,
          });
        }
      })
      .catch((error: unknown) => {
        logger.warn("Keep-awake ping failed", {
          error: error instanceof Error ? error.message : String(error),
        });
      });
  }, PING_INTERVAL_MS);
  timer.unref();

  logger.info("Keep-awake ping enabled", { url, everyMinutes: 10 });
};
