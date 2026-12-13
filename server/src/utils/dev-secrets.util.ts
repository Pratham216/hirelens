import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { isDeployedEnv } from "./app-env";

const DEV_DEFAULTS: Record<string, string> = {
  ACCESS_TOKEN_SECRET: "dev-only-access-secret",
  REFRESH_TOKEN_SECRET: "dev-only-refresh-secret",
  AWS_ACCESS_KEY_ID: "S3RVER",
  AWS_SECRET_ACCESS_KEY: "S3RVER",
  AWS_REGION: "us-east-1",
  S3_BUCKET_NAME: "hirelens-local",
  S3_ENDPOINT_URL: "http://127.0.0.1:9000",
  ALLOW_PRIVATE_FETCH_IN_LOCAL: "1",
  TOUGH_TONGUE_MOCK: "true",
};

const ENV_LINE_SPLIT_REGEX = /\r?\n/;

function parseEnvFile(filePath: string): Record<string, string> {
  const values: Record<string, string> = {};
  for (const rawLine of readFileSync(filePath, "utf8").split(
    ENV_LINE_SPLIT_REGEX
  )) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }
    const eq = line.indexOf("=");
    if (eq < 1) {
      continue;
    }
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

function ensureCloudAwsCredentials(): void {
  if (
    process.env.AWS_CLOUD_ACCESS_KEY_ID &&
    process.env.AWS_CLOUD_SECRET_ACCESS_KEY
  ) {
    return;
  }

  const hasRealAws =
    Boolean(process.env.AWS_ACCESS_KEY_ID) &&
    process.env.AWS_ACCESS_KEY_ID !== "S3RVER";
  if (hasRealAws) {
    process.env.AWS_CLOUD_ACCESS_KEY_ID ??= process.env.AWS_ACCESS_KEY_ID;
    process.env.AWS_CLOUD_SECRET_ACCESS_KEY ??=
      process.env.AWS_SECRET_ACCESS_KEY;
    return;
  }

  const backupPath =
    process.env.HIRELENS_ENV_BACKUP ||
    join(homedir(), "hirelens-env-backup", "server", ".env");
  if (!existsSync(backupPath)) {
    return;
  }

  const backup = parseEnvFile(backupPath);
  const accessKeyId = backup.AWS_ACCESS_KEY_ID;
  const secretAccessKey = backup.AWS_SECRET_ACCESS_KEY;
  if (
    accessKeyId &&
    secretAccessKey &&
    accessKeyId !== "S3RVER" &&
    !process.env.AWS_CLOUD_ACCESS_KEY_ID
  ) {
    process.env.AWS_CLOUD_ACCESS_KEY_ID = accessKeyId;
    process.env.AWS_CLOUD_SECRET_ACCESS_KEY = secretAccessKey;
  }
  if (backup.AWS_REGION && !process.env.AWS_REGION) {
    process.env.AWS_REGION = backup.AWS_REGION;
  }
}

export function ensureDevSecrets(): void {
  if (isDeployedEnv) {
    return;
  }
  ensureCloudAwsCredentials();
  const hasRealAws =
    Boolean(process.env.AWS_ACCESS_KEY_ID) &&
    process.env.AWS_ACCESS_KEY_ID !== "S3RVER";
  for (const [key, devValue] of Object.entries(DEV_DEFAULTS)) {
    if (key === "S3_ENDPOINT_URL" && hasRealAws) {
      continue;
    }
    if (!process.env[key]) {
      process.env[key] = devValue;
    }
  }
  if (!process.env.S3_LEGACY_BUCKETS) {
    process.env.S3_LEGACY_BUCKETS = "anyassets";
  }
}
