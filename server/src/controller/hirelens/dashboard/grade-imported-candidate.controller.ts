import {
  gradeImportedBatchBodySchema,
  gradeImportedBatchResponseSchema,
  gradeImportedBodySchema,
  gradeImportedResponseSchema,
} from "@hirelens/contracts/rest-dashboard";
import { gradeImportedApplication } from "@services/bulk-import/grade-imported.service";
import { enqueueImportGradingBatch } from "@services/bulk-import/import-grading-batch.service";
import {
  assertCancelImportAccessFlow,
  assertImportJobExists,
  resolveImportGradingAccessFlow,
} from "@services/bulk-import/import-sources.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { firstParam } from "../../../utils/first-param.util";
import { respondWith } from "../../../utils/respond-with.util";

export const gradeImportedCandidate = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const target_job_id = firstParam(req.params.target_job_id) ?? "";
    const application_id = firstParam(req.params.application_id) ?? "";
    const { cvContent } = gradeImportedBodySchema.parse(req.body);

    const userId = String(authedUser(res)._id);
    const access = await resolveImportGradingAccessFlow({
      userId,
      targetJobId: target_job_id,
      applicationId: application_id,
    });
    await assertImportJobExists(target_job_id);
    if (!access) {
      await assertImportJobExists("000000000000000000000000");
    }
    const { application, targetJob } = access as NonNullable<typeof access>;

    const result = await gradeImportedApplication({
      req: { params: { job_id: target_job_id }, user: res.locals.user },
      application,
      applicationId: application_id,
      cvContent,
      targetJob,
    });

    if (result.cancelled) {
      respondWith(
        res,
        gradeImportedResponseSchema,
        {
          message: "Grading cancelled by user",
          cancelled: true,
          screeningScore: 0,
        },
        StatusCodes.OK
      );
      return;
    }

    respondWith(
      res,
      gradeImportedResponseSchema,
      {
        message: "Candidate graded successfully",
        screeningScore: result.screeningScore,
      },
      StatusCodes.OK
    );
  }
);

export const gradeImportedCandidatesBatch = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const target_job_id = firstParam(req.params.target_job_id) ?? "";
    const { candidates } = gradeImportedBatchBodySchema.parse(req.body);

    const userId = String(authedUser(res)._id);
    const allowed = await assertCancelImportAccessFlow({
      userId,
      targetJobId: target_job_id,
    });
    await assertImportJobExists(target_job_id);
    if (!allowed) {
      await assertImportJobExists("000000000000000000000000");
    }

    const { processId } = await enqueueImportGradingBatch({
      targetJobId: target_job_id,
      userId,
      candidates,
    });

    respondWith(
      res,
      gradeImportedBatchResponseSchema,
      {
        message: "Batch grading process started",
        processId,
      },
      StatusCodes.OK
    );
  }
);
