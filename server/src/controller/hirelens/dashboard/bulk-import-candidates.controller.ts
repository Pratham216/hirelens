import {
  bulkImportBodySchema,
  bulkImportResponseSchema,
} from "@hirelens/contracts/rest-dashboard";
import { runBulkImportFlow } from "@services/bulk-import/bulk-import-flow.service";
import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { firstParam } from "../../../utils/first-param.util";
import { respondWith } from "../../../utils/respond-with.util";

export const bulkImportCandidates = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const target_job_id = firstParam(req.params.target_job_id) ?? "";
    const { sourceJobId, sourceJobIds } = bulkImportBodySchema.parse(req.body);

    const actor = authedUser(res);
    const userId = String(actor._id);

    const result = await runBulkImportFlow({
      targetJobId: target_job_id,
      sourceJobId,
      sourceJobIds,
      userId,
      userEmail: actor.email,
      actorUserId: userId,
    });

    respondWith(
      res,
      bulkImportResponseSchema,
      {
        message: result.message,
        count: result.count,
        skipped: result.skipped,
        candidates: result.candidates,
        ...(result.skippedCandidates === undefined
          ? {}
          : { skippedCandidates: result.skippedCandidates }),
      },
      result.status
    );
  }
);
