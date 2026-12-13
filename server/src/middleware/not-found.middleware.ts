import type { Request, Response } from "express";
import { StatusCodes } from "../constants/status-codes";

export const notFoundMiddleware = (req: Request, res: Response): void => {
  res.status(StatusCodes.NOT_FOUND).json({
    error: {
      message: `Route ${req.method} ${req.path} not found`,
    },
  });
};
