import { toggleFavoriteSchema } from "@hirelens/contracts/rest-dashboard";
import {
  favoritesResponseSchema,
  toggleFavoriteResponseSchema,
} from "@hirelens/contracts/rest-engagement";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import {
  getFavoritesForRecruiter,
  toggleFavoriteForRecruiterFlow,
} from "../../../services/engagement/favorites.service";
import { respondWith } from "../../../utils/respond-with.util";

export const getFavorites = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);

    const favorites = await getFavoritesForRecruiter(userId);

    respondWith(res, favoritesResponseSchema, {
      statusCode: StatusCodes.OK,
      message: "Favorites fetched successfully",
      data: {
        favorites,
      },
    });
  }
);

export const toggleFavorite = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = authedUser(res)._id.toString();
    const { idOrEmail, favorite } = toggleFavoriteSchema.parse(req.body);

    const result = await toggleFavoriteForRecruiterFlow({
      recruiterId: userId,
      idOrEmail,
      favorite,
    });

    respondWith(res, toggleFavoriteResponseSchema, {
      statusCode: StatusCodes.OK,
      message: result.added ? "Added to favorites" : "Removed from favorites",
      data: result,
    });
  }
);
