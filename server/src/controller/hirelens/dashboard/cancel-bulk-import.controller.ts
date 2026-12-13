import {
  cancelBulkImportBodySchema,
  cancelBulkImportResponseSchema,
} from "@hirelens/contracts/rest-dashboard";
import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { runCancelBulkImportFlow } from "../../../services/bulk-import/cancel-import-flow.service";
import { firstParam } from "../../../utils/first-param.util";
import { respondWith } from "../../../utils/respond-with.util";

export const cancelBulkImport = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const target_job_id = firstParam(req.params.target_job_id) ?? "";
    const { applicationIds } = cancelBulkImportBodySchema.parse(req.body);

    const userId = String(authedUser(res)._id);
    const result = await runCancelBulkImportFlow({
      userId,
      targetJobId: target_job_id,
      applicationIds,
    });

    respondWith(
      res,
      cancelBulkImportResponseSchema,
      {
        message: result.message,
        deletedCount: result.deletedCount,
      },
      result.status
    );
  }
);
