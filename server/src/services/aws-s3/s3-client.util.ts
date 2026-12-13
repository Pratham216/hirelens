import type { S3Client } from "@aws-sdk/client-s3";
import { s3Service } from "../external/adapters/s3-external.adapter";

export function getS3Region(): string {
  return s3Service.getRegion();
}

export function getS3Client(): S3Client {
  return s3Service.getClient();
}

export function getS3ClientForBucket(bucket: string): S3Client {
  return s3Service.getClientForBucket(bucket);
}
