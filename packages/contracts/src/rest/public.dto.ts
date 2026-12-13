import { z } from "zod";

export const searchLocationsQuerySchema = z.object({
  q: z.string().min(2).max(100),
  limit: z.coerce.number().int().min(1).max(25).optional(),
});

