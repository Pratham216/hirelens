import {
  fileViewLinkBodySchema,
  fileViewLinkResponseSchema,
} from "@hirelens/contracts/rest-docx";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { resolveFileViewLink } from "../../../services/file-view/resolve-file-view-link.service";
import { respondWith } from "../../../utils/respond-with.util";

export const getFileViewLink = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    authedUser(res);
    const { fileUrl } = fileViewLinkBodySchema.parse(req.body);

    const link = await resolveFileViewLink(fileUrl);

    respondWith(
      res,
      fileViewLinkResponseSchema,
      {
        message: "File view link ready",
        data: link,
        statusCode: StatusCodes.OK,
      },
      StatusCodes.OK
    );
  }
);
