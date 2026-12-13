import { z } from "zod";

const emptyToUndefined = z.preprocess((value) => {
  if (typeof value !== "string") {
    return value;
  }
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}, z.string().min(1).optional());

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .refine(
    (v) => {
      if (v === undefined || v === "") {
        return true;
      }
      new URL(v);
      return true;
    },
    { message: "must be a valid URL when set" }
  );

const emptyStringToUndefined = (value: unknown) => {
  if (typeof value !== "string") {
    return value;
  }
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
};

const optionalNonEmptyString = z.preprocess(
  emptyStringToUndefined,
  z.string().min(1).optional()
);

const optionalFlag = z.preprocess((value: unknown) => {
  if (typeof value !== "string") {
    return value;
  }
  const trimmed = value.trim();
  if (trimmed === "") {
    return undefined;
  }
  return trimmed;
}, z.enum(["0", "1", "true", "false"]).optional());

const optionalLowerEnum = <T extends readonly [string, ...string[]]>(
  values: T
) =>
  z.preprocess((value: unknown) => {
    if (typeof value !== "string") {
      return value;
    }
    const trimmed = value.trim().toLowerCase();
    if (trimmed === "") {
      return undefined;
    }
    return trimmed;
  }, z.enum(values).optional());

const optionalEmailList = z
  .string()
  .trim()
  .optional()
  .refine(
    (v) => {
      if (v === undefined || v === "" || v === "*") {
        return true;
      }

      return v.split(",").every((part) => part.trim().length > 0);
    },
    { message: "must be a comma-separated origin list or *" }
  );

const appEnvSchema = z.preprocess(
  (value) => {
    if (typeof value !== "string") {
      return value;
    }
    return value.trim().toLowerCase() || undefined;
  },
  z.enum(["local", "uat", "prod"]).optional().default("local")
);

const REQUIRED_IN_DEPLOYED = [
  "MONGODB_URI",
  "ACCESS_TOKEN_SECRET",
  "REFRESH_TOKEN_SECRET",
  "SYSTEM_ADMIN_ACCESS_TOKEN_SECRET",
  "BREVO_API_KEY",
] as const;

const envSchema = z
  .object({
    APP_ENV: appEnvSchema,
    PORT: z.preprocess(
      emptyStringToUndefined,
      z.coerce.number().int().min(1).max(65_535).optional().default(8000)
    ),
    MONGODB_URI: optionalNonEmptyString,
    DOCUMENTDB_SSL: optionalLowerEnum(["true", "false"]),
    SESSION_SWITCH_OTP_ENABLED: optionalLowerEnum(["true", "false"]),
    DOCUMENTDB_SSL_CA_PATH: z.string().trim().optional(),
    CORS_ORIGIN: optionalEmailList,
    ACCESS_TOKEN_SECRET: emptyToUndefined,
    REFRESH_TOKEN_SECRET: emptyToUndefined,
    ACCESS_TOKEN_EXPIRY: optionalNonEmptyString,
    REFRESH_TOKEN_EXPIRY: optionalNonEmptyString,
    SYSTEM_ADMIN_ACCESS_TOKEN_SECRET: emptyToUndefined,
    REDIS_URL: optionalNonEmptyString,
    BULLMQ_PREFIX: optionalNonEmptyString,
    BREVO_API_KEY: emptyToUndefined,
    GOOGLE_CLIENT_ID: optionalNonEmptyString,
    TRUST_PROXY_HOPS: optionalNonEmptyString,
    BREVO_SENDER_EMAIL: optionalNonEmptyString,
    BREVO_SENDER_NAME: optionalNonEmptyString,
    ALLOW_REAL_EMAIL_IN_LOCAL: optionalFlag,
    OPENAI_API_KEY: emptyToUndefined,
    PEARCH_API_KEY: emptyToUndefined,
    WHITETABLE_API_TOKEN: emptyToUndefined,
    WHITETABLE_DISABLED: optionalFlag,
    ALLOW_PRIVATE_FETCH_IN_LOCAL: optionalFlag,
    TOUGH_TONGUE_API_KEY: emptyToUndefined,
    TOUGH_TONGUE_GIVEN_API_KEY: emptyToUndefined,
    TOUGH_TONGUE_MODEL_PROVIDER: optionalNonEmptyString,
    TOUGH_TONGUE_MODEL: optionalNonEmptyString,
    SOFFICE_PATH: z.string().trim().optional(),
    AWS_ACCESS_KEY_ID: emptyToUndefined,
    AWS_SECRET_ACCESS_KEY: emptyToUndefined,
    AWS_CLOUD_ACCESS_KEY_ID: emptyToUndefined,
    AWS_CLOUD_SECRET_ACCESS_KEY: emptyToUndefined,
    AWS_REGION: optionalNonEmptyString,
    S3_BUCKET_NAME: emptyToUndefined,
    S3_LEGACY_BUCKETS: emptyToUndefined,
    POSTHOG_API_KEY: emptyToUndefined,
    POSTHOG_HOST: optionalUrl,
    BACKEND_URL: optionalUrl,
    ZOHO_CLIENT_ID: emptyToUndefined,
    ZOHO_CLIENT_SECRET: emptyToUndefined,
    ZOHO_ACCOUNTS_TOKEN_URL: optionalUrl,
    LOG_LEVEL: z.preprocess(
      emptyStringToUndefined,
      z
        .string()
        .trim()
        .toLowerCase()
        .pipe(z.enum(["debug", "info", "warn", "error"]))
        .optional()
        .default("info")
    ),
  })
  .passthrough()
  .superRefine((val, ctx) => {
    if (val.APP_ENV === "local") {
      return;
    }
    for (const key of REQUIRED_IN_DEPLOYED) {
      if (typeof val[key] !== "string" || val[key].length === 0) {
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: `Missing required env for APP_ENV=${val.APP_ENV}: ${key}`,
        });
      }
    }
  });

export type EnvConfig = z.infer<typeof envSchema>;

export function parseEnvOrThrow(
  source: Record<string, string | undefined> = process.env
): EnvConfig {
  return envSchema.parse(source);
}
