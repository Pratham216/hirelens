import type { Candidate } from "@/types/candidate";
import type { JobDetails } from "@/types/job";
import {
  getCandidateExperience,
  normalizeCvGradingProfileDetails,
} from "@/utils/map/candidate-processing";
import {
  formatEducationLine,
  formatExperienceLine,
  formatFallbackEducation,
  formatFallbackExperience,
} from "@/utils/parse/resume";
import {
  getResumeRoot,
  pickMostRecent,
  type RecentExperienceEducationFallback,
  type ResumeParsedLike,
} from "@/utils/parse/resume-timeline";

export function getExperienceOrEmpty(value: unknown): string {
  if (typeof value === "string") {
    return value === "0" ? "" : value;
  }
  if (typeof value === "number") {
    return value === 0 ? "" : String(value);
  }
  return "";
}

export function formatExperienceSummaryForName(
  candidate: Candidate,
  jobDetails: JobDetails | null
): string {
  const { years, months } = getCandidateExperience(candidate, jobDetails);

  const yearsText = years === 1 ? "1 Year" : `${years} Years`;
  const monthsText = months === 1 ? "1 Month" : `${months} Months`;
  const experienceText = `${yearsText} ${monthsText} Exp`;

  if (!candidate.gender) {
    return experienceText;
  }

  return `${candidate.gender} | ${experienceText}`;
}

function formatEducationFromProfileDetails(candidate: Candidate): string {
  const profileDetails = normalizeCvGradingProfileDetails(candidate);
  const degree =
    (profileDetails.educationDegreeAndFieldName as string | undefined) ||
    (profileDetails.eduction_degree_and_field_name as string | undefined) ||
    (profileDetails.education_degree_and_field_name as string | undefined) ||
    "";
  const college =
    typeof profileDetails.college === "string" ? profileDetails.college : "";

  return (
    resolveRecentEducationDisplay(candidate.resumeParsedData, {
      degree,
      college,
    }) || ""
  );
}

export function getExperienceEducationSummary(candidate: Candidate): string {
  const experience =
    resolveRecentExperienceDisplay(candidate.resumeParsedData, {
      employer: candidate.currentEmployer,
      designation: candidate.currentDesignation,
      experienceDetails: candidate.experienceDetails,
    }) || "";
  const education = formatEducationFromProfileDetails(candidate);
  if (experience && education) {
    return ` ${experience}  , ${education}`;
  }
  if (experience) {
    return ` ${experience}`;
  }
  return education ? ` ${education}` : "";
}

export function getKanbanGenderExperienceLabel(
  candidate: Candidate,
  jobDetails: JobDetails | null
): string {
  const { years, months } = getCandidateExperience(candidate, jobDetails);
  const yearsText = years === 1 ? "1 Year" : `${years} Years`;
  const monthsText = months === 1 ? "1 Month" : `${months} Months`;
  const experienceText = `${yearsText} ${monthsText} Exp`;

  if (!candidate.gender) {
    return experienceText;
  }

  return `${candidate.gender} | ${experienceText}`;
}

export const resolveRecentExperienceDisplay = (
  parsed: ResumeParsedLike | null | undefined,
  fallback?: RecentExperienceEducationFallback
): string | undefined => {
  const root = getResumeRoot(parsed);
  const combined = [
    ...(root?.WorkExperience ?? []),
    ...(root?.Internships ?? []),
  ];
  const fromParsed = formatExperienceLine(pickMostRecent(combined));
  if (fromParsed) {
    return fromParsed;
  }
  return formatFallbackExperience(fallback);
};

export const resolveRecentEducationDisplay = (
  parsed: ResumeParsedLike | null | undefined,
  fallback?: RecentExperienceEducationFallback
): string | undefined => {
  const root = getResumeRoot(parsed);
  const fromParsed = formatEducationLine(pickMostRecent(root?.Education));
  if (fromParsed) {
    return fromParsed;
  }
  return formatFallbackEducation(fallback);
};
