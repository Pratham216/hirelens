import { z } from "zod";
import { emailSchema } from "./email.schema.js";

const nonEmptyString = z.string().min(1);

const otpSchema = z.union([nonEmptyString, z.number()]);

export const registerSchema = z
  .object({
    email: emailSchema,
    password: nonEmptyString,
    cpassword: nonEmptyString,
    firstName: nonEmptyString,
    lastName: nonEmptyString,
    companyLinkedIn: z.string().min(1).optional(),
    phoneNumber: z.string().min(1).optional(),
    moreDetails: z.unknown().optional(),
  })
  .passthrough();

export const loginSchema = z
  .object({
    email: emailSchema,
    password: nonEmptyString,
  })
  .passthrough();

/** Either a Google ID token (`credential`) or an OAuth access token. */
export const googleLoginSchema = z
  .object({
    credential: nonEmptyString.optional(),
    access_token: nonEmptyString.optional(),
  })
  .passthrough()
  .refine((body) => Boolean(body.credential || body.access_token), {
    message: "credential or access_token is required",
  });

export const emailBodySchema = z
  .object({
    email: emailSchema,
  })
  .passthrough();

export const confirmLoginSchema = z
  .object({
    pending_session_token: nonEmptyString,
    otp: otpSchema.optional(),
  })
  .passthrough();

export const sessionSwitchOtpSchema = z
  .object({
    pending_session_token: nonEmptyString,
  })
  .passthrough();

export const refreshSchema = z
  .object({
    refresh_token: z.string().min(1).optional(),
  })
  .passthrough();

export const otpVerificationSchema = z
  .object({
    email: emailSchema,
    otp: otpSchema,
  })
  .passthrough();

export const forgotPasswordQuerySchema = z
  .object({
    isForgotPassword: z.string().optional(),
  })
  .passthrough();

export const resetPasswordSchema = z
  .object({
    password: nonEmptyString,
    cpassword: nonEmptyString,
  })
  .passthrough();

export const resetPasswordQuerySchema = z
  .object({
    email: emailSchema,
  })
  .passthrough();

export const changePasswordSchema = z
  .object({
    oldPassword: nonEmptyString,
    password: nonEmptyString,
    cPassword: nonEmptyString,
  })
  .passthrough();

export const tokenPairSchema = z.object({
  access_token: nonEmptyString,
  refresh_token: nonEmptyString,
});

export const sanitizedAuthUserSchema = z
  .object({
    password: z.never().optional(),
    refresh_token: z.never().optional(),
  })
  .passthrough();

export const refreshResponseSchema = z.object({
  message: z.string(),
  statusCode: z.number(),
  data: tokenPairSchema,
});

export const otpVerificationResponseSchema = z.object({
  message: z.string(),
  statusCode: z.number(),
  data: z.object({
    user: sanitizedAuthUserSchema,
    access_token: nonEmptyString,
    refresh_token: nonEmptyString,
  }),
});

export const registerResponseSchema = z.object({
  message: z.string(),
  statusCode: z.number(),
  data: sanitizedAuthUserSchema,
});

export const authUserTokenPairSchema = z.object({
  user: sanitizedAuthUserSchema,
  access_token: nonEmptyString,
  refresh_token: nonEmptyString,
});

export const loginResponseSchema = z.object({
  message: z.string(),
  statusCode: z.number(),
  data: authUserTokenPairSchema,
});

export const activeSessionConflictSchema = z.object({
  code: z.literal("ACTIVE_SESSION_EXISTS"),
  message: z.string(),
  data: z.object({
    pending_session_token: nonEmptyString,
    otp_required: z.boolean().optional().default(false),
    reason: z
      .enum(["active_session", "new_device"])
      .optional()
      .default("active_session"),
  }),
});

export const userInformationHrResponseSchema = z.object({
  message: z.string(),
  statusCode: z.number(),
  data: z
    .object({
      username: z.string(),
      email: z.string(),
      org: z.string().nullable().optional(),
      userInitials: z.string(),
      id: z.unknown(),
      organization: z.string().nullable().optional(),
      clientProfileName: z.string().nullable(),
      clientCompanySlug: z.string().nullable().optional(),
      clientAgencySlug: z.string().nullable().optional(),
      name: z.string(),
      role: z.string(),
      isSubscribed: z.boolean(),
      jdsUploaded: z.number(),
    })
    .passthrough(),
});

export const userInformationGuestResponseSchema = z.object({
  message: z.string(),
  statusCode: z.number(),
  data: z.object({
    username: z.literal("Guest"),
    org: z.literal("Unknown"),
  }),
});

export type OtpVerificationResponse = z.infer<
  typeof otpVerificationResponseSchema
>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;

