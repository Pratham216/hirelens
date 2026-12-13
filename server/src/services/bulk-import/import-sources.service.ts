import {
  assertCancelImportAccess,
  findImportSourceJobs,
  normalizeQueryIdList,
  resolveImportGradingAccess,
  resolveImportRecruiterContext,
} from "@queries/job-application-import.queries";
import { findJobLeanById } from "@queries/job-description.queries";

export async function getImportSourceJobsFlow(
  userId: string,
  userEmail: string | undefined,
  query: { excludeJobId?: string; sourcingUserId?: string | string[] }
): Promise<Awaited<ReturnType<typeof findImportSourceJobs>>> {
  const sourcingUserIds = normalizeQueryIdList(query.sourcingUserId);
  const { recruiterUserIds, sourcingOptions, nameByUserId } =
    await resolveImportRecruiterContext(userId, userEmail);
  return findImportSourceJobs({
    recruiterUserIds,
    sourcingUserIds,
    excludeJobId: query.excludeJobId,
    sourcingOptions,
    nameByUserId,
  });
}

export async function resolveImportGradingAccessFlow(
  ...args: Parameters<typeof resolveImportGradingAccess>
): Promise<Awaited<ReturnType<typeof resolveImportGradingAccess>>> {
  return await resolveImportGradingAccess(...args);
}

export async function assertImportJobExists(jobId: string): Promise<void> {
  await findJobLeanById(jobId).orFail();
}

export async function assertCancelImportAccessFlow(
  ...args: Parameters<typeof assertCancelImportAccess>
): Promise<Awaited<ReturnType<typeof assertCancelImportAccess>>> {
  return await assertCancelImportAccess(...args);
}
