import { z } from "zod";

export const sourcingOptionRowSchema = z.object({
  _id: z.string(),
  userId: z.string(),
  name: z.string(),
});

export const sourcingOptionsResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.array(sourcingOptionRowSchema),
});

export const sourcingOptionResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: sourcingOptionRowSchema,
});

export const deleteSourcingOptionResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    id: z.string(),
  }),
});
