import { REALTIME_EVENTS } from "@hirelens/contracts/realtime-events";
import {
  markParsingTaskCompleted,
  markParsingTaskProcessing,
} from "@queries/resume-parsing-task.queries";
import { parseResumeWithPrathamFallback } from "@services/resume-score/parse-resume-with-pratham-fallback.service";
import type { Job } from "bullmq";
import type { ResumeParserFlow } from "../../constants/parsing-engine-allowlist.constants";
import type { ParsedResume } from "../../services/openai/utils/gpt-resume-post-processing/post-processor-types.util";
import { parseResumeWithWhiteTableOnly } from "../../services/resume-score/parse-resume-with-whitetable-only.util";
import type { ResumeParsingJobData } from "../../types/queues-resume-parsing-job-data.type";
import { emitProcessingEvent } from "../../utils/emit-to-room.util";
import { logger } from "../../utils/logger";

export async function processResumeParsingJob(
  job: Job<ResumeParsingJobData>
): Promise<void> {
  const { taskId, fileUrl, parserFlow: requestedFlow, userId = "" } = job.data;
  const parserFlow: ResumeParserFlow =
    requestedFlow === "whitetable" || requestedFlow === "pratham"
      ? requestedFlow
      : "pratham";

  const startTime = Date.now();
  logger.info(
    `Resume parsing job started task=${taskId} engine=${parserFlow} attempt=${job.attemptsMade + 1}`
  );

  const runParseAttempt = async (): Promise<ParsedResume> => {
    await markParsingTaskProcessing(taskId, {
      parserFlow,
      clearError: job.attemptsMade > 0,
    });

    emitProcessingEvent(REALTIME_EVENTS.PROCESSING_PROGRESS, userId, taskId, {
      status: "processing",
    });

    if (parserFlow === "whitetable") {
      return parseResumeWithWhiteTableOnly(fileUrl);
    }
    return parseResumeWithPrathamFallback(fileUrl, {
      taskId,
      context: "QUEUE WORKER",
      checkFabricatedParse: true,
    });
  };

  let parsed: ParsedResume;
  try {
    parsed = await runParseAttempt();
  } catch (error: unknown) {
    const err = error as {
      name?: string;
      message?: string;
      status?: number;
      code?: string | number;
      response?: { status?: number; headers?: Record<string, string> };
    };
    logger.error(
      `Resume parsing job failed task=${taskId} engine=${parserFlow} durationMs=${Date.now() - startTime} status=${err?.status ?? err?.response?.status ?? "?"} code=${err?.code ?? "?"} name=${err?.name ?? "?"} message=${err?.message ?? String(error)}`
    );
    return Promise.reject(error);
  }

  const durationMs = Date.now() - startTime;
  logger.info(
    `Resume parsing job completed task=${taskId} engine=${parserFlow} durationMs=${durationMs}`
  );
  await markParsingTaskCompleted(taskId, {
    result: parsed,
    parserFlow,
    durationMs,
  });

  emitProcessingEvent(REALTIME_EVENTS.PROCESSING_COMPLETED, userId, taskId, {
    taskId,
    userId,
    result: parsed,
  });
}
