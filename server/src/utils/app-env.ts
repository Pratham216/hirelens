import { existsSync } from "node:fs";
import { join } from "node:path";
import dotenv from "dotenv";

for (const candidate of [
  join(process.cwd(), ".env"),
  join(process.cwd(), "..", ".env"),
  join(process.cwd(), "..", "..", ".env"),
]) {
  if (existsSync(candidate)) {
    dotenv.config({ path: candidate });
    break;
  }
}
dotenv.config();

export type AppEnvName = "local" | "uat" | "prod";

function parseAppEnv(): AppEnvName {
  const raw = (process.env.APP_ENV ?? "local").trim().toLowerCase();
  if (raw === "uat" || raw === "prod") {
    return raw;
  }
  return "local";
}

export const APP_ENV: AppEnvName = parseAppEnv();

export const isLocalEnv = APP_ENV === "local";
export const isProdEnv = APP_ENV === "prod";

export const isDeployedEnv = !isLocalEnv;
