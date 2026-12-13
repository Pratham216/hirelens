import { z } from "zod";
import { emailSchema } from "./email.schema.js";

const nonEmptyString = z.string().min(1);
const objectIdString = z.string().regex(/^[0-9a-fA-F]{24}$/);

export const companyAssignmentSchema = z.object({
  kind: z.enum(["job", "client"]),
  recordId: objectIdString,
  profileId: nonEmptyString,
  expectedProfileId: z.string().nullable(),
});

export const orgIdParamsSchema = z
  .object({
    id: objectIdString,
  })
  .passthrough();

export const userIdParamsSchema = z
  .object({
    user_id: objectIdString,
  })
  .passthrough();

export const jobIdParamsSchema = z
  .object({
    job_id: objectIdString,
  })
  .passthrough();

export const userSearchQuerySchema = z
  .object({
    q: z.string().min(1),
    limit: z.coerce.number().min(1).max(50).optional(),
  })
  .passthrough();

export const orgListQuerySchema = z
  .object({
    search: z.string().optional(),
    limit: z.coerce.number().min(1).max(200).optional(),
  })
  .passthrough();

export const orgJobsQuerySchema = z
  .object({
    offset: z.coerce.number().int().min(0).max(1_000_000).default(0),
    limit: z.coerce.number().int().min(1).max(200).default(200),
  })
  .passthrough();

export const orgCreateBodySchema = z
  .object({
    organization_name: nonEmptyString,
    website: z.string().optional(),
  })
  .passthrough();

export const orgUpdateBodySchema = z
  .object({
    organization_name: nonEmptyString.optional(),
    website: z.string().nullable().optional(),
    linkedIn: z.string().nullable().optional(),
    industry: z.string().nullable().optional(),
    companySize: z.string().nullable().optional(),
    headquarters: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
  })
  .passthrough();

export const userMoveBodySchema = z
  .object({
    userId: objectIdString,
    targetOrganisationId: objectIdString,
    moveJobs: z.coerce.boolean().optional(),
  })
  .passthrough();

export const userRoleBodySchema = z
  .object({
    role: z.enum(["admin", "recruiter", "viewer", "client"]),
  })
  .passthrough();

export const userCreateBodySchema = z
  .object({
    email: emailSchema,
    password: z.string().min(8),
    firstName: nonEmptyString,
    lastName: z.string().optional(),
    organisationId: objectIdString,
    role: z.enum(["admin", "recruiter", "viewer"]).optional(),
  })
  .passthrough();

export const userDeactivateBodySchema = z
  .object({
    isActive: z.boolean(),
  })
  .passthrough();

export const orgSlugChangeBodySchema = z
  .object({
    slug: z.string().max(200),
    rewriteClientEmails: z.boolean().optional(),
    expectedCurrentSlug: z.string().nullable().optional(),
  })
  .passthrough();

export const companyParamsSchema = z
  .object({
    id: objectIdString,
    profileId: z.string().min(1).max(100),
  })
  .passthrough();

export const companyWebsiteChangeBodySchema = z
  .object({
    website: z.string().max(500),
    rewriteClientEmails: z.boolean().optional(),
    expectedCurrentWebsite: z.string().nullable().optional(),
  })
  .passthrough();

export const companySlugChangeBodySchema = z
  .object({
    slug: z.string().max(200),
    expectedCurrentSlug: z.string().nullable().optional(),
  })
  .passthrough();

const companyField = z.string().max(5000).nullable().optional();

export const companyUpdateBodySchema = z
  .object({
    expectedName: z.string().nullable(),
    organization_name: z.string().max(200).nullable().optional(),
    linkedIn: companyField,
    companyLinkedin: companyField,
    instagram: companyField,
    facebook: companyField,
    description: companyField,
    industry: companyField,
    companySize: companyField,
    foundedIn: companyField,
    headquarters: companyField,
    primaryColor: companyField,
    secondaryColor: companyField,
  })
  .passthrough();

export const orgAdminRecordSchema = z.record(z.string(), z.unknown());

export const orgAdminListResponseSchema = z.object({
  statusCode: z.number(),
  data: z.array(orgAdminRecordSchema),
});

export const orgAdminResponseSchema = z.object({
  statusCode: z.number(),
  data: orgAdminRecordSchema,
});

export type JobIdParams = z.infer<typeof jobIdParamsSchema>;
