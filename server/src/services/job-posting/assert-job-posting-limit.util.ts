import { countPostedJobsByAuthor } from "@queries/job-description.queries";
import { findUserHrWithOrgByUserId } from "@queries/user-hr.queries";
import { StatusCodes } from "../../constants/status-codes";
import { httpError } from "../../utils/http-error.util";

export const FREE_JOB_POSTING_LIMIT = 3;

const LIMIT_MESSAGE =
  "Free job posting limit reached. Subscribe to post more jobs.";

function organisationIsSubscribed(organisation: unknown): boolean {
  if (!organisation || typeof organisation !== "object") {
    return false;
  }
  const record = organisation as { isSubscribed?: unknown };
  return record.isSubscribed === true;
}

export async function assertCanCreateJobPosting(
  userId: unknown
): Promise<void> {
  const userHr = await findUserHrWithOrgByUserId(userId);
  if (organisationIsSubscribed(userHr?.organisationId)) {
    return;
  }

  const postedJobs = await countPostedJobsByAuthor(userId);
  if (postedJobs >= FREE_JOB_POSTING_LIMIT) {
    return Promise.reject(
      httpError(LIMIT_MESSAGE, StatusCodes.FORBIDDEN, "JOB_POSTING_LIMIT")
    );
  }
}
