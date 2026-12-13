import {
  findJobsByHr,
  type JobsByHrPage,
} from "@queries/jobs-reads-by-hr.queries";
import { buildJobDisplayFields } from "../../utils/job-display.util";
import { parsePagination } from "../../utils/pagination.util";

function splitListParam(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) => String(item).split(","));
  }
  if (typeof value === "string" && value.length > 0) {
    return value.split(",");
  }
  return [];
}

export interface JobsByHrInput {
  search?: unknown;
  jobType?: unknown;
  location?: unknown;
  company?: unknown;
  aiInterview?: unknown;
  status?: unknown;
  excludeDrafts?: unknown;
  page?: unknown;
  limit?: unknown;
}

export async function getJobsByHrForUser(
  userId: string,
  input: JobsByHrInput
): Promise<JobsByHrPage & { page: number; limit: number }> {
  const { page, limit } = parsePagination(
    { page: input.page, limit: input.limit },
    { page: 1, limit: 12 }
  );
  const result = await findJobsByHr(userId, {
    search: typeof input.search === "string" ? input.search : "",
    jobType: splitListParam(input.jobType),
    location: splitListParam(input.location),
    company: splitListParam(input.company),
    aiInterview: splitListParam(input.aiInterview),
    status: splitListParam(input.status),
    excludeDrafts: input.excludeDrafts === "true",
    page,
    limit: input.limit === undefined ? undefined : limit,
  });
  const pageResult = result as JobsByHrPage;
  const effectiveLimit =
    input.limit === undefined ? Math.max(pageResult.total, 1) : limit;
  const rows = pageResult.rows.map((row) => ({
    ...row,
    ...buildJobDisplayFields({
      min_salary_range: (row as Record<string, unknown>).min_salary_range as
        | string
        | null
        | undefined,
      max_salary_range: (row as Record<string, unknown>).max_salary_range as
        | string
        | null
        | undefined,
      salary_param: (row as Record<string, unknown>).salary_param as
        | string
        | null
        | undefined,
      should_salary_visible: (row as Record<string, unknown>)
        .should_salary_visible as boolean | null | undefined,
      min_experience: (row as Record<string, unknown>).min_experience as
        | string
        | null
        | undefined,
      max_experience: (row as Record<string, unknown>).max_experience as
        | string
        | null
        | undefined,
      experience_param: (row as Record<string, unknown>).experience_param as
        | string
        | null
        | undefined,
      createdAt: (row as Record<string, unknown>).createdAt as
        | string
        | undefined,
    }),
  }));
  return { ...pageResult, rows, page, limit: effectiveLimit };
}
