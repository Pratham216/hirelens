import {
  completeBackgroundCvProcessingClaim,
  extendBackgroundCvProcessingClaim,
  findApplicationJobRefById,
} from "@queries/job-application.queries";
import {
  acquireClaimOnce,
  mintClaimToken,
} from "@services/idempotency/claim-once.service";
import { withHeartbeat } from "../../queues/utils/heartbeat.util";
import type { CVGradingLike } from "../../types/openai-services-cv-grading-like.type";
import type { QueueBackgroundCVProcessingArgs } from "../../types/openai-services-queue-background-cv-processing-args.type";
import { emitBackgroundCvStatus } from "../../utils/emit-background-cv-status.util";

import { openai } from "../external/adapters/openai-external.adapter";
import { generateSummaryBackground } from "./utils/background-cv-processing-helpers";
import { checkIfAlreadyProcessed } from "./utils/background-cv-processing-lifecycle.util";
import { saveBackgroundProcessingResults } from "./utils/save-background-processing-results.util";

export type BackgroundCvProcessingOutcome =
  | "skipped"
  | "already-processed"
  | "processed"
  | "failed";

export function queueBackgroundCVProcessing({
  JDGrading,
  finalCVGrading,
  job_application_id,
  technical_skill,
  isCreateInterviewByJDandCV,
  userId,
  jdUrl,
  cvUrl,
}: QueueBackgroundCVProcessingArgs): Promise<{
  ownerToken: string;
  outcome: BackgroundCvProcessingOutcome;
  jobId: string | null;
}> {
  return (async () => {
    const ownerToken = mintClaimToken();
    const { won } = await acquireClaimOnce(job_application_id, ownerToken);
    if (!won) {
      return { ownerToken, outcome: "skipped" as const, jobId: null };
    }
    const isAlreadyProcessed =
      await checkIfAlreadyProcessed(job_application_id);
    if (isAlreadyProcessed) {
      await completeBackgroundCvProcessingClaim(job_application_id, ownerToken);
      return {
        ownerToken,
        outcome: "already-processed" as const,
        jobId: null,
      };
    }

    const jobRef = await findApplicationJobRefById(job_application_id);
    const jobId = jobRef?.jobId?.toString() ?? null;

    emitBackgroundCvStatus({
      status: "progress",
      userId,
      jobApplicationId: job_application_id,
      jobId,
    });

    await withHeartbeat(
      () =>
        processBackgroundCVTasks(
          technical_skill,
          finalCVGrading,
          job_application_id,
          isCreateInterviewByJDandCV,
          userId,
          JDGrading,
          jdUrl,
          cvUrl
        ),
      () => extendBackgroundCvProcessingClaim(job_application_id, ownerToken)
    );

    return { ownerToken, outcome: "processed" as const, jobId };
  })();
}

export async function finishBackgroundCvProcessing(params: {
  job_application_id: string;
  ownerToken: string;
  userId?: string;
  jobId?: string | null;
}): Promise<void> {
  emitBackgroundCvStatus({
    status: "completed",
    userId: params.userId,
    jobApplicationId: params.job_application_id,
    jobId: params.jobId,
  });
  await completeBackgroundCvProcessingClaim(
    params.job_application_id,
    params.ownerToken
  );
}

async function processBackgroundCVTasks(
  technicalSkill: string[],
  finalCVGrading: unknown,
  jobApplicationId: string,
  isCreateInterviewByJDandCV: boolean,
  userId: string | undefined,
  JDGrading: unknown,
  jdUrl: string | undefined,
  cvUrl: string | undefined
): Promise<void> {
  const technicalSkillResult = { technical_skill: technicalSkill };

  const summaryResult = await generateSummaryBackground(
    openai,
    finalCVGrading as CVGradingLike | null | undefined,
    jobApplicationId
  );

  await saveBackgroundProcessingResults({
    isCreateInterviewByJDandCV,
    jobApplicationId,
    userId,
    technicalSkillResult,
    summaryResult,
    finalCVGrading,
    jdGrading: JDGrading,
    jdUrl,
    cvUrl,
  });
}
