import { bulkImportCandidates } from "@controller/hirelens/dashboard/bulk-import-candidates.controller";
import { cancelBulkImport } from "@controller/hirelens/dashboard/cancel-bulk-import.controller";
import { deleteJob } from "@controller/hirelens/dashboard/delete-job.controller";
import { getAllJobLocations } from "@controller/hirelens/dashboard/get-all-job-locations.controller";
import { getAllJobs } from "@controller/hirelens/dashboard/get-all-jobs.controller";
import { getFilterCounts } from "@controller/hirelens/dashboard/get-filter-counts.controller";
import { getJobDetails } from "@controller/hirelens/dashboard/get-job-details.controller";
import { getJobDetailsFacets } from "@controller/hirelens/dashboard/get-job-details-facets.controller";
import { getJobsByHR } from "@controller/hirelens/dashboard/get-jobs-by-hr.controller";
import { getJobsForImport } from "@controller/hirelens/dashboard/get-jobs-for-import.controller";
import {
  gradeImportedCandidate,
  gradeImportedCandidatesBatch,
} from "@controller/hirelens/dashboard/grade-imported-candidate.controller";
import { takeActionOnJob } from "@controller/hirelens/dashboard/take-action-on-job.controller";
import { updateHiringStage } from "@controller/hirelens/dashboard/update-hiring-stage.controller";
import { exportJobCsv } from "@controller/hirelens/export/export-job-csv.controller";
import {
  bulkImportBodySchema,
  cancelBulkImportBodySchema,
  exportJobCsvBodySchema,
  gradeImportedBatchBodySchema,
  gradeImportedBodySchema,
  jobsForImportQuerySchema,
  updateHiringStageSchema,
} from "@hirelens/contracts/rest-dashboard";
import {
  allJobsQuerySchema,
  getJobDetailsBodySchema,
  getJobDetailsFacetsBodySchema,
  gradeImportedParamsSchema,
  jobIdParamsSchema,
  takeActionOnJobSchema,
  targetJobIdParamsSchema,
} from "@hirelens/contracts/rest-jobs";
import { jobsByHrQuerySchema } from "@hirelens/contracts/rest-jobs-reads";
import { authedRoute, publicRoute } from "@utils/authed-route.util";
import { Router } from "express";

const router = Router();

authedRoute(
  router,
  "get",
  "/jobs-by-hr",
  { query: jobsByHrQuerySchema },
  getJobsByHR
);

publicRoute(router, "get", "/jobs/filter-counts", {}, getFilterCounts);

authedRoute(
  router,
  "post",
  "/get-job-details/:job_id",
  { params: jobIdParamsSchema, body: getJobDetailsBodySchema },
  getJobDetails
);

authedRoute(
  router,
  "post",
  "/get-job-details/:job_id/facets",
  { params: jobIdParamsSchema, body: getJobDetailsFacetsBodySchema },
  getJobDetailsFacets
);

authedRoute(
  router,
  "delete",
  "/jobs/:job_id",
  { params: jobIdParamsSchema },
  deleteJob
);

authedRoute(
  router,
  "post",
  "/updateHiringStage",
  { body: updateHiringStageSchema },
  updateHiringStage
);

authedRoute(
  router,
  "post",
  "/takeActionOnJob",
  { body: takeActionOnJobSchema },
  takeActionOnJob
);

publicRoute(router, "get", "/jobs", { query: allJobsQuerySchema }, getAllJobs);

publicRoute(router, "get", "/jobs/locations", {}, getAllJobLocations);

authedRoute(
  router,
  "post",
  "/jobs/:job_id/export",
  { params: jobIdParamsSchema, body: exportJobCsvBodySchema },
  exportJobCsv
);

authedRoute(
  router,
  "get",
  "/jobs/import-sources",
  { query: jobsForImportQuerySchema },
  getJobsForImport
);
authedRoute(
  router,
  "post",
  "/jobs/:target_job_id/import-bulk",
  { params: targetJobIdParamsSchema, body: bulkImportBodySchema },
  bulkImportCandidates
);
authedRoute(
  router,
  "post",
  "/jobs/:target_job_id/grade-imported/:application_id",
  { params: gradeImportedParamsSchema, body: gradeImportedBodySchema },
  gradeImportedCandidate
);
authedRoute(
  router,
  "post",
  "/jobs/:target_job_id/grade-imported-batch",
  { params: targetJobIdParamsSchema, body: gradeImportedBatchBodySchema },
  gradeImportedCandidatesBatch
);
authedRoute(
  router,
  "post",
  "/jobs/:target_job_id/cancel-import",
  { params: targetJobIdParamsSchema, body: cancelBulkImportBodySchema },
  cancelBulkImport
);

export default router;
