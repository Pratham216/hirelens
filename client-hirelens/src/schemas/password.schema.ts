import { z } from "zod";

export const passwordSchema = z
  .string()
  .min(1, "Password is required")
  .min(8, "Password must be at least 8 characters");

export const changePasswordFormSchema = z
  .object({
    oldPassword: z.string().min(1, "Old password is required"),
    password: passwordSchema,
    cPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.password === data.cPassword, {
    message: "Passwords do not match",
    path: ["cPassword"],
  });

export type ChangePasswordFormData = z.infer<typeof changePasswordFormSchema>;
