import { markGradingTaskCancelled } from "@queries/cv-grading.queries";
import { deleteManyJobApplications } from "@queries/job-application.queries";
import { cleanupDeletedApplications } from "../../services/bulk-import/cleanup-deleted-applications.util";
import type { JobAppDoc } from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";
import { redisCancelStore } from "../../utils/cancellation.redis";

async function checkAndHandleCancellation(
  taskId: string,
  jobApplications: JobAppDoc[],
  _phase: string
): Promise<boolean> {
  const isCancelled = await redisCancelStore.isCancelled(taskId);
  if (isCancelled) {
    if (jobApplications.length > 0) {
      const ids = jobApplications.map((app) => app._id);
      await deleteManyJobApplications({
        _id: { $in: ids },
      });

      await cleanupDeletedApplications(ids.map((id) => id.toString()));
    }
    return true;
  }
  return false;
}

export async function handleCancellationCheck(
  taskId: string,
  jobApplications: JobAppDoc[],
  phase: string
): Promise<boolean> {
  const isCancelled = await checkAndHandleCancellation(
    taskId,
    jobApplications,
    phase
  );
  if (isCancelled) {
    await markGradingTaskCancelled(taskId);
    return true;
  }
  return false;
}
