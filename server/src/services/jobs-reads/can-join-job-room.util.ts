import { findJobAccessPairById } from "@queries/job-description.queries";
import { findUserHrOrgId } from "@queries/user-hr.queries";

export async function canJoinJobRoom(
  userId: string,
  jobId: string
): Promise<boolean> {
  const job = await findJobAccessPairById(jobId);
  if (!job) {
    return false;
  }

  if (job.added_by?.toString() === userId) {
    return true;
  }

  if (!job.organisationId) {
    return false;
  }

  const organisationId = await findUserHrOrgId(userId);
  return organisationId?.toString() === job.organisationId.toString();
}
