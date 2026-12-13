import { cancelGradingController } from "@controller/hirelens/onboarding/cancel-grading.controller";
import { cvAnalyze } from "@controller/hirelens/onboarding/cv-analyze.controller";
import { startAsyncGrading } from "@controller/hirelens/onboarding/cv-grading-async.controller";
import { getAiDataByJd } from "@controller/hirelens/onboarding/get-ai-data-by-jd.controller";
import { getResumeParsingTask } from "@controller/hirelens/onboarding/get-resume-parsing-task.controller";
import { parseResumeFromUrl } from "@controller/hirelens/onboarding/parse-resume.controller";
import { postJDFields } from "@controller/hirelens/onboarding/post-jd-fields.controller";
import { postJobData } from "@controller/hirelens/onboarding/post-job-data.controller";
import { getPresignedUrl } from "@controller/hirelens/onboarding/presigned-url.controller";
import { startAsyncResumeParsing } from "@controller/hirelens/onboarding/resume-parsing-async.controller";
import { updateJobData } from "@controller/hirelens/onboarding/update-job-data.controller";
import { getGradingTaskStatus } from "@controller/tasks/task-status.controller";
import {
  cancelGradingBodySchema,
  cvGradingBodySchema,
  cvGradingQuerySchema,
  getAiDataByJdSchema,
  jobPostIdParamsSchema,
  onboardingJobIdParamsSchema,
  parseResumeSchema,
  postJdFieldsSchema,
  postJobDataSchema,
  presignedUrlSchema,
  resumeParsingTaskParamsSchema,
  startAsyncResumeParsingSchema,
  updateJobDataBodySchema,
  uploadCvBodySchema,
} from "@hirelens/contracts/rest-onboarding";
import { taskStatusParamsSchema } from "@hirelens/contracts/rest-tasks";
import {
  presignedUrlRateLimit,
  publicPollRateLimit,
  publicUploadRateLimit,
} from "@middleware/rate-limit.middleware";
import { authedRoute, publicRoute } from "@utils/authed-route.util";
import { Router } from "express";

const router = Router();

authedRoute(
  router,
  "post",
  "/post-JD-fields",
  { body: postJdFieldsSchema },
  postJDFields
);

authedRoute(
  router,
  "post",
  "/getAiDataByJd",
  { body: getAiDataByJdSchema },
  getAiDataByJd
);

publicRoute(
  router,
  "post",
  "/presigned-url",
  { body: presignedUrlSchema },
  getPresignedUrl,
  [presignedUrlRateLimit]
);
publicRoute(
  router,
  "post",
  "/parse-resume",
  { body: parseResumeSchema },
  parseResumeFromUrl,
  [publicUploadRateLimit]
);

authedRoute(
  router,
  "post",
  "/parsing/async",
  { body: startAsyncResumeParsingSchema },
  startAsyncResumeParsing
);
publicRoute(
  router,
  "get",
  "/parsing/:taskId",
  { params: resumeParsingTaskParamsSchema },
  getResumeParsingTask,
  [publicPollRateLimit]
);

publicRoute(
  router,
  "post",
  "/upload-cv/:job_id",
  { params: onboardingJobIdParamsSchema, body: uploadCvBodySchema },
  cvAnalyze
);

authedRoute(
  router,
  "post",
  "/job-post",
  { body: postJobDataSchema },
  postJobData
);

authedRoute(
  router,
  "put",
  "/job-post/:job_id",
  { params: jobPostIdParamsSchema, body: updateJobDataBodySchema },
  updateJobData
);

authedRoute(
  router,
  "post",
  "/cv-grading/async/:job_id",
  {
    params: onboardingJobIdParamsSchema,
    query: cvGradingQuerySchema,
    body: cvGradingBodySchema,
  },
  startAsyncGrading
);

authedRoute(
  router,
  "get",
  "/cv-grading/task/:processId",
  { params: taskStatusParamsSchema },
  getGradingTaskStatus
);

authedRoute(
  router,
  "post",
  "/cancel-processing/:job_id",
  { params: onboardingJobIdParamsSchema, body: cancelGradingBodySchema },
  cancelGradingController
);

export default router;
