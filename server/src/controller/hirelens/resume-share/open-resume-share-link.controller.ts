import { resumeShareDeps } from "@services/resume-share/resume-share-link.deps";
import { resolveResumeShareRedirect } from "@services/resume-share/resume-share-link.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { firstParam } from "../../../utils/first-param.util";
import { httpError } from "../../../utils/http-error.util";

export const openResumeShareLinkController = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    res.set({
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
    });
    const target = await resolveResumeShareRedirect(
      resumeShareDeps,
      firstParam(req.params.shortId) ?? ""
    );
    if (!target) {
      return Promise.reject(
        httpError(
          "This resume link is no longer available",
          StatusCodes.NOT_FOUND
        )
      );
    }
    res.redirect(StatusCodes.FOUND, target);
  }
);
