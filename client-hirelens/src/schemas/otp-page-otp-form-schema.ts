import { z } from "zod";

export const OTP_LENGTH = 4;

export const otpFormSchema = z.object({
  otp: z
    .string()
    .min(OTP_LENGTH, `OTP must be ${OTP_LENGTH} digits`)
    .max(OTP_LENGTH, `OTP must be ${OTP_LENGTH} digits`)
    .regex(/^\d+$/, "OTP must contain only digits"),
});

export type OtpFormData = z.infer<typeof otpFormSchema>;
