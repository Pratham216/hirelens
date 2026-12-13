import { z } from "zod";

export const createResumeShareLinkBodySchema = z.object({
  applicationId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid application id"),
});

export const resumeShareLinkParamsSchema = z.object({
  shortId: z.string().regex(/^[A-Za-z0-9_-]{12}$/, "Invalid share link"),
});

export const resumeShareLinkResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    shortId: z.string(),
    url: z.string(),
  }),
});

export const revokeResumeShareLinkResponseSchema = z.object({
  message: z.string(),
  data: z.object({ revoked: z.boolean() }),
});

export type ResumeShareLinkResponse = z.infer<
  typeof resumeShareLinkResponseSchema
>;
