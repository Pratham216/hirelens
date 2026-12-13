import type { Response } from "express";
import { StatusCodes } from "../constants/status-codes";

export function sendJsonDownload(res: Response, payload: unknown): void {
  res.setHeader("Content-Type", "application/json");
  res.status(StatusCodes.OK).send(JSON.stringify(payload, null, 2));
}
