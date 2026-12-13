import { loginSystemAdmin } from "@controller/system-admin-auth/login-system-admin.controller";
import { systemAdminLoginBodySchema } from "@hirelens/contracts/rest-system-admin";
import { publicRoute } from "@utils/authed-route.util";
import { Router } from "express";

const router = Router();

publicRoute(
  router,
  "post",
  "/login",
  { body: systemAdminLoginBodySchema },
  loginSystemAdmin
);

export default router;
