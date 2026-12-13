import { deleteManyJobApplications } from "@queries/job-application.queries";
import {
  assertCancelImportAccess,
  findDeletableImportedApplicationIds,
} from "@queries/job-application-import.queries";
import { findJobLeanById } from "@queries/job-description.queries";
import { StatusCodes } from "../../constants/status-codes";

import { cleanupDeletedApplications } from "./cleanup-deleted-applications.util";

export interface CancelBulkImportFlowResult {
  message: string;
  deletedCount: number;
  status: number;
}

export async function runCancelBulkImportFlow(input: {
  userId: string;
  targetJobId: string;
  applicationIds: unknown;
}): Promise<CancelBulkImportFlowResult> {
  const { applicationIds } = input as { applicationIds: unknown };
  if (!Array.isArray(applicationIds) || applicationIds.length === 0) {
    return {
      message: "No applications to remove",
      deletedCount: 0,
      status: StatusCodes.OK,
    };
  }

  const allowed = await assertCancelImportAccess({
    userId: input.userId,
    targetJobId: input.targetJobId,
  });
  await findJobLeanById(input.targetJobId).orFail();
  if (!allowed) {
    await findJobLeanById("000000000000000000000000").orFail();
  }

  const deletableIds = await findDeletableImportedApplicationIds(
    applicationIds,
    input.targetJobId
  );
  const deleteResult = await deleteManyJobApplications({
    _id: { $in: deletableIds },
  });

  await cleanupDeletedApplications(deletableIds);

  return {
    message: "Import cancelled and candidates removed",
    deletedCount: deleteResult.deletedCount ?? 0,
    status: StatusCodes.OK,
  };
}
