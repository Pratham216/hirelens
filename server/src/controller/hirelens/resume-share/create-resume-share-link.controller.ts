import {
  createResumeShareLinkBodySchema,
  resumeShareLinkResponseSchema,
} from "@hirelens/contracts/rest-resume-share";
import { resumeShareDeps } from "@services/resume-share/resume-share-link.deps";
import { createResumeShareLink } from "@services/resume-share/resume-share-link.service";
import { getBaseServerUrl } from "@utils/public-api-url.util";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { httpError } from "../../../utils/http-error.util";
import { respondWith } from "../../../utils/respond-with.util";

export const createResumeShareLinkController = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const actor = authedUser(res);
    const { applicationId } = createResumeShareLinkBodySchema.parse(req.body);

    const result = await createResumeShareLink(resumeShareDeps, {
      applicationId,
      userId: String(actor._id),
    });

    if (result.status === "not-found" || result.status === "forbidden") {
      return Promise.reject(
        httpError("Candidate not found", StatusCodes.NOT_FOUND)
      );
    }
    if (result.status === "no-resume") {
      return Promise.reject(
        httpError(
          "This candidate has no resume to share",
          StatusCodes.BAD_REQUEST
        )
      );
    }

    respondWith(
      res,
      resumeShareLinkResponseSchema,
      {
        message: "Resume share link ready",
        data: {
          shortId: result.shortId,
          url: `${getBaseServerUrl()}/r/${result.shortId}`,
        },
      },
      result.status === "created" ? StatusCodes.CREATED : StatusCodes.OK
    );
  }
);
