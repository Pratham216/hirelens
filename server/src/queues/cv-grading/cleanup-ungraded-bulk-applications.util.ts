import { findGradingTaskApplicationIds } from "@queries/cv-grading.queries";
import {
  deleteManyJobApplications,
  findUngradedBulkApplicationIds,
} from "@queries/job-application.queries";
import { cleanupDeletedApplications } from "../../services/bulk-import/cleanup-deleted-applications.util";
import { logger } from "../../utils/logger";

async function removeUngradedBulkApplications(taskId: string): Promise<number> {
  const applicationIds = await findGradingTaskApplicationIds(taskId);
  if (applicationIds.length === 0) {
    return 0;
  }
  const ungradedIds = await findUngradedBulkApplicationIds(applicationIds);
  if (ungradedIds.length === 0) {
    return 0;
  }
  await deleteManyJobApplications({ _id: { $in: ungradedIds } });
  await cleanupDeletedApplications(ungradedIds);
  logger.info(
    `[Queue Worker] Removed ${ungradedIds.length} ungraded bulk application(s) for task ${taskId}`
  );
  return ungradedIds.length;
}

export function cleanupUngradedBulkApplications(
  taskId: string
): Promise<number> {
  return removeUngradedBulkApplications(taskId).then(
    (count) => count,
    (error: unknown) => {
      logger.error(
        `[Queue Worker] Failed to remove ungraded bulk applications for task ${taskId}:`,
        error
      );
      return 0;
    }
  );
}
