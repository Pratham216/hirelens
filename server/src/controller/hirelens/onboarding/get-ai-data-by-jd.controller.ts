import type { GetAiDataByJdBody } from "@hirelens/contracts/rest-onboarding";
import {
  buildJdAnalysisResponse,
  processJdFromS3Url,
} from "@services/job-posting/jd-analysis.service";
import type { Request, Response } from "express";
import { z } from "zod";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { respondWith } from "../../../utils/respond-with.util";

const jdAnalysisSchema = z.unknown();

export const getAiDataByJd = asyncHandler(
  async (
    req: Request<unknown, unknown, GetAiDataByJdBody>,
    res: Response
  ): Promise<void> => {
    const { jobDescription, fileUrl } = req.body;

    if (fileUrl) {
      const { jobDescription: extractedDescription } =
        await processJdFromS3Url(fileUrl);
      const response = await buildJdAnalysisResponse(
        extractedDescription,
        fileUrl
      );
      respondWith(res, jdAnalysisSchema, response, StatusCodes.CREATED);
      return;
    }

    const response = await buildJdAnalysisResponse(
      typeof jobDescription === "string" ? jobDescription : "",
      null
    );
    respondWith(res, jdAnalysisSchema, response, StatusCodes.CREATED);
  }
);
