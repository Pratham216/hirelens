import { fork } from "node:child_process";
import type { RenderPdfPagesReply } from "../../../types/render-pdf-pages-reply.type";
import type { RenderPdfPagesRequest } from "../../../types/render-pdf-pages-request.type";
import { logger } from "../../../utils/logger";

export const PDF_RENDER_TIMEOUT_MS = 60_000;

const MAX_CONCURRENT_PDF_RENDERS = 2;

const PDF_RENDER_QUEUE_TIMEOUT_MS = 90_000;

const CHILD_SCRIPT_PATH = require.resolve("./render-pdf-pages.child");

let activeRenders = 0;
const waitingRenders: Array<() => void> = [];

function acquireRenderSlot(): Promise<void> {
  if (activeRenders < MAX_CONCURRENT_PDF_RENDERS) {
    activeRenders += 1;
    return Promise.resolve();
  }
  logger.info(
    `[PDF Render] waiting for slot active=${activeRenders} queued=${waitingRenders.length + 1}`
  );
  return new Promise<void>((resolve, reject) => {
    const waiter = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      const index = waitingRenders.indexOf(waiter);
      if (index !== -1) {
        waitingRenders.splice(index, 1);
      }
      logger.warn(
        `[PDF Render] slot wait timed out after ${PDF_RENDER_QUEUE_TIMEOUT_MS / 1000}s queued=${waitingRenders.length}`
      );
      reject(
        new Error(
          `PDF rendering queue wait timed out after ${PDF_RENDER_QUEUE_TIMEOUT_MS / 1000}s`
        )
      );
    }, PDF_RENDER_QUEUE_TIMEOUT_MS);
    waitingRenders.push(waiter);
  });
}

function releaseRenderSlot(): void {
  const next = waitingRenders.shift();
  if (next) {
    next();
    return;
  }
  activeRenders -= 1;
}

function toBuffer(page: Uint8Array): Buffer {
  return Buffer.from(page.buffer, page.byteOffset, page.byteLength);
}

function runRenderChild(request: RenderPdfPagesRequest): Promise<Buffer[]> {
  return new Promise<Buffer[]>((resolve, reject) => {
    const child = fork(CHILD_SCRIPT_PATH, [], {
      serialization: "advanced",
      stdio: ["ignore", "inherit", "inherit", "ipc"],
    });
    let settled = false;

    const settle = (finish: () => void) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      finish();
    };

    const timer = setTimeout(() => {
      settle(() =>
        reject(
          new Error(
            `PDF rendering timed out after ${PDF_RENDER_TIMEOUT_MS / 1000}s`
          )
        )
      );
      child.kill("SIGKILL");
    }, PDF_RENDER_TIMEOUT_MS);

    child.once("message", (reply: RenderPdfPagesReply) => {
      settle(() => {
        if (reply.ok) {
          resolve(reply.pages.map(toBuffer));
        } else {
          reject(new Error(reply.error));
        }
      });
    });

    child.once("error", (error: Error) => {
      settle(() => reject(error));
      child.kill("SIGKILL");
    });

    child.once("close", (code, signal) => {
      settle(() =>
        reject(
          new Error(
            `PDF renderer exited unexpectedly (code ${code}, signal ${signal})`
          )
        )
      );
    });

    child.send(request);
  });
}

export async function renderPdfPagesIsolated(
  filePath: string,
  viewportScale: number
): Promise<Buffer[]> {
  await acquireRenderSlot();
  try {
    return await runRenderChild({ filePath, viewportScale });
  } finally {
    releaseRenderSlot();
  }
}
