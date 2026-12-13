import { z } from "zod";
import { normalizedEmailSchema } from "./email.schema.js";

const nonEmptyString = z.string().min(1);

export const checkDuplicateApplicationBodySchema = z
  .object({
    jobId: nonEmptyString,
    email: normalizedEmailSchema,
  })
  .passthrough();

export const noDuplicateResponseSchema = z.object({
  message: z.string(),
  data: z.object({ duplicate: z.literal(false) }),
});

export const duplicateFoundResponseSchema = z.object({
  message: z.string(),
  data: z
    .object({
      duplicate: z.literal(true),
      applicationDate: z.unknown().optional(),
      aiInterviewEnabled: z.boolean(),
      interviewCompleted: z.boolean().optional(),
      scenarioId: z.string().nullable().optional(),
      sessionId: z.string().nullable().optional(),
      isBulkUpload: z.boolean().optional(),
      canMerge: z.boolean().optional(),
    })
    .passthrough(),
});

export const jobDetailReadResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    jobData: z.record(z.string(), z.unknown()),
    organizationProfileIndex: z.number(),
    organizationProfileId: z.string().nullable().optional(),
    organizationProfileName: z.string().nullable(),
    screeningCriteriaData: z.record(z.string(), z.unknown()),
    screeningData: z.record(z.string(), z.unknown()),
  }),
});

export const companyDetailsResponseSchema = z.object({
  message: z.string(),
  data: z.record(z.string(), z.unknown()),
});

export type JobDetailReadResponse = z.infer<typeof jobDetailReadResponseSchema>;

