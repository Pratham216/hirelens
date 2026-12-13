import { checkDuplicateApplication } from "@controller/hirelens/jobs/check-duplicate-application";
import { getCompanyDetails } from "@controller/hirelens/jobs/get-company-details";
import { getJobDetail } from "@controller/hirelens/jobs/get-job-detail";
import { updateJobSalaryVisibility } from "@controller/hirelens/jobs/update-job-salary-visibility";
import { checkDuplicateApplicationBodySchema } from "@hirelens/contracts/rest-applications";
import {
  jobIdParamsSchema,
  updateJobSalaryVisibilityBodySchema,
} from "@hirelens/contracts/rest-jobs";
import { authedRoute } from "@utils/authed-route.util";
import { Router } from "express";

const router = Router();

authedRoute(
  router,
  "get",
  "/:job_id/detail",
  { params: jobIdParamsSchema },
  getJobDetail
);

authedRoute(
  router,
  "patch",
  "/:job_id/detail",
  { params: jobIdParamsSchema, body: updateJobSalaryVisibilityBodySchema },
  updateJobSalaryVisibility
);

authedRoute(
  router,
  "get",
  "/:job_id/company",
  { params: jobIdParamsSchema },
  getCompanyDetails
);

authedRoute(
  router,
  "post",
  "/check-duplicate-application",
  { body: checkDuplicateApplicationBodySchema },
  checkDuplicateApplication
);

export default router;
