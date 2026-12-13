import { revokeResumeShareLinkResponseSchema } from "@hirelens/contracts/rest-resume-share";
import { resumeShareDeps } from "@services/resume-share/resume-share-link.deps";
import { revokeResumeShareLink } from "@services/resume-share/resume-share-link.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { firstParam } from "../../../utils/first-param.util";
import { httpError } from "../../../utils/http-error.util";
import { respondWith } from "../../../utils/respond-with.util";

export const revokeResumeShareLinkController = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const actor = authedUser(res);
    const revoked = await revokeResumeShareLink(resumeShareDeps, {
      shortId: firstParam(req.params.shortId) ?? "",
      userId: String(actor._id),
    });
    if (!revoked) {
      return Promise.reject(
        httpError("Share link not found", StatusCodes.NOT_FOUND)
      );
    }
    respondWith(res, revokeResumeShareLinkResponseSchema, {
      message: "Resume share link revoked",
      data: { revoked },
    });
  }
);
