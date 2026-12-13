import { z } from "zod";

export const fileViewLinkBodySchema = z
  .object({
    fileUrl: z.string().min(1),
  })
  .passthrough();

export const fileViewLinkResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    url: z.string(),
    kind: z.enum(["derived-pdf", "original"]),
    conversion: z.enum(["ready", "processing", "failed", "not-needed"]),
  }),
  statusCode: z.number(),
});

