import { buildJdGradingFromCriteriaStateHelper } from "@/services/job-posting-submission/convert-skill-items.util";
import {
  getUnknownArray,
  hasAnyNonEmptySkillCategory,
  isNonEmptyString,
  isRecord,
  jdGradingHasShortForm,
  validateAndFixSkillItems,
} from "@/services/job-posting-submission/job-posting-skill-guards.util";
import { mergeSingleCategory } from "./merge-short-forms.util";

const GRADING_CATEGORIES = [
  "experience",
  "technicalSkills",
  "education",
  "softSkills",
] as const;

const getPreservedIdealCandidateSummary = (
  jdGrading: Record<string, unknown> | undefined
): string | undefined => {
  if (
    isRecord(jdGrading) &&
    isNonEmptyString(jdGrading.idealCandidateSummary)
  ) {
    return jdGrading.idealCandidateSummary;
  }
  return undefined;
};

const resolveIdealCandidateSummary = (
  preserved: string | undefined,
  ...fallbacks: unknown[]
): string => {
  if (preserved) {
    return preserved;
  }
  for (const fallback of fallbacks) {
    if (isNonEmptyString(fallback)) {
      return fallback;
    }
  }
  return "";
};

const buildValidatedGradingFromExisting = (
  jdGrading: Record<string, unknown>,
  preservedIdealCandidateSummary: string | undefined,
  criteriaState: Record<string, unknown> | undefined
): Record<string, unknown> => ({
  ...jdGrading,
  experience: validateAndFixSkillItems(
    getUnknownArray(jdGrading, "experience")
  ),
  technicalSkills: validateAndFixSkillItems(
    getUnknownArray(jdGrading, "technicalSkills")
  ),
  education: validateAndFixSkillItems(getUnknownArray(jdGrading, "education")),
  softSkills: validateAndFixSkillItems(
    getUnknownArray(jdGrading, "softSkills")
  ),
  idealCandidateSummary: resolveIdealCandidateSummary(
    preservedIdealCandidateSummary,
    isRecord(criteriaState) ? criteriaState.idealCandidateSummary : undefined
  ),
});

const logMissingShortFormWarning = (
  _preservedIdealCandidateSummary: string | undefined
): void => undefined;

const mergeShortFormsIntoBuilt = (
  builtJdGrading: Record<string, unknown>,
  jdGrading: Record<string, unknown>,
  preservedIdealCandidateSummary: string | undefined
): Record<string, unknown> => {
  const mergedJdGrading = { ...builtJdGrading };
  for (const category of GRADING_CATEGORIES) {
    mergedJdGrading[category] = mergeSingleCategory(
      builtJdGrading,
      jdGrading,
      category
    );
  }
  mergedJdGrading.idealCandidateSummary = resolveIdealCandidateSummary(
    preservedIdealCandidateSummary,
    builtJdGrading.idealCandidateSummary
  );
  return mergedJdGrading;
};

const buildGradingFromCriteriaHelper = (
  criteriaState: Record<string, unknown>,
  jdGrading: Record<string, unknown> | undefined,
  preservedIdealCandidateSummary: string | undefined
): Record<string, unknown> => {
  const builtJdGrading = buildJdGradingFromCriteriaStateHelper(
    criteriaState,
    preservedIdealCandidateSummary
  );
  if (isRecord(jdGrading) && hasAnyNonEmptySkillCategory(jdGrading)) {
    return mergeShortFormsIntoBuilt(
      builtJdGrading,
      jdGrading,
      preservedIdealCandidateSummary
    );
  }
  builtJdGrading.idealCandidateSummary = resolveIdealCandidateSummary(
    preservedIdealCandidateSummary,
    builtJdGrading.idealCandidateSummary
  );
  return builtJdGrading;
};

const buildEmptyGrading = (
  preservedIdealCandidateSummary: string | undefined
): Record<string, unknown> => ({
  experience: [],
  technicalSkills: [],
  education: [],
  softSkills: [],
  idealCandidateSummary: preservedIdealCandidateSummary || "",
});

export function buildJdGradingFromCriteriaState(
  jdGrading: Record<string, unknown> | undefined,
  criteriaState: Record<string, unknown> | undefined
): Record<string, unknown> {
  const preservedIdealCandidateSummary =
    getPreservedIdealCandidateSummary(jdGrading);

  if (isRecord(jdGrading) && hasAnyNonEmptySkillCategory(jdGrading)) {
    if (jdGradingHasShortForm(jdGrading)) {
      return buildValidatedGradingFromExisting(
        jdGrading,
        preservedIdealCandidateSummary,
        criteriaState
      );
    }

    logMissingShortFormWarning(preservedIdealCandidateSummary);
  }

  if (isRecord(criteriaState)) {
    return buildGradingFromCriteriaHelper(
      criteriaState,
      jdGrading,
      preservedIdealCandidateSummary
    );
  }

  return buildEmptyGrading(preservedIdealCandidateSummary);
}
