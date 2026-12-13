import {
  assignOrgCompany,
  createOrg,
  driftReport,
  getOrg,
  listOrgClientsWithAccess,
  listOrgJobs,
  listOrgs,
  patchOrg,
  removeOrg,
} from "@controller/org-admin/org-admin.controller";
import {
  applyMove,
  changeUserRole,
  createUser,
  detachClient,
  getJobRecord,
  getUserRecord,
  listOrgUsers,
  previewMove,
  resetClientPassword,
  searchUsers,
  setActive,
} from "@controller/org-admin/org-admin-users.controller";
import {
  changeOrgSlug,
  previewOrgSlug,
} from "@controller/org-admin/org-slug.controller";
import {
  companyAssignmentSchema,
  jobIdParamsSchema,
  orgCreateBodySchema,
  orgIdParamsSchema,
  orgJobsQuerySchema,
  orgListQuerySchema,
  orgSlugChangeBodySchema,
  orgUpdateBodySchema,
  userCreateBodySchema,
  userDeactivateBodySchema,
  userIdParamsSchema,
  userMoveBodySchema,
  userRoleBodySchema,
  userSearchQuerySchema,
} from "@hirelens/contracts/rest-org-admin";
import { isSystemAdminAuthenticated } from "@middleware/system-admin-auth.middleware";
import { publicRoute } from "@utils/authed-route.util";
import { Router } from "express";
import { registerOrgCompanyRoutes } from "./org-admin-company.routes";

const router = Router();

router.use(isSystemAdminAuthenticated);
registerOrgCompanyRoutes(router);

publicRoute(router, "get", "/orgs", { query: orgListQuerySchema }, listOrgs);
publicRoute(router, "post", "/orgs", { body: orgCreateBodySchema }, createOrg);
publicRoute(router, "get", "/orgs/:id", { params: orgIdParamsSchema }, getOrg);
publicRoute(
  router,
  "patch",
  "/orgs/:id",
  { params: orgIdParamsSchema, body: orgUpdateBodySchema },
  patchOrg
);
publicRoute(
  router,
  "post",
  "/orgs/:id/slug-preview",
  { params: orgIdParamsSchema, body: orgSlugChangeBodySchema },
  previewOrgSlug
);
publicRoute(
  router,
  "patch",
  "/orgs/:id/slug",
  { params: orgIdParamsSchema, body: orgSlugChangeBodySchema },
  changeOrgSlug
);
publicRoute(
  router,
  "delete",
  "/orgs/:id",
  { params: orgIdParamsSchema },
  removeOrg
);
publicRoute(
  router,
  "get",
  "/orgs/:id/users",
  { params: orgIdParamsSchema },
  listOrgUsers
);
publicRoute(
  router,
  "get",
  "/orgs/:id/jobs",
  { params: orgIdParamsSchema, query: orgJobsQuerySchema },
  listOrgJobs
);
publicRoute(
  router,
  "get",
  "/orgs/:id/clients-with-access",
  { params: orgIdParamsSchema },
  listOrgClientsWithAccess
);
publicRoute(
  router,
  "patch",
  "/orgs/:id/company-assignment",
  { params: orgIdParamsSchema, body: companyAssignmentSchema },
  assignOrgCompany
);
publicRoute(
  router,
  "post",
  "/users/move-preview",
  { body: userMoveBodySchema },
  previewMove
);
publicRoute(
  router,
  "post",
  "/users/move",
  { body: userMoveBodySchema },
  applyMove
);
publicRoute(
  router,
  "get",
  "/users/search",
  { query: userSearchQuerySchema },
  searchUsers
);
publicRoute(
  router,
  "get",
  "/users/:user_id/record",
  { params: userIdParamsSchema },
  getUserRecord
);
publicRoute(
  router,
  "get",
  "/jobs/:job_id/record",
  { params: jobIdParamsSchema },
  getJobRecord
);
publicRoute(
  router,
  "post",
  "/users",
  { body: userCreateBodySchema },
  createUser
);
publicRoute(
  router,
  "patch",
  "/users/:user_id/role",
  { body: userRoleBodySchema },
  changeUserRole
);
publicRoute(
  router,
  "patch",
  "/users/:user_id/active",
  { body: userDeactivateBodySchema },
  setActive
);
publicRoute(router, "post", "/users/:user_id/detach-client", {}, detachClient);
publicRoute(
  router,
  "post",
  "/users/:user_id/reset-client-password",
  {},
  resetClientPassword
);
publicRoute(router, "get", "/drift", {}, driftReport);

export default router;
