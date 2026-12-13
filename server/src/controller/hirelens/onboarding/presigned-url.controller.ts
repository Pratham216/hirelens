import {
  presignedUrlResponseSchema,
  presignedUrlSchema,
} from "@hirelens/contracts/rest-onboarding";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { generatePresignedUrl } from "../../../services/aws-s3/presigned-url.service";
import { assertUploadPolicy } from "../../../services/aws-s3/upload-policy.service";

import { respondWith } from "../../../utils/respond-with.util";

export const getPresignedUrl = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { fileName, contentType, fileSize, maxFileSize } =
      presignedUrlSchema.parse(req.body);

    const policy = assertUploadPolicy({
      fileName,
      contentType,
      fileSize,
      maxFileSize,
    });

    const presignedUrlData = await generatePresignedUrl({
      fileName: policy.fileName,
      contentType: policy.contentType,
      expiresIn: 3600,
    });

    respondWith(
      res,
      presignedUrlResponseSchema,
      {
        statusCode: StatusCodes.OK,
        message: "Presigned URL generated successfully",
        data: presignedUrlData,
      },
      StatusCodes.OK
    );
  }
);
