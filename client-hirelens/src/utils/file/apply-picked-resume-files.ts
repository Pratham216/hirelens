import { MAX_RESUME_UPLOAD_LIMIT } from "@/constants/candidate-filter-options.constants";
import { notify } from "@/services/notify";
import { dedupeResumeFilesByName } from "@/utils/file/dedupe-resume-files";
import { filterAllowedFiles } from "@/utils/file/upload";

const SUPPORTED_RESUME_PATTERN = /\.(pdf|docx)$/i;

export function applyPickedResumeFilesForJobUpload(input: {
  event: Event;
  uploadedResumes: File[];
  onAccepted: (accepted: File[]) => void;
}): void {
  const files = (input.event.target as HTMLInputElement).files;
  if (!(files && files.length > 0)) {
    (input.event.target as HTMLInputElement).value = "";
    return;
  }

  const fileArray = Array.from(files);
  const unsupported = fileArray.filter(
    (file) => !SUPPORTED_RESUME_PATTERN.test(file.name)
  );
  if (unsupported.length > 0) {
    notify.dismiss();
    notify.error(
      `Unsupported file type: ${unsupported.map((f) => f.name).join(", ")}. Please upload PDF or DOCX only.`
    );
    (input.event.target as HTMLInputElement).value = "";
    return;
  }

  const { accepted, skippedNames } = dedupeResumeFilesByName(
    input.uploadedResumes,
    fileArray
  );
  if (skippedNames.length > 0) {
    notify.dismiss();
    notify.error(
      `Skipped duplicate file name${skippedNames.length === 1 ? "" : "s"}: ${skippedNames.join(", ")}`
    );
  }
  if (accepted.length === 0) {
    (input.event.target as HTMLInputElement).value = "";
    return;
  }

  const totalFilesAfterUpload = input.uploadedResumes.length + accepted.length;
  if (totalFilesAfterUpload > MAX_RESUME_UPLOAD_LIMIT) {
    notify.dismiss();
    notify.error(
      `Cannot upload ${accepted.length} more files. Maximum ${MAX_RESUME_UPLOAD_LIMIT} resumes allowed. You currently have ${input.uploadedResumes.length} resumes.`
    );
    return;
  }

  input.onAccepted(accepted);
  (input.event.target as HTMLInputElement).value = "";
}

export function applyPickedResumeFilesForDrawer(input: {
  event: Event;
  onOpenUploadDialog: (files?: File[]) => void;
}): void {
  const files = (input.event.target as HTMLInputElement).files;
  if (!(files && files.length > 0)) {
    return;
  }
  const validFiles = filterAllowedFiles(Array.from(files));
  if (validFiles.length === 0) {
    notify.error("Please upload PDF or DOCX only.");
    return;
  }
  const { accepted, skippedNames } = dedupeResumeFilesByName([], validFiles);
  if (skippedNames.length > 0) {
    notify.error(
      `Skipped duplicate file name${skippedNames.length === 1 ? "" : "s"}: ${skippedNames.join(", ")}`
    );
  }
  if (accepted.length === 0) {
    return;
  }
  if (accepted.length > MAX_RESUME_UPLOAD_LIMIT) {
    notify.error(
      `Cannot upload more than ${MAX_RESUME_UPLOAD_LIMIT} resumes at once.`
    );
    return;
  }
  input.onOpenUploadDialog(accepted);
}
