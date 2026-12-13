import { createS3UploadHandlers } from "@hirelens/api-client/create-s3-upload";
import { apiClient } from "@/api/client/api-client";
import { captureError } from "@/services/analytics";

const { uploadFileToS3 } = createS3UploadHandlers({
  apiClient,

  presignedUrlPath: "/onboarding/presigned-url",
  onError: captureError,
});

export { uploadFileToS3 };
