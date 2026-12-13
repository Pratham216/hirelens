import app from "./index";
import { closeQueuesAndWorkers } from "./queues/utils/define-queue.util";
import { closeSocketRedis, initializeSocket } from "./socket";
import { closeRedisClient } from "./utils/connect-redis";
import { closeRedisEmitter } from "./utils/emit-to-room.util";
import { startKeepAwake } from "./utils/keep-awake.util";
import { logger } from "./utils/logger";

const port = process.env.PORT || 8000;

const server = app.listen(port);

initializeSocket(server);
startKeepAwake();

server.on("error", (error: NodeJS.ErrnoException) => {
  logger.error("Server error:", error);
  process.exit(1);
});

server.setTimeout(120_000);

let shuttingDown = false;

const gracefulShutdown = (signal: string, exitCode = 0) => {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  server.close((err) => {
    if (err) {
      logger.error("Error during server shutdown:", err);
      process.exit(1);
      return;
    }
    Promise.all([
      closeQueuesAndWorkers(),
      closeSocketRedis(),
      closeRedisEmitter(),
      closeRedisClient(),
    ]).then(
      () => {
        process.exit(exitCode);
      },
      (error: unknown) => {
        logger.error("Error closing Redis connections:", error);
        process.exit(1);
      }
    );
  });

  setTimeout(() => {
    logger.error("Forced shutdown after timeout", { signal });
    process.exit(1);
  }, 10_000);
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

process.on("unhandledRejection", (reason: unknown) => {
  logger.error("Unhandled promise rejection", {
    source: "process",
    error: reason instanceof Error ? reason.message : String(reason),
    stack: reason instanceof Error ? reason.stack : undefined,
  });
});

process.on("uncaughtException", (error: Error) => {
  logger.error("Uncaught exception, shutting down", {
    source: "process",
    error: error.message,
    stack: error.stack,
  });
  gracefulShutdown("uncaughtException", 1);
});
