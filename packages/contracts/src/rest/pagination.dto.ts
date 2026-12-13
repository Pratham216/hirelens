import { z } from "zod";

export const paginationEnvelopeSchema = z.object({
  currentPage: z.number(),
  totalPages: z.number(),
  totalJobs: z.number(),
  hasMore: z.boolean(),
  limit: z.number(),
});

