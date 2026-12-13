import { PREDEFINED_QUESTIONS } from "@/constants/candidate-filter-options.constants";
import type { Candidate } from "@/types/candidate";
import type { JobDetails } from "@/types/job";
import {
  DECIMAL_NUMBER_REGEX,
  INTEGER_NUMBER_REGEX,
  MONTH_MATCH_REGEX,
  YEAR_MATCH_REGEX,
} from "@/utils/map/experience-regex";
export function doesScreeningAskForExperience(
  candidate: Candidate,
  jobDetails: JobDetails | null
): boolean {
  const preDefined = jobDetails?.screeningQuestions?.preDefined || [];
  const experienceQuestions = [
    PREDEFINED_QUESTIONS.EXPERIENCE_YEARS,
    PREDEFINED_QUESTIONS.EXPERIENCE_YEARS_ALT,
    "Years of experience",
    "What is your experience in years?",
  ];

  const hasExperiencePreDefined = preDefined.some((q) =>
    experienceQuestions.some((eq) => q.toLowerCase().includes(eq.toLowerCase()))
  );

  const experienceQuestionPatterns = [
    PREDEFINED_QUESTIONS.EXPERIENCE_YEARS,
    PREDEFINED_QUESTIONS.EXPERIENCE_YEARS_ALT,
    "years of experience",
    "experience in years",
    "total years of experience",
    "work experience in years",
    "how many years of experience",
  ];

  const hasExperienceAnswer = candidate.screeningQuestions?.some((q) => {
    const questionLower = q.question?.toLowerCase() || "";
    return (
      experienceQuestionPatterns.some((pattern) =>
        questionLower.includes(pattern.toLowerCase())
      ) && q.answer != null
    );
  });

  return hasExperiencePreDefined || Boolean(hasExperienceAnswer);
}

export function extractMonthsFromAnswer(
  answerText: string,
  isMonthsQuestion: boolean
): number | null {
  const monthMatch = answerText.match(MONTH_MATCH_REGEX);
  if (monthMatch) {
    return Number.parseInt(monthMatch[1], 10);
  }
  if (isMonthsQuestion) {
    const plainMatch = answerText.match(INTEGER_NUMBER_REGEX);
    if (plainMatch) {
      return Number.parseInt(plainMatch[0], 10);
    }
  }
  return null;
}

export function extractYearsFromAnswer(answerText: string): number | null {
  const yearMatch = answerText.match(YEAR_MATCH_REGEX);
  if (yearMatch) {
    return Number.parseFloat(yearMatch[1]);
  }
  const plainMatch = answerText.match(DECIMAL_NUMBER_REGEX);
  if (plainMatch) {
    return Number.parseFloat(plainMatch[0]);
  }
  return null;
}

export function getExperienceFromResume(
  candidate: Candidate
): { years: number; months: number } | null {
  if (
    candidate.yearsOfExperience != null ||
    candidate.monthsOfExperience != null
  ) {
    return {
      years: candidate.yearsOfExperience ?? 0,
      months: candidate.monthsOfExperience ?? 0,
    };
  }

  const extendedCandidate = candidate as Candidate & {
    resumeParsedData?: {
      resume?: {
        About?: {
          TotalWorkExperience?: string | { years?: number; month?: number };
        };
      };
      About?: {
        TotalWorkExperience?: string | { years?: number; month?: number };
      };
    };
  };

  const resumeData = extendedCandidate.resumeParsedData;
  const totalExp =
    resumeData?.resume?.About?.TotalWorkExperience ||
    resumeData?.About?.TotalWorkExperience;

  if (
    typeof totalExp === "object" &&
    totalExp !== null &&
    !Array.isArray(totalExp)
  ) {
    return {
      years: (totalExp as { years?: number }).years ?? 0,
      months: (totalExp as { month?: number }).month ?? 0,
    };
  }

  return null;
}
