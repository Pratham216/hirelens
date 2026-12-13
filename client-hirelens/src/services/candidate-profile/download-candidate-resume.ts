import { getResumePdfBlob } from "@/pdf/candidate-profile/resume-fetch.util";
import { captureError } from "@/services/analytics";
import type { CandidateData } from "@/types/candidate-profile";
import { downloadBlob } from "@/utils/file/download";

const FILENAME_SAFE_CHARS_REGEX = /[^a-zA-Z0-9]/g;

const ALLOWED_RESUME_HOST_REGEX = /(^|\.)s3([.-][a-z0-9-]+)?\.amazonaws\.com$/i;

const RESUME_URL_HOST_REGEX = /^https?:\/\/([^/?#]+)/i;

function isAllowedResumeUrl(rawUrl: string): boolean {
  const match = rawUrl.match(RESUME_URL_HOST_REGEX);
  if (!match?.[1]) {
    return false;
  }
  const host = match[1].split(":")[0]?.toLowerCase() ?? "";
  return ALLOWED_RESUME_HOST_REGEX.test(host);
}

export const downloadCandidateResume = async (
  candidateData: CandidateData
): Promise<void> => {
  if (!candidateData.resume) {
    captureError(new Error("No resume URL available"), {
      method: "downloadCandidateResume",
      candidateName: candidateData.name,
    });
    return;
  }

  if (!isAllowedResumeUrl(candidateData.resume)) {
    captureError(new Error("Resume URL is not allowed"), {
      method: "downloadCandidateResume",
      candidateName: candidateData.name,
    });
    return;
  }

  const blob = await getResumePdfBlob(candidateData.resume);
  const candidateName = candidateData.name || "Candidate";
  const sanitizedName = candidateName.replace(FILENAME_SAFE_CHARS_REGEX, "_");
  const filename = `${sanitizedName}_Resume.pdf`;
  downloadBlob(blob, filename);
};
