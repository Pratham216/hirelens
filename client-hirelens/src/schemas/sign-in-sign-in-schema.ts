import { z } from "zod";

export const signInFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z.string().trim().min(1, "Password is required"),
  rememberMe: z.boolean(),
});

export type SignInFormData = z.infer<typeof signInFormSchema>;

export const SIGN_IN_FORM_DEFAULTS: SignInFormData = {
  email: "",
  password: "",
  rememberMe: true,
};
