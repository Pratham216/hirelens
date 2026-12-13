import { healthResponseSchema } from "@hirelens/contracts/rest-misc";
import type { Request, Response } from "express";
import { getAllStatuses } from "../services/external/external-service-registry.service";
import { APP_ENV } from "../utils/app-env";
import { respondWith } from "../utils/respond-with.util";

export const healthCheck = (_req: Request, res: Response): void => {
  respondWith(res, healthResponseSchema, {
    status: "UP",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: "1.0.0",
    environment: APP_ENV,
    vendors: {},
    services: getAllStatuses(),
  });
};
