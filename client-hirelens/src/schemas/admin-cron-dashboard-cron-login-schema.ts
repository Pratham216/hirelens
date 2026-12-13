import { z } from "zod";

export const cronLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type CronLoginFormData = z.infer<typeof cronLoginSchema>;

export const CRON_LOGIN_FORM_DEFAULTS: CronLoginFormData = {
  email: "",
  password: "",
};
