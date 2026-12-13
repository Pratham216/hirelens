import { z } from "zod";

export const processingProgressPayloadSchema = z.object({
  taskId: z.string().min(1),
  userId: z.string(),
  jobId: z.string().optional(),
  status: z.enum(["pending", "processing"]),
  percent: z.number().min(0).max(100).optional(),
  message: z.string().optional(),
  result: z.unknown().optional(),
});

export const processingCompletedPayloadSchema = z.object({
  taskId: z.string().min(1),
  userId: z.string(),
  jobId: z.string().optional(),
  result: z.unknown().optional(),
});

export const processingFailedPayloadSchema = z.object({
  taskId: z.string().min(1),
  userId: z.string(),
  jobId: z.string().optional(),
  error: z.string().min(1),
});
