import { z } from "zod";

export const PEARCH_SEARCH_TYPES = ["fast", "pro"] as const;

export const PEARCH_PRO_MIN_TIME_BUDGET = 60;

export const PEARCH_MAX_LIMIT = 150;

const pearchSearchParamsShape = z.object({
  type: z.enum(PEARCH_SEARCH_TYPES),
  insights: z.boolean(),
  high_freshness: z.boolean(),
  strict_filters: z.boolean(),
  filter_out_no_emails: z.boolean(),
  filter_out_no_phones: z.boolean(),
  filter_out_no_phones_or_emails: z.boolean(),
  fill_with_low_confidence_results: z.boolean(),
  reveal_emails: z.boolean(),
  reveal_phones: z.boolean(),
  profile_scoring: z.boolean(),
  async: z.boolean(),
  custom_filters_mode: z.string().trim().min(1).max(40),
  limit: z.number().int().min(1).max(PEARCH_MAX_LIMIT),
  offset: z.number().int().min(0).max(1000),
  time_budget: z.number().int().min(1).max(600),
});

export const pearchSearchParamsSchema = pearchSearchParamsShape.superRefine(
  (params, ctx) => {
    if (
      params.type === "pro" &&
      params.time_budget < PEARCH_PRO_MIN_TIME_BUDGET
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["time_budget"],
        message: `Pro searches need a time budget of at least ${PEARCH_PRO_MIN_TIME_BUDGET} seconds`,
      });
    }
  }
);

export type PearchSearchParams = z.infer<typeof pearchSearchParamsShape>;
