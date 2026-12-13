import { z } from "zod";
import { emailSchema } from "./email.schema.js";

export const systemAdminLoginBodySchema = z
  .object({
    email: emailSchema,
    password: z.string().min(1),
  })
  .passthrough();

