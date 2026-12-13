import { upsertResumeParsingTaskByDedupKey } from "@queries/resume-parsing-task.queries";
import { resumeParsingQueue } from "../../queues/resume-parsing.queue-worker";
import { toBullJobId } from "../../queues/utils/bull-job-id.util";
import { fingerprintHash } from "../../utils/fingerprint-hash.util";

import { normalizeUrlForDedupe } from "../../utils/normalize-url-for-dedupe.util";
import { resolveAllowedParserFlow } from "../../utils/resolve-allowed-parser-flow.util";
import { acquireIdempotentTask } from "../idempotency/idempotent-task.service";

const RESUME_PARSING_TASK_STALE_MS = 15 * 60 * 1000;

function buildResumeParsingDedupKey(fingerprintSource: unknown): string {
  const hash = fingerprintHash(JSON.stringify(fingerprintSource ?? null));
  return `resume-parse:${hash}`;
}

export async function enqueueResumeParsing(options: {
  fileUrl: string;
  requestedFlow?: "whitetable" | "pratham";
  userEmail?: string;
  userId?: string;
}): Promise<{ taskId: string; parserFlow: "whitetable" | "pratham" }> {
  const parserFlow = resolveAllowedParserFlow(
    options.requestedFlow,
    options.userEmail
  );

  const dedupKey = buildResumeParsingDedupKey({
    fileUrl: normalizeUrlForDedupe(options.fileUrl),
    parserFlow,
  });

  const { row } = await acquireIdempotentTask({
    upsert: () =>
      upsertResumeParsingTaskByDedupKey(dedupKey, {
        fileUrl: options.fileUrl,
        parserFlow,
      }),
    staleMs: RESUME_PARSING_TASK_STALE_MS,
    dispatch: async (task) => {
      const taskId = task._id.toString();
      await resumeParsingQueue.add(
        "parse-resume",
        {
          taskId,
          fileUrl: options.fileUrl,
          parserFlow,
          userId: options.userId || undefined,
        },
        { jobId: toBullJobId(dedupKey) }
      );
    },
  });

  return { taskId: row._id.toString(), parserFlow };
}
