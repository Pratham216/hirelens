import {
  overrideCandidateRatingSchema,
  updateCandidateDetailsSchema,
} from "@hirelens/contracts/rest-onboarding";
import type { Request, Response } from "express";
import { z } from "zod";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import {
  overrideCandidateRating,
  updateCandidateDetails,
} from "../../../queries/candidate-corrections.queries";
import { generateInterviewQuestions } from "../../../services/openai/interview-questions.service";
import { firstParam } from "../../../utils/first-param.util";
import { respondWith } from "../../../utils/respond-with.util";

const okSchema = z.object({
  message: z.string(),
  data: z.record(z.string(), z.unknown()),
});

function actorOf(res: Response) {
  const user = authedUser(res);
  return { userId: String(user._id), email: user.email };
}

export const patchCandidateDetails = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const candidateId = firstParam(req.params.candidateId) ?? "";
    const body = updateCandidateDetailsSchema.parse(req.body);
    const data = await updateCandidateDetails(candidateId, body, actorOf(res));
    respondWith(
      res,
      okSchema,
      { message: "Candidate details updated", data },
      StatusCodes.OK
    );
  }
);

export const patchCandidateRating = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const candidateId = firstParam(req.params.candidateId) ?? "";
    const body = overrideCandidateRatingSchema.parse(req.body);
    const data = await overrideCandidateRating(candidateId, body, actorOf(res));
    respondWith(
      res,
      okSchema,
      { message: "Rating updated", data },
      StatusCodes.OK
    );
  }
);

export const postInterviewQuestions = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const candidateId = firstParam(req.params.candidateId) ?? "";
    const data = await generateInterviewQuestions(candidateId, actorOf(res));
    respondWith(
      res,
      okSchema,
      { message: "Interview questions generated", data },
      StatusCodes.OK
    );
  }
);
