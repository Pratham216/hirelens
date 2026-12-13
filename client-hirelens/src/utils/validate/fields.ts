import type { FieldError, FieldErrors } from "react-hook-form";
import type { CriteriaFormData } from "@/schemas/screening-criteria-criteria-form-schema";
import type { JobDetailsJdGrading } from "@/types/jd";
import type { JobDetails } from "@/types/job";

export function getStringOrEmpty(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function getTrimmedStringOrZero(value: unknown, allowNumber: boolean): string {
  if (typeof value === "string" && value.trim() !== "") {
    return value;
  }
  if (allowNumber && typeof value === "number") {
    return String(value);
  }

  return "0";
}

export function getMinExperienceOrZero(value: unknown): string {
  return getTrimmedStringOrZero(value, true);
}

export function getMinSalaryOrZero(value: unknown): string {
  return getTrimmedStringOrZero(value, false);
}

export function getJobDescription(jobDetails: JobDetails): string {
  return (
    getStringOrEmpty(jobDetails.job_description) ||
    getStringOrEmpty(
      (jobDetails as { jobDescription?: string }).jobDescription
    ) ||
    ""
  );
}

export function getJobTitle(
  jobDetails:
    | {
        jobTitle?: string;
        job_title?: string;
        title?: string;
      }
    | null
    | undefined
): string {
  return (
    jobDetails?.jobTitle || jobDetails?.job_title || jobDetails?.title || ""
  );
}

export function extractJdGrading(jobDetails: JobDetails): JobDetailsJdGrading {
  return jobDetails.jdGrading as JobDetailsJdGrading;
}

export const getNestedFieldError = (
  fieldError: FieldErrors<CriteriaFormData>[keyof CriteriaFormData] | undefined,
  fieldName: string
): string | undefined => {
  if (!fieldError) {
    return;
  }

  if (typeof fieldError !== "object") {
    return;
  }

  if (
    "message" in fieldError &&
    typeof (fieldError as FieldError).message === "string"
  ) {
    return (fieldError as FieldError).message;
  }

  if (fieldName in fieldError) {
    const nestedError = (fieldError as Record<string, unknown>)[fieldName];
    if (
      nestedError &&
      typeof nestedError === "object" &&
      "message" in nestedError
    ) {
      return (nestedError as FieldError).message;
    }
  }

  return;
};

