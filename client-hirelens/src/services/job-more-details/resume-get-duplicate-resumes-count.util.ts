import type { UploadCvResponses } from "@/types/job";

export function getDuplicateResumesCount(
  uploadedResumes: File[],
  uploadCvResponses: UploadCvResponses
): number {
  if (uploadedResumes.length === 0) {
    return 0;
  }
  return uploadedResumes.filter((file) => {
    const response = uploadCvResponses[file.name];
    return (
      response && response.success === false && response.isDuplicate === true
    );
  }).length;
}
