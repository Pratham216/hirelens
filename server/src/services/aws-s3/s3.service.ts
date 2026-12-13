import { createReadStream } from "node:fs";
import path from "node:path";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import mime from "mime-types";
import { getEnv } from "../../utils/runtime-config.util";
import { getS3Client, getS3Region } from "./s3-client.util";

export async function uploadFileToS3(
  filePath: string,
  fileName?: string
): Promise<string> {
  const bucketName = getEnv("S3_BUCKET_NAME");
  const s3 = getS3Client();
  const fileNameToUse = fileName || path.basename(filePath);
  const contentType = mime.lookup(filePath) || "application/octet-stream";

  await s3.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: fileNameToUse,
      Body: createReadStream(filePath),
      ContentType: contentType,
    })
  );
  const location = `https://${bucketName}.s3.${getS3Region()}.amazonaws.com/${fileNameToUse}`;

  return location;
}

export async function uploadBufferToS3(
  key: string,
  body: Buffer,
  contentType: string
): Promise<string> {
  const bucketName = getEnv("S3_BUCKET_NAME");

  const s3 = getS3Client();
  await s3.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
  return `https://${bucketName}.s3.${getS3Region()}.amazonaws.com/${key}`;
}
