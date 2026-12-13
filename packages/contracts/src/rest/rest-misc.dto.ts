import { z } from "zod";

export const healthResponseSchema = z
  .object({
    status: z.string(),
    timestamp: z.string(),
    uptime: z.number(),
    version: z.string(),
    environment: z.string(),
    vendors: z.unknown(),
    services: z.unknown(),
  })
  .passthrough();

export const locationsResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    locations: z.array(z.string()),
  }),
});

export const systemAdminLoginResponseSchema = z.object({
  message: z.string(),
  statusCode: z.number(),
  data: z.object({
    access_token: z.string(),
  }),
});

