import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { analyzeJobDescriptionStage2 } from "../../../services/job-posting/jd-analysis.service";
import type { IpostJDFields } from "../../../types/common-imodels-i-post-jd-fields.type";
import { sendSuccess } from "../../../utils/api-response.util";

export const postJDFields = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const {
      experience,
      education,
      technicalSkills,
      softSkills,
      JD,
    }: IpostJDFields = req.body;

    const data: IpostJDFields = {
      experience,
      education,
      technicalSkills,
      softSkills,
      JD,
    };

    const summary = await analyzeJobDescriptionStage2([JSON.stringify(data)]);

    sendSuccess(res, {
      message: "Job Detail Summary Generated Successfully!",
      data: {
        aiResponse: { response: summary },
        jdGrading: {
          response: {
            experience,
            technicalSkills,
            softSkills,
            education,
            idealCandidateSummary: summary.summary,
          },
        },
      },
      statusCode: StatusCodes.CREATED,
    });
  }
);
