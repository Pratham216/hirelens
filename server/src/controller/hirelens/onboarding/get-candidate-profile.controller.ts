import { candidateProfileResponseSchema } from "@hirelens/contracts/rest-onboarding";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { getCandidateProfileFlow } from "../../../services/candidate-profile/candidate-files.service";
import { firstParam } from "../../../utils/first-param.util";
import { respondWith } from "../../../utils/respond-with.util";

export const getCandidateProfile = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const candidateId = firstParam(req.params.candidateId) ?? "";
    const actor = authedUser(res);
    const currentUserId =
      typeof actor._id === "string" ? actor._id : actor._id?.toString() || "";
    const responseData = await getCandidateProfileFlow({
      candidateId,
      currentUserId,
      currentUserEmail: actor.email,
    });

    respondWith(
      res,
      candidateProfileResponseSchema,
      {
        message: "Candidate Profile fetched successfully",
        data: responseData,
      },
      StatusCodes.OK
    );
  }
);
