import { z } from "zod";
import { normalizedEmailSchema } from "./email.schema.js";
import { paginationEnvelopeSchema } from "./pagination.dto.js";

const nonEmptyString = z.string().min(1);
const optionalString = z.string().optional();
const optionalTimestamp = z.union([z.string(), z.number()]).optional();

export { nonEmptyString, optionalString, optionalTimestamp };

const objectIdString = z.string().regex(/^[0-9a-fA-F]{24}$/);

export const flaggedLogParamsSchema = z
  .object({
    id: objectIdString,
    type: nonEmptyString,
  })
  .passthrough();

export const sourcingOptionParamsSchema = z
  .object({
    id: nonEmptyString,
  })
  .passthrough();

export const talentPoolQuerySchema = z
  .object({
    page: z.coerce.number().optional(),
    limit: z.coerce.number().optional(),
    search: optionalString,
    favoritesOnly: optionalString,
    sourcedBy: optionalString,
    includeSourcingOptions: optionalString,
  })
  .passthrough();

export const stageCandidatesQuerySchema = z
  .object({
    group: optionalString,
    search: optionalString,
    page: z.coerce.number().optional(),
    limit: z.coerce.number().optional(),
    favoritesOnly: optionalString,
    companies: optionalString,
    locations: optionalString,
    stages: optionalString,
  })
  .passthrough();

export const notificationsQuerySchema = z
  .object({
    limit: z.coerce.number().optional(),
  })
  .passthrough();

export const jobsForImportQuerySchema = z
  .object({
    excludeJobId: optionalString,
    sourcingUserId: z.union([z.string(), z.array(z.string())]).optional(),
  })
  .passthrough();

export const getUserHrDetailsQuerySchema = z
  .object({
    profileIndex: optionalString,
  })
  .passthrough();

export const deleteUserHrProfileQuerySchema = z
  .object({
    profileIndex: optionalString,
    profileId: z.string().min(1).optional(),
  })
  .passthrough();

const favoriteIdentifierSchema = z.union([
  normalizedEmailSchema,
  objectIdString,
]);

export const toggleFavoriteSchema = z
  .object({
    idOrEmail: favoriteIdentifierSchema,
    favorite: z.boolean().optional(),
  })
  .passthrough()
  .refine(
    (body) => {
      if (body.favorite !== true) {
        return true;
      }
      return body.idOrEmail.includes("@");
    },
    { message: "An email is required to star a candidate" }
  );

export const flagCandidateSchema = z
  .object({
    candidateId: nonEmptyString,
    reason: nonEmptyString,
  })
  .passthrough();

export const updateUserHrDetailsSchema = z
  .object({
    profileIndex: z.unknown().optional(),
    organization_name: optionalString,
    primaryColor: optionalString,
    secondaryColor: optionalString,
    website: optionalString,
    linkedIn: optionalString,
    instagram: optionalString,
    facebook: optionalString,
    description: optionalString,
    industry: optionalString,
    companySize: optionalString,
    foundedIn: optionalString,
    headquarters: optionalString,
    bannerImageUrl: optionalString,
    profilePictureUrl: optionalString,
  })
  .passthrough();

export const enrichCompanySchema = z
  .object({
    companyLinkedIn: optionalString,
    profileIndex: z.unknown().optional(),
  })
  .passthrough();

const hiringStageEnum = z.enum([
  "Sourced",
  "Shortlisted",
  "Interview",
  "Hired",
  "Rejected",
]);

export const updateHiringStageSchema = z
  .object({
    user_id: nonEmptyString,
    hiringStage: hiringStageEnum,
    rejectReason: z.array(z.string()).optional(),
    jobId: z.unknown().optional(),
  })
  .passthrough();

export const markNotificationsReadSchema = z
  .object({
    ids: z.array(z.string()).optional(),
  })
  .passthrough();

export const saveCandidateCommentSchema = z
  .object({
    candidateId: nonEmptyString,
    comment: nonEmptyString,
    timestamp: z.union([z.string(), z.number()]),
  })
  .passthrough();

export const updateCandidateCommentSchema = z
  .object({
    candidateId: nonEmptyString,
    commentId: nonEmptyString,
    comment: nonEmptyString,
    timestamp: optionalTimestamp,
  })
  .passthrough();

