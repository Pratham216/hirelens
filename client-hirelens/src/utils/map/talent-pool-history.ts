import type { TalentPoolCandidate as ContractTalentPoolCandidate } from "@hirelens/contracts/rest-dashboard";
import type { TalentPoolCandidate } from "@/types/talent-pool/talent-pool-candidate.types";
import type { TalentPoolCandidateItem } from "@/types/talent-pool/talent-pool-search.types";

export function toHistoryModalCandidate(
  candidate: TalentPoolCandidateItem
): TalentPoolCandidate {
  return {
    name: candidate.name,
    email: candidate.email,
    gender: candidate.gender || "",
    experience: candidate.currentRole || "",
    education: candidate.educationDegree || "",
    phoneNumber: candidate.phoneNumber || "",
    linkedin: candidate.linkedin || "",
    resume: candidate.resumeUrl || "",
    appliedJobs: candidate.appliedJobs ?? [],
    favoritedByOtherRecruiters: false,
    skills: candidate.topSkills,
    skillsSource: "",
  };
}

export function contractCandidateToHistoryModal(
  candidate: ContractTalentPoolCandidate
): TalentPoolCandidate {
  return {
    name: candidate.name,
    email: candidate.email,
    gender: candidate.gender || "",
    experience: candidate.experience || "",
    education: candidate.education || "",
    phoneNumber: candidate.phoneNumber || "",
    linkedin: candidate.linkedin || "",
    resume: candidate.resume || "",
    appliedJobs: candidate.appliedJobs ?? [],
    favoritedByOtherRecruiters: candidate.favoritedByOtherRecruiters,
    skills: candidate.skills,
    skillsSource: candidate.skillsSource,
  };
}

export function pickClassicMatchByEmail(
  candidates: ContractTalentPoolCandidate[],
  email: string
): ContractTalentPoolCandidate | undefined {
  const normalized = email.trim().toLowerCase();
  if (!normalized) {
    return undefined;
  }
  return candidates.find(
    (candidate) => candidate.email.trim().toLowerCase() === normalized
  );
}
