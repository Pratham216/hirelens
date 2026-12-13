import { PREDEFINED_QUESTIONS } from "@/constants/candidate-filter-options.constants";
import type { Candidate } from "@/types/candidate";
import {
  extractMonthsFromAnswer,
  extractYearsFromAnswer,
} from "@/utils/map/experience-screening";
export function getExperienceFromScreening(
  candidate: Candidate
): { years: number; months: number } | null {
  const yearsVal = getYearsFromScreening(candidate);
  const monthsVal = getMonthsFromScreening(candidate);

  if (yearsVal === null && monthsVal === null) {
    return null;
  }

  const totalMonthsFromYears = yearsVal == null ? 0 : Math.round(yearsVal * 12);
  const totalMonths = totalMonthsFromYears + (monthsVal ?? 0);

  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
  };
}

function getMonthsFromScreening(candidate: Candidate): number | null {
  const monthsQuestions = [
    PREDEFINED_QUESTIONS.EXPERIENCE_MONTHS,
    "Months of experience",
    "Experience in months",
    "months of experience",
    "What is your experience in months?",
  ];

  let totalMonths = 0;
  let found = false;

  for (const q of candidate.screeningQuestions || []) {
    const questionText = q.question?.toLowerCase() || "";
    const answerText = String(q.answer || "").toLowerCase();

    const isMonthsQuestion = monthsQuestions.some((mq) =>
      questionText.includes(mq.toLowerCase())
    );
    const isTotalExpQuestion =
      questionText.includes("total") && questionText.includes("experience");

    if (isMonthsQuestion || isTotalExpQuestion) {
      const months = extractMonthsFromAnswer(answerText, isMonthsQuestion);
      if (months !== null) {
        totalMonths += months;
        found = true;
      }
    }
  }

  return found ? totalMonths : null;
}

function getYearsFromScreening(candidate: Candidate): number | null {
  const yearsQuestions = [
    PREDEFINED_QUESTIONS.EXPERIENCE_YEARS,
    PREDEFINED_QUESTIONS.EXPERIENCE_YEARS_ALT,
    "How many years of experience do you have?",
    "Total years of experience",
    "Work experience in years",
    "Experience in years",
    "years of experience",
  ];

  let totalYears = 0;
  let found = false;

  for (const q of candidate.screeningQuestions || []) {
    const questionText = q.question?.toLowerCase() || "";
    const answerText = String(q.answer || "").toLowerCase();

    const isYearsQuestion = yearsQuestions.some((yq) =>
      questionText.includes(yq.toLowerCase())
    );
    const isTotalExpQuestion =
      questionText.includes("total") && questionText.includes("experience");

    if (isYearsQuestion || isTotalExpQuestion) {
      const years = extractYearsFromAnswer(answerText);
      if (years !== null) {
        totalYears += years;
        found = true;
      }
    }
  }

  return found ? totalYears : null;
}
