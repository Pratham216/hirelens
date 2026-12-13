import { z } from "zod";

const nonEmptyString = z.string().min(1);

export const cronJobIdParamsSchema = z
  .object({
    id: nonEmptyString,
  })
  .passthrough();

export const patchCronJobSchema = z
  .object({
    schedule: z.string().min(1).optional(),
    status: z.enum(["active", "paused"]).optional(),
    description: z.string().optional(),
  })
  .passthrough();

export const cronJobLogsQuerySchema = z
  .object({
    limit: z.coerce.number().optional(),
  })
  .passthrough();

export type CronJobLogsQuery = z.infer<typeof cronJobLogsQuerySchema>;
