import {
  type TaskStatusParams,
  taskStatusParamsSchema,
  taskStatusResponseSchema,
} from "@hirelens/contracts/rest-tasks";
import type { Request, Response } from "express";
import { StatusCodes } from "../../constants/status-codes";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import { authedUser } from "../../middleware/auth.middleware";
import { getGradingTaskStatus as readGradingTaskStatus } from "../../services/tasks/tracked-job-status.service";
import { sendSuccess } from "../../utils/api-response.util";
import { respondWith } from "../../utils/respond-with.util";

type TaskStatus = {
  queue: string;
  jobId: string;
  state: string;
  progress: unknown;
  result: unknown;
  error: string | null;
} | null;

function respondTaskStatusOr404(res: Response, status: TaskStatus): void {
  if (!status) {
    sendSuccess(res, {
      message: "Task not found",
      statusCode: StatusCodes.NOT_FOUND,
    });
    return;
  }
  respondTaskStatus(res, status);
}

function respondTaskStatus(
  res: Response,
  status: {
    queue: string;
    jobId: string;
    state: string;
    progress: unknown;
    result: unknown;
    error: string | null;
  } | null
): void {
  respondWith(
    res,
    taskStatusResponseSchema,
    {
      message: "Task status fetched successfully",
      data: status,
      statusCode: StatusCodes.OK,
    },
    StatusCodes.OK
  );
}

export const getGradingTaskStatus = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    authedUser(res);
    const parsedParams = taskStatusParamsSchema.safeParse(req.params);
    if (parsedParams.success === false) {
      respondTaskStatusOr404(res, null);
      return;
    }
    const params: TaskStatusParams = parsedParams.data;

    respondTaskStatusOr404(res, await readGradingTaskStatus(params.processId));
  }
);
