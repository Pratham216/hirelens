import { exportJobCsvBodySchema } from "@hirelens/contracts/rest-dashboard";
import { jobIdParamsSchema } from "@hirelens/contracts/rest-jobs";
import { buildJobCsvExportPayload } from "@services/csv-export/csv-export.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { sendSuccess } from "../../../utils/api-response.util";
import { sendCsvDownload } from "../../../utils/csv-response.util";

export const exportJobCsv = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { job_id } = jobIdParamsSchema.parse(req.params);
    const body = exportJobCsvBodySchema.parse(req.body);
    const payload = await buildJobCsvExportPayload({
      jobId: job_id,
      userId: String(authedUser(res)._id),
      stage: body.stage,
      ids: body.ids,
      filters: body.filters,
    });
    if (payload === null) {
      sendSuccess(res, {
        message: "Job not found",
        statusCode: StatusCodes.NOT_FOUND,
      });
      return;
    }
    sendCsvDownload(res, payload);
  }
);
