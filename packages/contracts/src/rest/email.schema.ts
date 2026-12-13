import { z } from "zod";

export const emailSchema = z.string().min(1);

export const normalizedEmailSchema = z
  .string()
  .min(1)
  .transform((value) => value.toLowerCase().trim().replace(/\s+/g, ""));
