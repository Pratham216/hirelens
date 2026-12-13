import { z } from "zod";

export const organisationProfileSchema = z
  .object({
    profileId: z.string().nullish(),
    organization_name: z.unknown().nullish(),
    website: z.unknown().nullish(),
    linkedIn: z.unknown().nullish(),
    instagram: z.unknown().nullish(),
    facebook: z.unknown().nullish(),
    companyLinkedin: z.unknown().nullish(),
    description: z.unknown().nullish(),
    industry: z.unknown().nullish(),
    companySize: z.unknown().nullish(),
    foundedIn: z.union([z.string(), z.number()]).nullish(),
    headquarters: z.unknown().nullish(),
    bannerImage: z.unknown().nullish(),
    profilePicture: z.unknown().nullish(),
    primaryColor: z.unknown().nullish(),
    secondaryColor: z.unknown().nullish(),
    slug: z.unknown().nullish(),
  })
  .passthrough();

export const organisationSnapshotSchema = z
  .object({
    _id: z.string(),
    organizationProfiles: z.array(organisationProfileSchema).optional(),
  })
  .passthrough();

export const hrRecentJobSchema = z
  .object({
    _id: z.string(),
    candidates: z.number(),
  })
  .passthrough();

export const hrDashboardDataSchema = z
  .object({
    jobCount: z.number(),
    jobCountLast7Days: z.number(),
    activeJobs: z.number(),
    mostRecentJob: hrRecentJobSchema.nullable(),
    talentPoolCount: z.number(),
    shortlistedCount: z.number(),
    offersMadeCount: z.number(),
    activeJobCountLast7Days: z.number(),
    talentPoolLast7Days: z.number(),
    shortlistedLast7Days: z.number(),
    offersMadeLast7Days: z.number(),
  })
  .passthrough();

export const hrDashboardResponseSchema = z.object({
  message: z.string(),
  data: hrDashboardDataSchema,
});

export const jobProgressSchema = z
  .object({
    jobId: z.string(),
    jobTitle: z.string(),
    jobCode: z.string(),
    total: z.number(),
    unreviewed: z.number(),
    shortlisted: z.number(),
  })
  .passthrough();

export const newCandidateSchema = z
  .object({
    candidateId: z.string(),
    jobId: z.string(),
    name: z.string(),
    jobTitle: z.string(),
    score: z.number().nullable(),
    appliedAt: z.string(),
  })
  .passthrough();

export const dashboardAnalyticsDataSchema = z
  .object({
    jobProgress: z.array(jobProgressSchema),
    newCandidates: z.array(newCandidateSchema),
    unreviewedTotal: z.number(),
  })
  .passthrough();

export const dashboardAnalyticsResponseSchema = z.object({
  message: z.string(),
  data: dashboardAnalyticsDataSchema,
});

export const updateUserHrDetailsResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: organisationSnapshotSchema,
});

export const enrichCompanyResponseSchema = z.object({
  message: z.string(),
  data: organisationSnapshotSchema,
  statusCode: z.number(),
});

export const userHrDetailsDataSchema = z
  .object({
    organizationProfiles: z.array(organisationProfileSchema),
    activeProfileIndex: z.number(),
    activeProfileExists: z.boolean(),
  })
  .passthrough();

export const userHrDetailsResponseSchema = z.object({
  message: z.string(),
  data: userHrDetailsDataSchema,
});

export const deleteUserHrProfileResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    organizationProfiles: z.array(z.record(z.string(), z.unknown())),
    deletedProfileIndex: z.number(),
  }),
});

export type HrDashboardData = z.infer<typeof hrDashboardDataSchema>;
export type HrDashboardResponse = z.infer<typeof hrDashboardResponseSchema>;
export type DashboardAnalyticsData = z.infer<
  typeof dashboardAnalyticsDataSchema
>;
export type DashboardAnalyticsResponse = z.infer<
  typeof dashboardAnalyticsResponseSchema
>;
