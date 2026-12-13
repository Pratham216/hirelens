import type { AppEnvName } from "./app-env";
import { APP_ENV } from "./app-env";
import { parseEnvOrThrow } from "./env.schema";
import { getEnv } from "./runtime-config.util";

const REQUIRED_DEPLOYED_ENV_KEYS = [
  "MONGODB_URI",
  "ACCESS_TOKEN_SECRET",
  "REFRESH_TOKEN_SECRET",
  "SYSTEM_ADMIN_ACCESS_TOKEN_SECRET",
  "BREVO_API_KEY",
] as const;

export function validateDeployedEnv(_appEnv: AppEnvName = APP_ENV): void {
  if (_appEnv !== "local") {
    const missing = REQUIRED_DEPLOYED_ENV_KEYS.filter((key) => !getEnv(key));
    if (missing.length > 0) {
      parseEnvOrThrow(process.env);
      return;
    }
  }
  parseEnvOrThrow(process.env);
}