export const deleteCandidateCommentSchema = z
  .object({
    candidateId: nonEmptyString,
    commentId: nonEmptyString,
  })
  .passthrough();

export const exportJobCsvBodySchema = z
  .object({
    stage: optionalString,
    ids: z.union([z.string(), z.array(z.string())]).optional(),
    filters: z.unknown().optional(),
  })
  .passthrough();

export const bulkImportBodySchema = z
  .object({
    sourceJobId: z.string().min(1).optional(),
    sourceJobIds: z.array(z.string().min(1)).optional(),
  })
  .passthrough()
  .refine(
    (data) => !!data.sourceJobId || (data.sourceJobIds?.length ?? 0) > 0,
    {
      message: "sourceJobId or sourceJobIds is required",
    }
  );

export const gradeImportedBodySchema = z
  .object({
    cvContent: z.record(z.string(), z.unknown()),
  })
  .passthrough();

export const gradeImportedBatchBodySchema = z
  .object({
    candidates: z
      .array(
        z
          .object({
            applicationId: nonEmptyString,
            cvContent: z.unknown(),
            fileUrl: optionalString,
          })
          .passthrough()
      )
      .min(1),
  })
  .passthrough();

export const cancelBulkImportBodySchema = z
  .object({
    applicationIds: z.array(z.string()).optional(),
  })
  .passthrough();

export const sourcingOptionBodySchema = z
  .object({
    name: z.string().trim().min(1),
  })
  .passthrough();

const transferTargetSchema = z
  .object({
    email: normalizedEmailSchema,
    name: nonEmptyString,
    count: z.number(),
    rangeFrom: z.number().optional(),
    rangeTo: z.number().optional(),
  })
  .passthrough();

export const transferCandidatesBodySchema = z
  .object({
    targets: z.array(transferTargetSchema).min(1),
  })
  .passthrough();

export const bulkImportCandidateSchema = z
  .object({
    _id: z.string(),
    firstName: z.string().nullable(),
    lastName: z.string().nullable(),
    email: z.string().nullable(),
    resumeParsedData: z.record(z.string(), z.unknown()),
    resume: z.string().nullable(),
  })
  .passthrough();

export const bulkImportSkippedCandidateSchema = z
  .object({
    firstName: z.string().nullable(),
    lastName: z.string().nullable(),
    email: z.string().nullable(),
  })
  .passthrough();

export const bulkImportResponseSchema = z.object({
  message: z.string(),
  count: z.number(),
  skipped: z.number(),
  candidates: z.array(bulkImportCandidateSchema),
  skippedCandidates: z.array(bulkImportSkippedCandidateSchema).optional(),
});

export const gradeImportedResponseSchema = z
  .object({
    message: z.string(),
    screeningScore: z.number(),
    cancelled: z.boolean().optional(),
  })
  .passthrough();

export const gradeImportedBatchResponseSchema = z.object({
  message: z.string(),
  processId: z.string(),
});

export const cancelBulkImportResponseSchema = z.object({
  message: z.string(),
  deletedCount: z.number(),
});

export const importSourceJobSchema = z
  .object({
    _id: z.string(),
    job_title: z.string().nullable().optional(),
    job_code: z.string().nullable().optional(),
    status: z.string().nullable().optional(),
    job_location: z.string().nullable().optional(),
    organizationProfileName: z.string().optional(),
    createdAt: z.unknown().optional(),
    candidateCount: z.number(),
    sourcedBy: z
      .object({ userId: z.string(), name: z.string() })
      .passthrough()
      .nullable(),
  })
  .passthrough();

export const importSourcingOptionSchema = z
  .object({
    userId: z.string(),
    name: z.string(),
    jobCount: z.number(),
  })
  .passthrough();

export const importSourcesResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    jobs: z.array(importSourceJobSchema),
    sourcingOptions: z.array(importSourcingOptionSchema),
  }),
});

export const transferEligibleUserSchema = z
  .object({
    userId: z.string(),
    email: z.string(),
    name: z.string(),
  })
  .passthrough();

export const transferEligibleUsersResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.array(transferEligibleUserSchema),
});

export const transferDetailsSchema = z
  .object({
    targetEmail: z.string(),
    targetName: z.string(),
    copiedCount: z.number(),
    alreadyPresentCount: z.number(),
  })
  .passthrough();

