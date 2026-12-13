import {
  patchCandidateDetails,
  patchCandidateRating,
  postInterviewQuestions,
} from "@controller/hirelens/onboarding/candidate-corrections.controller";
import { deleteCandidateFile } from "@controller/hirelens/onboarding/delete-candidate-file.controller";
import { getCandidateProfile } from "@controller/hirelens/onboarding/get-candidate-profile.controller";
import { uploadCandidateFile } from "@controller/hirelens/onboarding/upload-candidate-file.controller";
import {
  candidateFileParamsSchema,
  candidateIdParamsSchema,
  overrideCandidateRatingSchema,
  updateCandidateDetailsSchema,
  uploadCandidateFileSchema,
} from "@hirelens/contracts/rest-onboarding";
import { authedRoute } from "@utils/authed-route.util";
import { Router } from "express";

const router = Router();

authedRoute(
  router,
  "get",
  "/candidateprofile/:candidateId",
  { params: candidateIdParamsSchema },
  getCandidateProfile
);

authedRoute(
  router,
  "post",
  "/candidateprofile/:candidateId/files",
  { params: candidateIdParamsSchema, body: uploadCandidateFileSchema },
  uploadCandidateFile
);

authedRoute(
  router,
  "delete",
  "/candidateprofile/:candidateId/files/:fileId",
  { params: candidateFileParamsSchema },
  deleteCandidateFile
);

authedRoute(
  router,
  "patch",
  "/candidateprofile/:candidateId/details",
  { params: candidateIdParamsSchema, body: updateCandidateDetailsSchema },
  patchCandidateDetails
);

authedRoute(
  router,
  "patch",
  "/candidateprofile/:candidateId/rating",
  { params: candidateIdParamsSchema, body: overrideCandidateRatingSchema },
  patchCandidateRating
);

authedRoute(
  router,
  "post",
  "/candidateprofile/:candidateId/interview-questions",
  { params: candidateIdParamsSchema },
  postInterviewQuestions
);

export default router;
