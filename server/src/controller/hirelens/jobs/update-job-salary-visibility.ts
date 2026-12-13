import {
  salaryVisibilityResponseSchema,
  updateJobSalaryVisibilityBodySchema,
} from "@hirelens/contracts/rest-jobs";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { setJobSalaryVisibilityFlow } from "../../../services/application-submission/job-submit.service";
import { firstParam } from "../../../utils/first-param.util";
import { respondWith } from "../../../utils/respond-with.util";

export const updateJobSalaryVisibility = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const jobId = firstParam(req.params.job_id) ?? "";
    const { should_salary_visible } = updateJobSalaryVisibilityBodySchema.parse(
      req.body
    );

    const jobDescription = await setJobSalaryVisibilityFlow(
      jobId,
      should_salary_visible
    );

    respondWith(
      res,
      salaryVisibilityResponseSchema,
      {
        message: "Job salary visibility updated successfully",
        data: {
          job_id: jobDescription._id.toString(),
          should_salary_visible: jobDescription.should_salary_visible,
        },
      },
      StatusCodes.OK
    );
  }
);
