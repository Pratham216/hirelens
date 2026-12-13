import { isCompanyEmail } from "company-email-validator";
import { z } from "zod";
import { passwordSchema } from "@/schemas/password.schema";

const PHONE_FORMAT_REGEX = /[\s\-()+]/g;
const DIGITS_ONLY_REGEX = /^\d+$/;

export const signUpFormSchema = z
  .object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    organizationName: z.string().min(1, "Company name is required"),
    email: z
      .string()
      .min(1, "Email is required")
      .email("Please enter a valid email address")
      .refine(
        (value) => isCompanyEmail(value),
        "Please use your work email to sign up."
      ),
    companyLinkedIn: z.string().refine((value) => {
      if (!value || value.trim() === "") {
        return true;
      }
      return value.toLowerCase().includes("linkedin");
    }, "Please enter a valid LinkedIn URL"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
    phoneNumber: z.string().refine((value) => {
      if (!value || value.trim() === "") {
        return true;
      }
      const digitsOnly = value.replace(PHONE_FORMAT_REGEX, "");
      return DIGITS_ONLY_REGEX.test(digitsOnly) && digitsOnly.length >= 10;
    }, "Please enter a valid phone number (at least 10 digits)"),
    isTermsAccepted: z.boolean().refine((value) => value === true, {
      message: "Please accept the terms and conditions.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignUpFormData = z.infer<typeof signUpFormSchema>;
