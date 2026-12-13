import {
  resumeParsingAsyncResponseSchema,
  startAsyncResumeParsingSchema,
} from "@hirelens/contracts/rest-onboarding";
import { enqueueFileConversion } from "@services/file-conversion/enqueue-file-conversion.service";
import { enqueueResumeParsing } from "@services/resume-score/enqueue-resume-parsing.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { respondWith } from "../../../utils/respond-with.util";

export const startAsyncResumeParsing = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { fileUrl, parserFlow: requestedFlow } =
      startAsyncResumeParsingSchema.parse(req.body);

    const validFileUrl = fileUrl;
    const validFlow =
      requestedFlow === "whitetable" || requestedFlow === "pratham"
        ? requestedFlow
        : undefined;

    const { taskId } = await enqueueResumeParsing({
      fileUrl: validFileUrl,
      requestedFlow: validFlow,
      userEmail: authedUser(res).email,
      userId: String(authedUser(res)._id),
    });
    await enqueueFileConversion(validFileUrl);

    respondWith(
      res,
      resumeParsingAsyncResponseSchema,
      {
        statusCode: StatusCodes.OK,
        message: "Resume parsing started successfully",
        processId: taskId,
      },
      StatusCodes.OK
    );
  }
);
