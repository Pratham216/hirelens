import {
  getLoginEvents,
  getLoginStats,
} from "@controller/login-activity-admin/login-activity-admin.controller";
import { loginActivityEventsQuerySchema } from "@hirelens/contracts/rest-login-activity-admin";
import { isSystemAdminAuthenticated } from "@middleware/system-admin-auth.middleware";
import { publicRoute } from "@utils/authed-route.util";
import { Router } from "express";

const router = Router();

router.use(isSystemAdminAuthenticated);

publicRoute(
  router,
  "get",
  "/events",
  { query: loginActivityEventsQuerySchema },
  getLoginEvents
);
publicRoute(router, "get", "/stats", {}, getLoginStats);

export default router;
