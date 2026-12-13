import {
  flagCandidateSchema,
  flaggedLogParamsSchema,
} from "@hirelens/contracts/rest-dashboard";
import { flagCandidateResponseSchema } from "@hirelens/contracts/rest-engagement";
import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import {
  flagCandidateForReviewFlow,
  getFlaggedCandidateLogJson,
} from "../../../services/engagement/flag-candidate.service";
import { sendJsonDownload } from "../../../utils/json-download.util";
import { respondWith } from "../../../utils/respond-with.util";

export const flagCandidate = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const body = flagCandidateSchema.parse(req.body);

    const data = await flagCandidateForReviewFlow({
      candidateId: body.candidateId,
      reason: body.reason,
      userEmail: authedUser(res).email,
    });

    respondWith(res, flagCandidateResponseSchema, {
      message:
        "Candidate flagged successfully. It will be included in the daily email digest.",
      data,
    });
  }
);

export const getFlaggedCandidateJson = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { type, id } = flaggedLogParamsSchema.parse(req.params);
    const payload = await getFlaggedCandidateLogJson({
      id,
      type,
      requesterEmail: authedUser(res).email ?? "",
    });

    sendJsonDownload(res, payload);
  }
);
