import { createResumeShareLinkController } from "@controller/hirelens/resume-share/create-resume-share-link.controller";
import { openResumeShareLinkController } from "@controller/hirelens/resume-share/open-resume-share-link.controller";
import { revokeResumeShareLinkController } from "@controller/hirelens/resume-share/revoke-resume-share-link.controller";
import {
  createResumeShareLinkBodySchema,
  resumeShareLinkParamsSchema,
} from "@hirelens/contracts/rest-resume-share";
import { resumeShareOpenRateLimit } from "@middleware/rate-limit.middleware";
import { authedRoute, publicRoute } from "@utils/authed-route.util";
import { Router } from "express";

const router = Router();

authedRoute(
  router,
  "post",
  "/api/v1/resume-share-links",
  { body: createResumeShareLinkBodySchema },
  createResumeShareLinkController
);

authedRoute(
  router,
  "delete",
  "/api/v1/resume-share-links/:shortId",
  { params: resumeShareLinkParamsSchema },
  revokeResumeShareLinkController
);

publicRoute(router, "get", "/r/:shortId", {}, openResumeShareLinkController, [
  resumeShareOpenRateLimit,
]);

export default router;
