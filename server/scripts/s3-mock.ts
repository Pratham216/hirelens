import dotenv from "dotenv";
import os from "node:os";
import path from "node:path";
import S3rver from "s3rver";

dotenv.config();

const DEFAULT_PORT = 9000;
const DEFAULT_BUCKET = "hirelens-local";

function resolvePort(): number {
  const endpoint = process.env.S3_ENDPOINT_URL;
  if (endpoint) {
    try {
      return Number.parseInt(new URL(endpoint).port || String(DEFAULT_PORT), 10);
    } catch {
      return DEFAULT_PORT;
    }
  }
  return DEFAULT_PORT;
}

function resolveBucket(): string {
  return process.env.S3_BUCKET_NAME || DEFAULT_BUCKET;
}

const DEV_CORS_XML = `<?xml version="1.0" encoding="UTF-8"?>
<CORSConfiguration>
  <CORSRule>
    <AllowedOrigin>http://localhost:5173</AllowedOrigin>
    <AllowedOrigin>http://localhost:5174</AllowedOrigin>
    <AllowedOrigin>http://localhost:5175</AllowedOrigin>
    <AllowedOrigin>http://127.0.0.1:5173</AllowedOrigin>
    <AllowedOrigin>http://127.0.0.1:5174</AllowedOrigin>
    <AllowedOrigin>http://127.0.0.1:5175</AllowedOrigin>
    <AllowedMethod>GET</AllowedMethod>
    <AllowedMethod>PUT</AllowedMethod>
    <AllowedMethod>POST</AllowedMethod>
    <AllowedMethod>DELETE</AllowedMethod>
    <AllowedMethod>HEAD</AllowedMethod>
    <MaxAgeSeconds>3000</MaxAgeSeconds>
    <AllowedHeader>*</AllowedHeader>
  </CORSRule>
</CORSConfiguration>`;

async function main(): Promise<void> {
  const port = resolvePort();
  const bucket = resolveBucket();
  const directory =
    process.env.S3_MOCK_DIR || path.join(os.homedir(), ".hirelens", "s3mock");
  const instance = new S3rver({
    port,
    address: "127.0.0.1",
    directory,
    configureBuckets: [{ name: bucket, configs: [DEV_CORS_XML] }],
  });
  await instance.run();
  process.stdout.write(
    `s3 mock listening on http://127.0.0.1:${port} bucket=${bucket} dir=${directory}\n`
  );
  let stopping = false;
  const stop = (signal: string) => {
    if (stopping) {
      return;
    }
    stopping = true;
    process.stdout.write(`s3 mock received ${signal}, closing\n`);
    instance.close().then(
      () => {
        process.exit(0);
      },
      (error: unknown) => {
        const message = error instanceof Error ? error.message : String(error);
        process.stderr.write(`s3 mock close failed: ${message}\n`);
        process.exit(1);
      }
    );
  };
  process.on("SIGTERM", () => stop("SIGTERM"));
  process.on("SIGINT", () => stop("SIGINT"));
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`s3 mock failed to start: ${message}\n`);
  process.exit(1);
});
