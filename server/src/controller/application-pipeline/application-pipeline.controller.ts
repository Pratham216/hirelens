import { applicationPipelineResponseSchema } from "@hirelens/contracts/rest-tasks";
import type { Request, Response } from "express";
import { StatusCodes } from "../../constants/status-codes";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import { authedUser } from "../../middleware/auth.middleware";
import { assertApplicationExists, getApplicationPipelineStatus } from "../../services/application-pipeline/application-pipeline-status.service";
import { firstParam } from "../../utils/first-param.util";
import { respondWith } from "../../utils/respond-with.util";

function respondPipelineStatus(
  res: Response,
  status: Awaited<ReturnType<typeof getApplicationPipelineStatus>>
): void {
  respondWith(
    res,
    applicationPipelineResponseSchema,
    {
      message: "Application pipeline status fetched successfully",
      data: status,
      statusCode: StatusCodes.OK,
    },
    StatusCodes.OK
  );
}

export const getApplicationPipeline = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    authedUser(res);
    const applicationId = firstParam(req.params.applicationId) ?? "";

    await assertApplicationExists(applicationId);
    respondPipelineStatus(
      res,
      await getApplicationPipelineStatus(applicationId)
    );
  }
);

