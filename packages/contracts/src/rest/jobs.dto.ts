import { z } from "zod";
import { paginationEnvelopeSchema } from "./pagination.dto.js";

const nonEmptyString = z.string().min(1);
const optionalString = z.string().optional();

export const jobIdParamsSchema = z.object({
  job_id: nonEmptyString,
});

export const updateJobSalaryVisibilityBodySchema = z
  .object({
    should_salary_visible: z.boolean(),
  })
  .passthrough();

export const salaryVisibilityResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    job_id: z.string(),
    should_salary_visible: z.boolean(),
  }),
});

export const deleteJobResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    job_id: z.string(),
    deleted: z.literal(true),
  }),
});

export const targetJobIdParamsSchema = z
  .object({
    target_job_id: nonEmptyString,
  })
  .passthrough();

export const gradeImportedParamsSchema = z
  .object({
    target_job_id: nonEmptyString,
    application_id: nonEmptyString,
  })
  .passthrough();

export const allJobsQuerySchema = z
  .object({
    page: z.coerce.number().optional(),
    limit: z.coerce.number().optional(),
    experienceFilter: optionalString,
    jobTypeFilter: optionalString,
    locationFilter: optionalString,
    datePostedFilter: optionalString,
    searchTerm: optionalString,
  })
  .passthrough();

export const getJobDetailsBodySchema = z
  .object({
    page: z.coerce.number().int().min(1).max(10_000).optional(),
    limit: z.coerce.number().int().min(1).max(500).optional(),
    filters: z.unknown().optional(),
    sort: z.unknown().optional(),
    favoritesOnly: z.boolean().optional(),
    includeFacets: z.boolean().optional(),
  })
  .passthrough()
  .optional()
  .default({});

export const getJobDetailsFacetsBodySchema = z
  .object({
    filters: z.unknown().optional(),
    favoritesOnly: z.boolean().optional(),
  })
  .passthrough()
  .optional()
  .default({});

export const jobDetailsPaginationSchema = paginationEnvelopeSchema;

export const jobDetailsFacetsResponseSchema = z.object({
  hiringStageCountsGlobal: z.record(z.string(), z.number()),
  candidateTypeCountsGlobal: z.record(z.string(), z.number()),
  locationFacets: z.array(z.unknown()),
  filteredFacets: z.object({
    hiringStages: z.array(z.unknown()),
    types: z.array(z.unknown()),
  }),
});

export const jobDetailsResponseSchema = jobDetailsFacetsResponseSchema
  .partial()
  .extend({
    job: z.unknown(),
    candidates: z.array(z.unknown()),
    pagination: jobDetailsPaginationSchema,
  })
  .passthrough();

export const takeActionOnJobSchema = z
  .object({
    job_id: nonEmptyString,
    action: z.enum(["closed", "draft", "active"]),
  })
  .passthrough();

export const jobListingRowSchema = z
  .object({
    _id: z.string(),
    job_title: z.string(),
    job_location: z.string().nullable(),
    job_type: z.array(z.string()).nullable(),
    companyName: z.string(),
    companyProfilePicture: z.string().nullable(),
    mustHaveSkills: z.array(z.string()),
    importantToHaveSkills: z.array(z.string()),
    idealCandidateSummary: z.string(),
    ctcDisplay: z.string().optional(),
    salaryDisplay: z.string().nullable().optional(),
    salaryRangeDisplay: z.string().optional(),
    salaryParamDisplay: z.string().optional(),
    postedDateDisplay: z.string().optional(),
    experienceDisplay: z.string().optional(),
    postedDaysAgo: z.number().optional(),
    jobHeaderDateDisplay: z.string().optional(),
    salaryVisible: z.boolean().optional(),
  })
  .passthrough();

export const jobListingsPaginationSchema = z.object({
  currentPage: z.number(),
  totalPages: z.number(),
  totalJobs: z.number(),
  hasMore: z.boolean(),
  limit: z.number(),
});

export const jobListingsResponseSchema = z.object({
  data: z.array(jobListingRowSchema),
  pagination: jobListingsPaginationSchema,
});

export type JobIdParams = z.infer<typeof jobIdParamsSchema>;
export type AllJobsQuery = z.infer<typeof allJobsQuerySchema>;
export type GetJobDetailsBody = z.infer<typeof getJobDetailsBodySchema>;
export type JobDetailsResponse = z.infer<typeof jobDetailsResponseSchema>;
export type GetJobDetailsFacetsBody = z.infer<
  typeof getJobDetailsFacetsBodySchema
>;
export type JobDetailsFacetsResponse = z.infer<
  typeof jobDetailsFacetsResponseSchema
>;
export type JobListingRow = z.infer<typeof jobListingRowSchema>;

