import type { UploadCvResponses } from "@/types/job";

export function getFailedResumes(
  uploadedResumes: File[],
  uploadCvResponses: UploadCvResponses
): File[] {
  if (uploadedResumes.length === 0) {
    return [];
  }
  return uploadedResumes.filter((file) => {
    const response = uploadCvResponses[file.name];
    return response && response.success === false && !response.isDuplicate;
  });
}
