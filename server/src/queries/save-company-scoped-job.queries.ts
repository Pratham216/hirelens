import { StatusCodes } from "../constants/status-codes";
import { Organisation } from "../model/organisation.model";
import { httpError } from "../utils/http-error.util";
import { runInTransaction } from "../utils/mongo-transaction.util";
import type { JobDescriptionHydrated } from "./job-description.queries";

export async function saveCompanyScopedJob(job: JobDescriptionHydrated) {
  return await runInTransaction(async (session) => {
    const result = await Organisation.updateOne(
      {
        _id: job.organisationId,
        ...(job.organizationProfileId
          ? { "organizationProfiles.profileId": job.organizationProfileId }
          : {}),
      },
      { $inc: { companyReferenceVersion: 1 } },
      { session }
    );
    if (result.matchedCount !== 1) {
      return Promise.reject(
        httpError("Company profile no longer exists", StatusCodes.CONFLICT)
      );
    }
    return job.save({ session });
  });
}
