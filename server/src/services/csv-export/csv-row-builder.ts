import { formatDate } from "@hirelens/shared-utils/date-utils";
import { formatExperienceDuration as formatExperience } from "../../utils/format-experience-duration.util";
import {
  firstLinkedinUrl,
  linkedinFromParsedResume,
  linkedinFromProfileDetails,
} from "../../utils/resolve-root-linkedin.util";
import type { CandidateLean } from "./csv-candidate-data";
import {
  extractComments,
  extractEducation,
  extractFullTimeExperience,
} from "./csv-candidate-data";

export const buildCsvHeaders = (): { headers: string[] } => ({
  headers: [
    "Candidate Name",
    "Mobile Phone",
    "Email",
    "LinkedIn ID",
    "Resume URL",
    "Applied on",
    "Application Type",
    "Resume Score (100)",
    "Hiring Stage",
    "Comments",
    "Full time experience",
    "Internship experience",
    "Education",
    "Current Designation",
    "Current Company",
  ],
});

export interface BuildCandidateRowOptions {
  c: CandidateLean;
}

interface InternshipExperienceSource {
  years?: number;
  month?: number;
}

interface CandidateWithInternshipExperience {
  resumeParsedData?: {
    resume?: {
      About?: {
        TotalInternshipExperience?: InternshipExperienceSource;
      };
    };
    About?: {
      TotalInternshipExperience?: InternshipExperienceSource;
    };
  } | null;
}

function extractInternshipExperience(
  candidate: CandidateWithInternshipExperience | null | undefined
): string {
  const internship =
    candidate?.resumeParsedData?.resume?.About?.TotalInternshipExperience ||
    candidate?.resumeParsedData?.About?.TotalInternshipExperience;

  return formatExperience(internship?.years, internship?.month);
}

const getMobileNumber = (c: CandidateLean): string => {
  const contact =
    c.phoneNumber ||
    c.cvGrading?.profile_details?.contact ||
    c.resumeParsedData?.contact ||
    "N/A";

  if (contact === "N/A") {
    return "N/A";
  }

  if (contact.startsWith("=")) {
    return `'${contact.slice(1)}`;
  }

  return `'${contact}`;
};

export const buildCandidateRow = (
  options: BuildCandidateRowOptions
): (string | number)[] => {
  const { c } = options;

  const fullName =
    [c.firstName, c.middleName, c.lastName].filter(Boolean).join(" ") ||
    "Not Provided";
  const applicationType = c.isBulkUploadApplication ? "Upload" : "Incoming";
  const resumeScore = typeof c.screeningScore === "number" ? c.screeningScore : "N/A";

  const mobileNumber = getMobileNumber(c);

  const baseRowData: (string | number)[] = [
    fullName,
    mobileNumber,
    c.email ||
      c.cvGrading?.profile_details?.email ||
      c.resumeParsedData?.email ||
      "N/A",
    firstLinkedinUrl(
      c?.linkedin,
      linkedinFromProfileDetails(c.cvGrading?.profile_details),
      linkedinFromParsedResume(c.resumeParsedData)
    ) || "N/A",
    c.resume || "",
    formatDate(c.createdAt, "ordinal"),
    applicationType,
    resumeScore,
  ];

  return [
    ...baseRowData,
    c.stage || "Sourced",
    extractComments(c.comments ?? null) || "N/A",
    extractFullTimeExperience(c),
    extractInternshipExperience(c),
    extractEducation(c),
    c.currentDesignation ||
      c.cvGrading?.profile_details?.current_designation ||
      "N/A",
    c.currentEmployer ||
      c.cvGrading?.profile_details?.current_employer ||
      "N/A",
  ];
};
