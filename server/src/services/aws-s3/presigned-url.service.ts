import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { v4 as uuidv4 } from "uuid";
import type { PresignedUrlResponse } from "../../types/services-s3-presigned-url.types";
import { getEnv } from "../../utils/runtime-config.util";
import { getS3Client, getS3Region } from "./s3-client.util";

const TRAILING_SLASH_RE = /\/$/;

interface GeneratePresignedUrlOptions {
  fileName: string;
  contentType: string;
  expiresIn?: number;
}

export function buildS3ObjectUrl(fileKey: string): string {
  const bucketName = getEnv("S3_BUCKET_NAME");
  const endpoint = getEnv("S3_ENDPOINT_URL")?.replace(TRAILING_SLASH_RE, "");
  return endpoint
    ? `${endpoint}/${bucketName}/${fileKey}`
    : `https://${bucketName}.s3.${getS3Region()}.amazonaws.com/${fileKey}`;
}

export async function generatePresignedUrl(
  options: GeneratePresignedUrlOptions
): Promise<PresignedUrlResponse> {
  const bucketName = getEnv("S3_BUCKET_NAME");

  const { fileName, contentType, expiresIn = 3600 } = options;
  const s3 = getS3Client();

  const fileExtension = fileName.split(".").pop() || "pdf";
  const uniqueFileName = `hirelens-${uuidv4()}.${fileExtension}`;
  const fileKey = uniqueFileName;

  const uploadUrl = await getSignedUrl(
    s3,
    new PutObjectCommand({
      Bucket: bucketName,
      Key: fileKey,
      ContentType: contentType,
    }),
    { expiresIn }
  );

  const publicUrl = buildS3ObjectUrl(fileKey);

  return {
    uploadUrl,
    fileKey,
    publicUrl,
  };
}
