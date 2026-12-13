import {
  fileViewLinkBodySchema,
  fileViewLinkResponseSchema,
} from "@hirelens/contracts/rest-docx";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { assertCanViewFile } from "../../../queries/assert-file-view-access.queries";
import { resolveFileViewLink } from "../../../services/file-view/resolve-file-view-link.service";
import { respondWith } from "../../../utils/respond-with.util";

export const getFileViewLink = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const user = authedUser(res);
    const { fileUrl } = fileViewLinkBodySchema.parse(req.body);
    await assertCanViewFile(fileUrl, String(user._id));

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
