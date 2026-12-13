import { resolveExperienceMonths } from "./resolve-experience-months.util";

interface SkillItem {
  priority?: string;
  criteria?: string;
  skill?: string;
}

interface CandidateSkillProfile {
  experience?: SkillItem[];
  education?: SkillItem[];
  technicalSkills?: SkillItem[];
  softSkills?: SkillItem[];
}

const sortSkills = (skills: SkillItem[]): SkillItem[] => {
  const priorityOrder: Record<string, number> = {
    "Very Important-Exceeds": 1,
    "Important-Exceeds": 2,
    "Good to Have-Exceeds": 3,
    "Very Important-Meets": 4,
    "Important-Meets": 5,
    "Good to Have-Meets": 6,
    "Very Important-Does Not Meet": 7,
    "Important-Does Not Meet": 8,
    "Good to Have-Does Not Meet": 9,
  };
  return skills.sort((a: SkillItem, b: SkillItem) => {
    const keyA = `${a.priority}-${a.criteria}`;
    const keyB = `${b.priority}-${b.criteria}`;
    return (priorityOrder[keyA] || 10) - (priorityOrder[keyB] || 10);
  });
};

const sortCandidateProfile = (
  profile: CandidateSkillProfile
): CandidateSkillProfile => ({
  experience: sortSkills(profile.experience || []),
  education: sortSkills(profile.education || []),
  technicalSkills: sortSkills(profile.technicalSkills || []),
  softSkills: sortSkills(profile.softSkills || []),
});

export const processCvGrading = (candidateProfile: {
  cvGrading?: unknown;
}): void => {
  if (candidateProfile.cvGrading) {
    const sortedProfile = sortCandidateProfile(
      candidateProfile.cvGrading as Parameters<typeof sortCandidateProfile>[0]
    );

    const cvGrading = candidateProfile.cvGrading as {
      experience?: unknown;
      education?: unknown;
      technicalSkills?: unknown;
      softSkills?: unknown;
    };
    cvGrading.experience = sortedProfile.experience;
    cvGrading.education = sortedProfile.education;
    cvGrading.technicalSkills = sortedProfile.technicalSkills;
    cvGrading.softSkills = sortedProfile.softSkills;
  }
};

const getResumeTotalExperience = (candidateProfile: {
  resumeParsedData?: {
    resume?: {
      About?: { TotalWorkExperience?: { years?: number; month?: number } };
    };
    About?: { TotalWorkExperience?: { years?: number; month?: number } };
  };
}): { years: number; months: number } | null => {
  const resumeData =
    candidateProfile.resumeParsedData?.resume ||
    candidateProfile.resumeParsedData;
  const totalExp = resumeData?.About?.TotalWorkExperience;

  if (totalExp && typeof totalExp === "object") {
    return {
      years: totalExp.years ?? 0,
      months: totalExp.month ?? 0,
    };
  }
  return null;
};

export interface ExperienceFallbackProfile {
  isBulkUploadApplication?: boolean;
  screeningQuestions?: Array<{ question?: string; answer?: string }>;
  experienceMonths?: number | null;
  yearsOfExperience?: number | null;
  monthsOfExperience?: number | null;
  resumeParsedData?: {
    resume?: {
      About?: { TotalWorkExperience?: { years?: number; month?: number } };
    };
    About?: { TotalWorkExperience?: { years?: number; month?: number } };
  };
}

export const handleExperienceFallback = (
  candidateProfile: ExperienceFallbackProfile
): void => {
  if (candidateProfile.isBulkUploadApplication) {
    const exp = getResumeTotalExperience(candidateProfile);
    if (exp) {
      (candidateProfile as Record<string, unknown>).yearsOfExperience =
        exp.years;
      (candidateProfile as Record<string, unknown>).monthsOfExperience =
        exp.months;
    }
    return;
  }

  const hasExperienceFromScreening = candidateProfile.screeningQuestions?.some(
    (q: { question?: string; answer?: string }) =>
      q.question &&
      (q.question.includes("Years of experience") ||
        q.question.includes("experience in years") ||
        q.question.includes("Months of experience") ||
        q.question.includes("experience in months")) &&
      q.answer &&
      q.answer !== "N/A" &&
      q.answer.trim() !== ""
  );

  if (!hasExperienceFromScreening && candidateProfile.resumeParsedData) {
    const exp = getResumeTotalExperience(candidateProfile);
    if (exp) {
      (candidateProfile as Record<string, unknown>).yearsOfExperience =
        exp.years;
      (candidateProfile as Record<string, unknown>).monthsOfExperience =
        exp.months;
    }
  }

  if (
    candidateProfile.experienceMonths === null ||
    candidateProfile.experienceMonths === undefined
  ) {
    const months = resolveExperienceMonths({
      yearsOfExperience: candidateProfile.yearsOfExperience,
      monthsOfExperience: candidateProfile.monthsOfExperience,
      resumeParsedData: candidateProfile.resumeParsedData,
      screeningQuestions: candidateProfile.screeningQuestions,
    });
    if (months !== null) {
      (candidateProfile as Record<string, unknown>).experienceMonths = months;
    }
  }
};
