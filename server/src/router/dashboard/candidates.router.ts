import { getApplicationPipeline } from "@controller/application-pipeline/application-pipeline.controller";
import { deleteCandidateComment } from "@controller/hirelens/dashboard/delete-candidate-comment.controller";
import {
  flagCandidate,
  getFlaggedCandidateJson,
} from "@controller/hirelens/dashboard/flag-candidate.controller";
import { getStageCandidates } from "@controller/hirelens/dashboard/get-stage-candidates.controller";
import { saveCandidateComment } from "@controller/hirelens/dashboard/save-candidate-comment.controller";
import { updateCandidateComment } from "@controller/hirelens/dashboard/update-candidate-comment.controller";
import {
  deleteCandidateCommentSchema,
  flagCandidateSchema,
  flaggedLogParamsSchema,
  saveCandidateCommentSchema,
  stageCandidatesQuerySchema,
  updateCandidateCommentSchema,
} from "@hirelens/contracts/rest-dashboard";
import { applicationPipelineParamsSchema } from "@hirelens/contracts/rest-tasks";
import { registerTalentPoolCandidateRoutes } from "@router/dashboard/candidates-talent-pool.router";
import { authedRoute, publicRoute } from "@utils/authed-route.util";
import { Router } from "express";

const router = Router();

registerTalentPoolCandidateRoutes(router);

authedRoute(
  router,
  "get",
  "/candidates-by-stage-group",
  { query: stageCandidatesQuerySchema },
  getStageCandidates
);

authedRoute(
  router,
  "get",
  "/application/:applicationId/pipeline",
  { params: applicationPipelineParamsSchema },
  getApplicationPipeline
);

authedRoute(
  router,
  "post",
  "/candidate/flag",
  { body: flagCandidateSchema },
  flagCandidate
);
publicRoute(
  router,
  "get",
  "/candidate/flagged-log/:id/json/:type",
  { params: flaggedLogParamsSchema },
  getFlaggedCandidateJson
);

authedRoute(
  router,
  "post",
  "/save-candidate-comment",
  { body: saveCandidateCommentSchema },
  saveCandidateComment
);

authedRoute(
  router,
  "put",
  "/update-candidate-comment",
  { body: updateCandidateCommentSchema },
  updateCandidateComment
);

authedRoute(
  router,
  "delete",
  "/delete-candidate-comment",
  { body: deleteCandidateCommentSchema },
  deleteCandidateComment
);

export default router;
