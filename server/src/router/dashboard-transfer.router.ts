import {
  getTransferEligibleUsers,
  transferCandidates,
} from "@controller/hirelens/dashboard/transfer-candidates.controller";
import { transferCandidatesBodySchema } from "@hirelens/contracts/rest-dashboard";
import { jobIdParamsSchema } from "@hirelens/contracts/rest-jobs";
import { authedRoute } from "@utils/authed-route.util";
import { Router } from "express";

const transferRouter = Router();

authedRoute(
  transferRouter,
  "get",
  "/transfer-eligible-users",
  {},
  getTransferEligibleUsers
);
authedRoute(
  transferRouter,
  "post",
  "/jobs/:job_id/transfer",
  { params: jobIdParamsSchema, body: transferCandidatesBodySchema },
  transferCandidates
);

export default transferRouter;
