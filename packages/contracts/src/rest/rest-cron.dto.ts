import { z } from "zod";

export const cronJobRecordSchema = z.record(z.string(), z.unknown());

export const cronJobsListResponseSchema = z.object({
  statusCode: z.number(),
  data: z.array(cronJobRecordSchema),
});

export const cronJobResponseSchema = z.object({
  statusCode: z.number(),
  data: cronJobRecordSchema,
});

export const cronJobLogsResponseSchema = z.object({
  statusCode: z.number(),
  data: z.array(cronJobRecordSchema),
});

export const triggerCronJobResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
});

