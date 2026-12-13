import type { JobPostingSubmissionData } from "@/types/job";

export function validateJobPostingData(
  data: JobPostingSubmissionData
): string | null {
  const jobTitle = data.jdState?.jobTitle;
  if (!jobTitle || (typeof jobTitle === "string" && jobTitle.trim() === "")) {
    return "Job title is missing. Please go back to the JD Upload page and ensure the job title is filled.";
  }
  return null;
}
