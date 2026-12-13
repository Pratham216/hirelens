import { gradingCriteria } from "../../constants/grading-criteria";
import type {
  GradingCriteriaType,
  GradingItem,
} from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";

interface RatingLike {
  priority: string;
  criteria: string;
}
type MarksTable = Record<string, Record<string, number | undefined>>;

const sumRatings = (allRatings: RatingLike[], table: MarksTable): number => {
  let totalRating = 0;
  for (const item of allRatings) {
    totalRating += table[item.priority]?.[item.criteria] || 0;
  }
  return totalRating;
};

const toCappedPercentage = (
  totalRating: number,
  totalMarks: number
): number => {
  const percentage = Math.ceil((totalRating / totalMarks) * 100);
  return percentage > 100 ? 100 : percentage;
};

export const calculateScreeningScore = (
  allRatings: GradingItem[],
  totalJobMarks: number
): number => {
  if (!totalJobMarks || totalJobMarks <= 0) {
    return 0;
  }
  const typedGradingCriteria = gradingCriteria as GradingCriteriaType;
  const finalPercentage = toCappedPercentage(
    sumRatings(allRatings, typedGradingCriteria as MarksTable),
    totalJobMarks
  );
  return Number.isNaN(finalPercentage) || !Number.isFinite(finalPercentage)
    ? 0
    : finalPercentage;
};
