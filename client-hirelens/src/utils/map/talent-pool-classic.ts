import type { TalentPoolCandidate } from "@hirelens/contracts/rest-dashboard";
import type { TalentPoolCandidateItem } from "@/types/talent-pool/talent-pool-search.types";

const EXPERIENCE_YEARS_REGEX = /(\d+(?:\.\d+)?)\s*y/i;
const EXPERIENCE_MONTHS_REGEX = /(\d+)\s*m/i;

function parseExperienceMonths(experience: string): number | undefined {
  const yearsMatch = experience.match(EXPERIENCE_YEARS_REGEX);
  const monthsMatch = experience.match(EXPERIENCE_MONTHS_REGEX);
  const years = yearsMatch ? Number.parseFloat(yearsMatch[1] ?? "") : 0;
  const months = monthsMatch ? Number.parseInt(monthsMatch[1] ?? "", 10) : 0;
  if (!(years || months)) {
    return undefined;
  }
  return Math.round(years * 12) + months;
}

export function classicToCandidateItem(
  candidate: TalentPoolCandidate
): TalentPoolCandidateItem {
  const firstJob = candidate.appliedJobs[0];
  const id =
    (typeof firstJob?.candidateId === "string" && firstJob.candidateId) ||
    candidate.email ||
    candidate.name;

  return {
    id,
    name: candidate.name,
    email: candidate.email,
    phoneNumber: candidate.phoneNumber || undefined,
    linkedin: candidate.linkedin || undefined,
    topSkills: (candidate.skills ?? []).slice(0, 8),
    currentRole: candidate.experience || "Not mentioned",
    currentCompany: "Not mentioned",
    educationDegree: candidate.education || "Not mentioned",
    educationInstitute: "",
    resumeUrl: candidate.resume || undefined,
    totalExperienceMonths: parseExperienceMonths(candidate.experience),
    gender: candidate.gender || undefined,
    appliedJobs: candidate.appliedJobs ?? [],
  };
}

