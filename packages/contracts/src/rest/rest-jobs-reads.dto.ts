import { z } from "zod";
import { paginationEnvelopeSchema } from "./pagination.dto.js";

export const jobsByHrRowSchema = z
  .object({
    organizationProfileName: z.string(),
    profilePicture: z.string().nullable(),
    candidates: z.number(),
    aiInterviewEnabled: z.boolean(),
    ctcDisplay: z.string().optional(),
    ctcAmountDisplay: z.string().optional(),
    ctcPeriodDisplay: z.string().optional(),
    salaryRangeDisplay: z.string().optional(),
    postedOnDisplay: z.string().optional(),
    postedOnDateDisplay: z.string().optional(),
    postedOnTimeDisplay: z.string().optional(),
    experienceDisplay: z.string().optional(),
    jobHeaderDateDisplay: z.string().optional(),
    salaryVisible: z.boolean().optional(),
  })
  .passthrough();

export const jobsByHrQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(200).optional(),
    search: z.string().optional(),
    jobType: z.string().optional(),
    location: z.string().optional(),
    company: z.string().optional(),
    aiInterview: z.string().optional(),
    status: z.string().optional(),
    excludeDrafts: z.enum(["true", "false"]).optional(),
  })
  .passthrough();

export const jobsByHrCountsSchema = z.object({
  jobType: z.record(z.string(), z.number()),
  location: z.record(z.string(), z.number()),
  aiInterview: z.record(z.string(), z.number()),
  company: z.record(z.string(), z.number()),
});

export const jobsByHrFilterOptionsSchema = z.object({
  locations: z.array(z.string()),
  companies: z.array(z.string()),
});

export const jobsByHrResponseSchema = z.object({
  message: z.string(),
  data: z.array(jobsByHrRowSchema),
  pagination: paginationEnvelopeSchema,
  counts: jobsByHrCountsSchema,
  filterOptions: jobsByHrFilterOptionsSchema,
});

export const filterCountsDataSchema = z.object({
  experience: z.record(z.string(), z.number()),
  jobType: z.record(z.string(), z.number()),
  locations: z.record(z.string(), z.number()),
  datePosted: z.record(z.string(), z.number()),
});

export const filterCountsResponseSchema = z.object({
  message: z.string(),
  statusCode: z.number().optional(),
  data: filterCountsDataSchema,
});

export const jobLocationsResponseSchema = z.object({
  message: z.string(),
  statusCode: z.number().optional(),
  data: z.array(z.string()),
});

export const takeActionOnJobResponseSchema = z.object({
  message: z.string(),
  statusCode: z.number(),
});

export const hiringStageResponseSchema = z.object({
  message: z.string(),
  data: z.unknown(),
});

export type JobsByHrRow = z.infer<typeof jobsByHrRowSchema>;
export type JobsByHrCounts = z.infer<typeof jobsByHrCountsSchema>;
export type JobsByHrFilterOptions = z.infer<typeof jobsByHrFilterOptionsSchema>;
