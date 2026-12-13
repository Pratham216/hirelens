import { locationsResponseSchema } from "@hirelens/contracts/rest-misc";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { searchLocations } from "../../../services/location/location-search.service";
import { parsePagination } from "../../../utils/pagination.util";
import { respondWith } from "../../../utils/respond-with.util";

export const searchLocationsController = asyncHandler(
  (req: Request, res: Response): Promise<void> => {
    const q = typeof req.query.q === "string" ? req.query.q : "";
    const { limit } = parsePagination(req.query, { limit: 10, maxLimit: 100 });

    respondWith(res, locationsResponseSchema, {
      statusCode: StatusCodes.OK,
      message: "Locations fetched successfully",
      data: { locations: searchLocations(q, limit) },
    });
    return Promise.resolve();
  }
);
