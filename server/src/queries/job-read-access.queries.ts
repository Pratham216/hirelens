import { resolveTalentPoolRecruiterIds } from "./helpers/talent-pool-recruiters.helper";
import { findJobAccessRefById } from "./job-description.queries";
import { findUserHrLeanByUserId } from "./user-hr.queries";

const NO_JOB_ID = "000000000000000000000000";

export interface JobOwnershipRef {
  added_by?: unknown;
  organisationId?: unknown;
}

const refId = (value: unknown): string => {
  if (
    value &&
    typeof value === "object" &&
    "_id" in value &&
    value._id !== value
  ) {
    return refId(value._id);
  }
  return value ? String(value) : "";
};

export async function canRecruiterReadJob(
  job: JobOwnershipRef,
  userId: unknown
): Promise<boolean> {
  const callerId = String(userId);
  const ownerId = refId(job.added_by);
  if (ownerId !== "" && ownerId === callerId) {
    return true;
  }

  const callerHr = await findUserHrLeanByUserId(userId, "role organisationId");
  if (!callerHr || callerHr.role === "client") {
    return false;
  }

  const jobOrgId = refId(job.organisationId);
  if (jobOrgId !== "" && jobOrgId === refId(callerHr.organisationId)) {
    return true;
  }
  if (ownerId === "") {
    return false;
  }

  const recruiterIds = await resolveTalentPoolRecruiterIds(callerId, undefined);
  return recruiterIds.some((id) => String(id) === ownerId);
}

export async function assertRecruiterCanReadJob(
  job: JobOwnershipRef,
  userId: unknown
): Promise<void> {
  if (!(await canRecruiterReadJob(job, userId))) {
    await findJobAccessRefById(NO_JOB_ID).orFail();
  }
}
