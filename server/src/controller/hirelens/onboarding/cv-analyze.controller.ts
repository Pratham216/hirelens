import {
  cvAnalyzeResponseSchema,
  uploadCvBodySchema,
} from "@hirelens/contracts/rest-onboarding";
import { enqueueFileConversion } from "@services/file-conversion/enqueue-file-conversion.service";
import { enqueueResumeParsing } from "@services/resume-score/enqueue-resume-parsing.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { respondWith } from "../../../utils/respond-with.util";

export const cvAnalyze = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { fileUrl: providedFileUrl } = uploadCvBodySchema.parse(req.body);

    const validFileUrl = providedFileUrl;

    const user = authedUser(res);
    const { taskId } = await enqueueResumeParsing({
      fileUrl: validFileUrl,
      userEmail: user.email,
      userId: String(user._id),
    });
    await enqueueFileConversion(validFileUrl);

    respondWith(
      res,
      cvAnalyzeResponseSchema,
      {
        statusCode: StatusCodes.ACCEPTED,
        message: "CV analysis started successfully",
        processId: taskId,
        fileUrl: validFileUrl,
      },
      StatusCodes.ACCEPTED
    );
  }
);
