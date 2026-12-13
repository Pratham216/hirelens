import {
  candidateFileResponseSchema,
  uploadCandidateFileSchema,
} from "@hirelens/contracts/rest-onboarding";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import {
  assertCanUploadFileFlow,
  findCandidateFileDocFlow,
  persistUploadedFileFlow,
} from "../../../services/candidate-profile/candidate-files.service";
import { firstParam } from "../../../utils/first-param.util";
import { respondWith } from "../../../utils/respond-with.util";

export const uploadCandidateFile = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const candidateId = firstParam(req.params.candidateId) ?? "";
    const { fileName, fileUrl, contentType } = uploadCandidateFileSchema.parse(
      req.body
    );
    const actor = authedUser(res);

    const candidateDoc = await findCandidateFileDocFlow(candidateId);

    await assertCanUploadFileFlow(candidateDoc, String(actor._id));

    const fileData = await persistUploadedFileFlow(
      candidateDoc,
      { name: fileName, url: fileUrl, contentType },
      actor._id,
      actor.name ?? ""
    );

    respondWith(
      res,
      candidateFileResponseSchema,
      {
        statusCode: StatusCodes.OK,
        message: "File uploaded successfully",
        data: fileData,
      },
      StatusCodes.OK
    );
  }
);
