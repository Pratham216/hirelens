import { S3Client } from "@aws-sdk/client-s3";
import { logVendorCall } from "../../../utils/request-verbose.util";
import { getEnv } from "../../../utils/runtime-config.util";
import { S3_DEFAULT_REGION } from "../../../utils/s3-url.util";
import { BaseExternalService } from "../base-external-service.service";
import { registerExternalService } from "../external-service-registry.service";

function resolveStaticCredentials():
  | { accessKeyId: string; secretAccessKey: string }
  | undefined {
  const accessKeyId = getEnv("AWS_ACCESS_KEY_ID") ?? "";
  const secretAccessKey = getEnv("AWS_SECRET_ACCESS_KEY") ?? "";
  if (accessKeyId && secretAccessKey) {
    return { accessKeyId, secretAccessKey };
  }
  return;
}

function resolveCloudCredentials():
  | { accessKeyId: string; secretAccessKey: string }
  | undefined {
  const cloudAccessKeyId = getEnv("AWS_CLOUD_ACCESS_KEY_ID") ?? "";
  const cloudSecretAccessKey = getEnv("AWS_CLOUD_SECRET_ACCESS_KEY") ?? "";
  if (cloudAccessKeyId && cloudSecretAccessKey) {
    return {
      accessKeyId: cloudAccessKeyId,
      secretAccessKey: cloudSecretAccessKey,
    };
  }

  const accessKeyId = getEnv("AWS_ACCESS_KEY_ID") ?? "";
  const secretAccessKey = getEnv("AWS_SECRET_ACCESS_KEY") ?? "";
  if (accessKeyId && secretAccessKey && accessKeyId !== "S3RVER") {
    return { accessKeyId, secretAccessKey };
  }
  return;
}

class S3ExternalService extends BaseExternalService {
  private cachedClient: S3Client | null = null;
  private cachedCloudClient: S3Client | null = null;

  constructor() {
    super("s3", { timeoutMs: 0, maxAttempts: 1 });
  }

  isConfigured(): boolean {
    if (getEnv("AWS_ACCESS_KEY_ID") && getEnv("AWS_SECRET_ACCESS_KEY")) {
      return true;
    }
    if (
      getEnv("AWS_CLOUD_ACCESS_KEY_ID") &&
      getEnv("AWS_CLOUD_SECRET_ACCESS_KEY")
    ) {
      return true;
    }
    return getEnv("APP_ENV") !== "local";
  }

  getRegion(): string {
    return getEnv("AWS_REGION") || S3_DEFAULT_REGION;
  }

  getClient(): S3Client {
    if (!this.cachedClient) {
      const credentials = resolveStaticCredentials();
      const endpointUrl = getEnv("S3_ENDPOINT_URL");

      this.cachedClient = new S3Client({
        region: this.getRegion(),
        ...(credentials ? { credentials } : {}),
        ...(endpointUrl ? { endpoint: endpointUrl, forcePathStyle: true } : {}),
      });
    }
    logVendorCall({ vendor: "s3", operation: "get-client", status: "ok" });
    return this.cachedClient;
  }

  getCloudClient(): S3Client {
    if (!this.cachedCloudClient) {
      const credentials = resolveCloudCredentials();
      this.cachedCloudClient = new S3Client({
        region: this.getRegion(),
        ...(credentials ? { credentials } : {}),
      });
    }
    logVendorCall({
      vendor: "s3",
      operation: "get-cloud-client",
      status: "ok",
    });
    return this.cachedCloudClient;
  }

  getClientForBucket(bucket: string): S3Client {
    const configuredBucket = getEnv("S3_BUCKET_NAME") || "";
    const endpointUrl = getEnv("S3_ENDPOINT_URL");
    const useLocalMock =
      Boolean(endpointUrl) &&
      Boolean(configuredBucket) &&
      bucket === configuredBucket;
    return useLocalMock ? this.getClient() : this.getCloudClient();
  }
}

export const s3Service = new S3ExternalService();

registerExternalService(s3Service);
