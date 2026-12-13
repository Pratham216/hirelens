import { jobsByHrResponseSchema } from "@hirelens/contracts/rest-jobs-reads";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { getJobsByHrForUser } from "../../../services/jobs-reads/jobs-by-hr.service";
import { buildPaginationEnvelope } from "../../../utils/build-pagination-envelope.util";
import { respondWith } from "../../../utils/respond-with.util";
import { signJobProfilePictureMap } from "./utils/sign-organisation-image-fields.util";

export const getJobsByHR = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);
    const pageResult = await getJobsByHrForUser(userId, req.query);
    const signed = await signJobProfilePictureMap(
      new Map(
        pageResult.rows.map((row) => [String(row._id), row.profilePicture])
      )
    );
    const data = pageResult.rows.map((row) => ({
      ...row,
      profilePicture: signed.get(String(row._id)) ?? null,
    }));

    respondWith(
      res,
      jobsByHrResponseSchema,
      {
        message: "Jobs fetched successfully",
        data,
        pagination: buildPaginationEnvelope(
          pageResult.page,
          pageResult.limit,
          pageResult.total
        ),
        counts: pageResult.counts,
        filterOptions: pageResult.filterOptions,
      },
      StatusCodes.OK
    );
  }
);
