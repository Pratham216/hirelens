import { deleteUserHrProfile } from "@controller/hirelens/dashboard/delete-user-hr-profile.controller";
import { enrichCompanyController } from "@controller/hirelens/dashboard/enrich-company.controller";
import { getDashboardAnalytics } from "@controller/hirelens/dashboard/get-dashboard-analytics.controller";
import { getHrData } from "@controller/hirelens/dashboard/get-hr-data.controller";
import { getUserHrDetails } from "@controller/hirelens/dashboard/get-user-hr-details.controller";
import { updateUserHrDetails } from "@controller/hirelens/dashboard/update-user-hr-details.controller";
import {
  deleteUserHrProfileQuerySchema,
  enrichCompanySchema,
  getUserHrDetailsQuerySchema,
  updateUserHrDetailsSchema,
} from "@hirelens/contracts/rest-dashboard";
import { authedRoute } from "@utils/authed-route.util";
import { Router } from "express";

const router = Router();

authedRoute(router, "get", "/getHrData", {}, getHrData);

authedRoute(router, "get", "/analytics", {}, getDashboardAnalytics);

authedRoute(
  router,
  "post",
  "/update-user-hr-details",
  { body: updateUserHrDetailsSchema },
  updateUserHrDetails
);
authedRoute(
  router,
  "post",
  "/enrich-company",
  { body: enrichCompanySchema },
  enrichCompanyController
);

authedRoute(
  router,
  "get",
  "/get-user-hr-details",
  { query: getUserHrDetailsQuerySchema },
  getUserHrDetails
);
authedRoute(
  router,
  "delete",
  "/delete-user-hr-profile",
  { query: deleteUserHrProfileQuerySchema },
  deleteUserHrProfile
);

export default router;
