import {
  parseResumeResponseSchema,
  parseResumeSchema,
} from "@hirelens/contracts/rest-onboarding";
import { enqueueFileConversion } from "@services/file-conversion/enqueue-file-conversion.service";
import { enqueueResumeParsing } from "@services/resume-score/enqueue-resume-parsing.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import type { AuthenticatedUser } from "../../../types/express";
import { respondWith } from "../../../utils/respond-with.util";

export const parseResumeFromUrl = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { fileUrl, parserFlow: requestedFlow } = parseResumeSchema.parse(
      req.body
    );

    const validFileUrl = String(fileUrl);
    const validFlow =
      requestedFlow === "whitetable" || requestedFlow === "pratham"
        ? requestedFlow
        : undefined;

    const user = res.locals.user as AuthenticatedUser | undefined;
    const { taskId } = await enqueueResumeParsing({
      fileUrl: validFileUrl,
      requestedFlow: validFlow,
      userEmail: user?.email,
      userId: user?._id ? String(user._id) : undefined,
    });
    await enqueueFileConversion(validFileUrl);

    respondWith(
      res,
      parseResumeResponseSchema,
      {
        statusCode: StatusCodes.ACCEPTED,
        message: "Resume parsing started successfully",
        processId: taskId,
        fileUrl: validFileUrl,
      },
      StatusCodes.ACCEPTED
    );
  }
);
