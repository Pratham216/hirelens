import {
  getCronJobLogs,
  getCronJobs,
  patchCronJob,
  triggerCronJob,
} from "@controller/cron/cron-jobs.controller";
import {
  cronJobIdParamsSchema,
  cronJobLogsQuerySchema,
  patchCronJobSchema,
} from "@hirelens/contracts/rest-cron";
import { isSystemAdminAuthenticated } from "@middleware/system-admin-auth.middleware";
import { publicRoute } from "@utils/authed-route.util";
import { Router } from "express";

const router = Router();

router.use(isSystemAdminAuthenticated);

publicRoute(router, "get", "/jobs", {}, getCronJobs);
publicRoute(
  router,
  "patch",
  "/jobs/:id",
  { params: cronJobIdParamsSchema, body: patchCronJobSchema },
  patchCronJob
);
publicRoute(
  router,
  "get",
  "/jobs/:id/logs",
  { params: cronJobIdParamsSchema, query: cronJobLogsQuerySchema },
  getCronJobLogs
);
publicRoute(
  router,
  "post",
  "/jobs/:id/trigger",
  { params: cronJobIdParamsSchema },
  triggerCronJob
);

export default router;
