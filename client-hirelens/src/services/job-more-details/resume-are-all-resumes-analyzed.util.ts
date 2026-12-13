import type { UploadCvResponses } from "@/types/job";

export function areAllResumesAnalyzed(
  uploadedResumes: File[],
  uploadCvResponses: UploadCvResponses
): boolean {
  if (uploadedResumes.length === 0) {
    return false;
  }
  return uploadedResumes.every(
    (file) =>
      uploadCvResponses[file.name] && uploadCvResponses[file.name].success
  );
}
