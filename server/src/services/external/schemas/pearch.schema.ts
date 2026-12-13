import { z } from "zod";

const stringId = z
  .union([z.string(), z.number()])
  .nullish()
  .transform((value) =>
    value === null || value === undefined ? undefined : String(value)
  );

const pearchExperienceRoleSchema = z.looseObject({
  title: z.unknown().optional(),
  start_date: z.unknown().optional(),
  end_date: z.unknown().optional(),
  experience_summary: z.unknown().optional(),
  description: z.unknown().optional(),
  location: z.unknown().optional(),
  is_current_experience: z.unknown().optional(),
  duration_years: z.unknown().optional(),
});

const pearchCompanyInfoSchema = z.looseObject({
  name: z.unknown().optional(),
  icon: z.unknown().optional(),
  num_employees_range: z.unknown().optional(),
  is_startup: z.unknown().optional(),
  founded_in: z.unknown().optional(),
  domain: z.unknown().optional(),
  linkedin_url: z.unknown().optional(),
});

const pearchExperienceEntrySchema = z.looseObject({
  company_info: pearchCompanyInfoSchema.nullish(),
  company: z.unknown().optional(),
  company_roles: z.array(pearchExperienceRoleSchema).nullish(),
});

const pearchEducationEntrySchema = z.looseObject({
  campus: z.unknown().optional(),
  university: z.unknown().optional(),
  university_info: z.looseObject({ icon: z.unknown().optional() }).nullish(),
  degree: z.union([z.string(), z.array(z.string())]).nullish(),
  major: z.unknown().optional(),
  specialization: z.unknown().optional(),
  specialization_category: z.unknown().optional(),
  university_linkedin_url: z.unknown().optional(),
  start_date: z.unknown().optional(),
  end_date: z.unknown().optional(),
});

const pearchProfileSchema = z.looseObject({
  first_name: z.string().nullish(),
  last_name: z.string().nullish(),
  title: z.string().nullish(),
  summary: z.string().nullish(),
  location: z.unknown().optional(),
  picture_url: z.string().nullish(),
  linkedin_slug: z.string().nullish(),
  total_experience_years: z.number().nullish(),
  followers_count: z.number().nullish(),
  connections_count: z.number().nullish(),
  expertise: z.array(z.string()).nullish(),
  gender: z.string().nullish(),
  is_top_universities: z.boolean().nullish(),
  is_opentowork: z.boolean().nullish(),
  is_open_to_work: z.boolean().nullish(),
  experiences: z.array(pearchExperienceEntrySchema).nullish(),
  educations: z.array(pearchEducationEntrySchema).nullish(),
  education: z.array(pearchEducationEntrySchema).nullish(),
  personal_emails: z.array(z.string()).nullish(),
  business_emails: z.array(z.string()).nullish(),
  best_personal_email: z.string().nullish(),
  best_business_email: z.string().nullish(),
  phone_numbers: z.array(z.string()).nullish(),
});

const pearchInsightSchema = z.looseObject({
  subquery: z.unknown().optional(),
  match_level: z.unknown().optional(),
  rationale: z.unknown().optional(),
  short_rationale: z.unknown().optional(),
});

const pearchInsightsSchema = z.looseObject({
  overall_summary: z.string().nullish(),
  query_insights: z.array(pearchInsightSchema).nullish(),
});

const pearchSearchResultSchema = z.looseObject({
  docid: z.string(),
  score: z.number().nullish(),
  profile: pearchProfileSchema.nullish(),
  insights: pearchInsightsSchema.nullish(),
});

export type PearchSearchResult = z.infer<typeof pearchSearchResultSchema>;

export const pearchSearchResponseSchema = z.looseObject({
  search_results: z.array(pearchSearchResultSchema).default([]),
  uuid: stringId,
  thread_id: stringId,
  total_results: z.number().nullish(),
});

export type PearchSearchResponse = z.infer<typeof pearchSearchResponseSchema>;

export const pearchProfileResponseSchema = z.looseObject({
  profile: pearchProfileSchema.nullish(),
});

export type PearchProfileResponse = z.infer<typeof pearchProfileResponseSchema>;

export const pearchCompanySchema = z.looseObject({
  name: z.string().nullish(),
  company_name: z.string().nullish(),
  website: z.string().nullish(),
  website_url: z.string().nullish(),
  linkedin_url: z.string().nullish(),
  description_full: z.string().nullish(),
  description: z.string().nullish(),
  about: z.string().nullish(),
  founded_in: z.union([z.string(), z.number()]).nullish(),
  founded_year: z.union([z.string(), z.number()]).nullish(),
  num_employees_range: z.union([z.string(), z.number()]).nullish(),
  num_employees_actual: z.union([z.string(), z.number()]).nullish(),
  num_employees: z.union([z.string(), z.number()]).nullish(),
  employee_count_range: z.union([z.string(), z.number()]).nullish(),
  employee_count: z.union([z.string(), z.number()]).nullish(),
  employee_count_exact: z.union([z.string(), z.number()]).nullish(),
  icon: z.string().nullish(),
  logo_url: z.string().nullish(),
  logo: z.string().nullish(),
  industry: z.union([z.string(), z.array(z.string())]).nullish(),
  industries: z.union([z.string(), z.array(z.string())]).nullish(),
  specialties: z.array(z.string()).nullish(),
  headquarters: z
    .looseObject({
      city: z.string().nullish(),
      state: z.string().nullish(),
      country: z.string().nullish(),
    })
    .nullish(),
  locations: z.array(z.unknown()).nullish(),
  social_urls: z.array(z.string()).nullish(),
});

export type PearchCompany = z.infer<typeof pearchCompanySchema>;

export const pearchCompanyResponseSchema = z.looseObject({
  company: pearchCompanySchema.nullish(),
  data: pearchCompanySchema.nullish(),
});
const pearchSearchRequirementSchema = z.object({
  search_requirement: z.string(),
  must_have: z.boolean(),
});

export const pearchSearchParamsSchema = z.looseObject({
  query: z.string().optional(),
  search_requirements: z.array(pearchSearchRequirementSchema).optional(),
  thread_id: z.string().optional(),
  limit: z.number().optional(),
  offset: z.number().optional(),
  reveal_emails: z.boolean().optional(),
  reveal_phones: z.boolean().optional(),
  profile_scoring: z.boolean().optional(),
  custom_filters: z
    .looseObject({
      locations: z.array(z.string()).optional(),
      min_total_experience_years: z.number().optional(),
      max_total_experience_years: z.number().optional(),
    })
    .optional(),
  custom_filters_mode: z.string().optional(),
  docid_blacklist: z.array(z.string()).optional(),
  type: z.string().optional(),
  insights: z.boolean().optional(),
  high_freshness: z.boolean().optional(),
  strict_filters: z.boolean().optional(),
  filter_out_no_emails: z.boolean().optional(),
  filter_out_no_phones: z.boolean().optional(),
  filter_out_no_phones_or_emails: z.boolean().optional(),
  async: z.boolean().optional(),
  time_budget: z.number().optional(),
  fill_with_low_confidence_results: z.boolean().optional(),
  open_to_work: z.boolean().optional(),
});

export type PearchSearchParams = z.infer<typeof pearchSearchParamsSchema>;
