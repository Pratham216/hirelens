import { parsingTaskResponseSchema } from "@hirelens/contracts/rest-onboarding";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { getResumeParsingTaskStatusFlow } from "../../../services/resume-parsing/resume-task.service";
import { respondWith } from "../../../utils/respond-with.util";

export const getResumeParsingTask = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { taskId } = req.params;

    const status = await getResumeParsingTaskStatusFlow(String(taskId));

    respondWith(
      res,
      parsingTaskResponseSchema,
      {
        message: "Parsing task fetched successfully",
        statusCode: StatusCodes.OK,
        data: status,
      },
      StatusCodes.OK
    );
  }
);
