import { saveDocument } from "@queries/cross-model/transactions.queries";
import {
  findApplicationJobRefById,
  findJobApplicationDocById,
} from "@queries/job-application.queries";
import { emitBackgroundCvStatus } from "../../../utils/emit-background-cv-status.util";
import { getErrorMessage } from "../../../utils/error-handler";

export async function checkIfAlreadyProcessed(
  jobApplicationId: string
): Promise<boolean> {
  const existingJobApplication =
    await findJobApplicationDocById(jobApplicationId).exec();
  if (
    existingJobApplication?.cvGrading?.profile_details?.summary &&
    Array.isArray(existingJobApplication.cvGrading.profile_details.summary) &&
    existingJobApplication.cvGrading.profile_details.summary.length > 0 &&
    !existingJobApplication.cvGrading.profile_details.summary[0].includes(
      "Initial CV analysis completed"
    )
  ) {
    return true;
  }
  return false;
}

export async function markApplicationAsFailed(
  jobApplicationId: string,
  error: unknown,
  userId?: string
): Promise<void> {
  const failedJobApplication =
    await findJobApplicationDocById(jobApplicationId).exec();
  if (failedJobApplication) {
    failedJobApplication.set("backgroundProcessingFailed", true);
    failedJobApplication.set("backgroundProcessingFailedAt", new Date());
    failedJobApplication.set(
      "backgroundProcessingError",
      getErrorMessage(error)
    );
    await saveDocument(failedJobApplication);
    const jobRef = await findApplicationJobRefById(jobApplicationId);
    emitBackgroundCvStatus({
      status: "failed",
      userId,
      jobApplicationId,
      jobId: jobRef?.jobId?.toString() ?? null,
      error,
    });
  }
}