export const transferCandidatesResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    jobId: z.string(),
    transferDetails: z.array(transferDetailsSchema),
  }),
});

export const stageCandidateRowSchema = z
  .object({
    _id: z.string(),
    name: z.string(),
    email: z.string(),
    phoneNumber: z.string(),
    linkedin: z.string(),
    resume: z.string(),
    jobId: z.string(),
    jobTitle: z.string(),
    jobLocation: z.string(),
    jobCreatedAt: z.string(),
    organizationProfileName: z.string(),
    stage: z.string(),
    stageHistory: z.array(z.string()),
    rejectReason: z.array(z.string()),
  })
  .passthrough();

export const stageCandidatesResponseSchema = z.object({
  candidates: z.array(stageCandidateRowSchema),
  pagination: paginationEnvelopeSchema,
  companyCounts: z.record(z.string(), z.number()),
  locationCounts: z.record(z.string(), z.number()),
  stageCounts: z.record(z.string(), z.number()),
});

function toOptionalString(val: unknown): string | undefined {
  if (val == null) {
    return undefined;
  }
  return String(val);
}

function toStringValue(val: unknown, fallback = ""): string {
  if (val == null) {
    return fallback;
  }
  return String(val);
}

function toIsoDateString(val: unknown): string {
  if (val instanceof Date) {
    return val.toISOString();
  }
  if (typeof val === "string" && val.length > 0) {
    return val;
  }
  return new Date().toISOString();
}

function toNumberValue(val: unknown, fallback = 0): number {
  if (typeof val === "number" && !Number.isNaN(val)) {
    return val;
  }
  const parsed = Number(val);
  return Number.isNaN(parsed) ? fallback : parsed;
}

export const talentPoolAppliedJobSchema = z
  .object({
    candidateId: z.preprocess(toOptionalString, z.string().optional()),
    jobId: z.preprocess((val) => toStringValue(val, ""), z.string()),
    jobTitle: z.preprocess(
      (val) => toStringValue(val, "Unknown Job"),
      z.string()
    ),
    stage: z.preprocess((val) => toStringValue(val, "Applied"), z.string()),
    ranking: z.preprocess((val) => toNumberValue(val, 0), z.number()),
    createdAt: z.preprocess(toIsoDateString, z.string()),
    jobOwnerLabel: z.preprocess(
      (val) => toStringValue(val, "Unknown"),
      z.string()
    ),
    isSelf: z.preprocess((val) => Boolean(val), z.boolean()),
    jobOwnerUserId: z.preprocess(toOptionalString, z.string().optional()),
    ownerFavorited: z.preprocess((val) => Boolean(val), z.boolean()),
  })
  .passthrough();

export const talentPoolCandidateSchema = z
  .object({
    name: z.string(),
    email: z.string(),
    gender: z.string(),
    experience: z.string(),
    education: z.string(),
    phoneNumber: z.string(),
    linkedin: z.string(),
    resume: z.string(),
    appliedJobs: z.array(talentPoolAppliedJobSchema),
    favoritedByOtherRecruiters: z.boolean(),
    skills: z.array(z.string()),
    skillsSource: z.string(),
  })
  .passthrough();

export const talentPoolSourcingOptionSchema = z.object({
  userId: z.string(),
  name: z.string(),
  count: z.number(),
});

export const talentPoolResponseSchema = z.object({
  candidates: z.array(talentPoolCandidateSchema),
  pagination: paginationEnvelopeSchema,
  sourcingOptions: z.array(talentPoolSourcingOptionSchema),
});

export type TalentPoolQuery = z.infer<typeof talentPoolQuerySchema>;
export type TalentPoolCandidate = z.infer<typeof talentPoolCandidateSchema>;
export type TalentPoolResponse = z.infer<typeof talentPoolResponseSchema>;
export type StageCandidatesQuery = z.infer<typeof stageCandidatesQuerySchema>;
export type StageCandidateRow = z.infer<typeof stageCandidateRowSchema>;
export type StageCandidatesResponse = z.infer<
  typeof stageCandidatesResponseSchema
>;
export type BulkImportResponse = z.infer<typeof bulkImportResponseSchema>;
export type CancelBulkImportResponse = z.infer<
  typeof cancelBulkImportResponseSchema
>;
export type ImportSourcesResponse = z.infer<typeof importSourcesResponseSchema>;
