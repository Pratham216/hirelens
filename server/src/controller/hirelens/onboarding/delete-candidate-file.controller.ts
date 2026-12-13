import { candidateFileResponseSchema } from "@hirelens/contracts/rest-onboarding";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import {
  assertCanDeleteFileFlow,
  loadDeletableFileRecordFlow,
  removeUploadedFileFlow,
} from "../../../services/candidate-profile/candidate-files.service";
import { firstParam } from "../../../utils/first-param.util";
import { respondWith } from "../../../utils/respond-with.util";

export const deleteCandidateFile = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const candidateId = firstParam(req.params.candidateId) ?? "";
    const fileId = firstParam(req.params.fileId) ?? "";

    const {
      doc: candidateDoc,
      isJobApplication,
      files,
      fileIndex,
    } = await loadDeletableFileRecordFlow(candidateId, fileId);

    await assertCanDeleteFileFlow({
      files,
      fileIndex,
      isJobApplication,
      candidateDoc,
      callerId: String(authedUser(res)._id),
    });

    await removeUploadedFileFlow(candidateDoc, files, fileIndex);

    respondWith(
      res,
      candidateFileResponseSchema,
      {
        statusCode: StatusCodes.OK,
        message: "File deleted successfully",
        data: {
          candidateId,
          fileId,
        },
      },
      StatusCodes.OK
    );
  }
);
