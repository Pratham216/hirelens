import { z } from "zod";
import { canParseUrl } from "./can-parse-url.util.js";

const parseableUrl = z
  .string()
  .refine((value) => canParseUrl(value), {
    message: "Invalid fileUrl format",
  })
  .optional();

export const parseResumeBodySchema = z
  .object({
    fileUrl: parseableUrl,
    resumeText: z.string().optional(),
    resumeUrl1: z.string().optional(),
  })
  .passthrough()
  .refine((body) => !!(body.fileUrl || (body.resumeText && body.resumeUrl1)), {
    message: "Either fileUrl, CV file, or resume text with URL is required.",
  });

export type ParseResumeBody = z.infer<typeof parseResumeBodySchema>;
