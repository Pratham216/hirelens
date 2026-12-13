import { resolveExperienceMonths } from "../../utils/resolve-experience-months.util";
import {
  collectLinkedinCandidates,
  toExperienceResumeData,
} from "../../utils/resolve-parsed-resume-fields.util";
import { firstLinkedinUrl } from "../../utils/resolve-root-linkedin.util";

export interface ParsedResumeApplicationLike {
  _id: unknown;
  firstName?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  emailLower?: string | null;
  linkedin?: string | null;
  experienceMonths?: number | null;
  yearsOfExperience?: number;
  monthsOfExperience?: number;
  resumeParsedData?: Record<string, unknown>;
}

export const applyParsedLinkedinField = (
  singleApplication: ParsedResumeApplicationLike,
  parsedContent: Record<string, unknown>
): void => {
  if (singleApplication.linkedin) {
    return;
  }
  const linkedin = firstLinkedinUrl(
    ...collectLinkedinCandidates(parsedContent)
  );
  if (linkedin) {
    singleApplication.linkedin = linkedin;
  }
};

export const applyParsedExperienceMonthsField = (
  singleApplication: ParsedResumeApplicationLike,
  parsedContent: Record<string, unknown>
): void => {
  if (
    singleApplication.experienceMonths !== null &&
    singleApplication.experienceMonths !== undefined
  ) {
    return;
  }
  const months = resolveExperienceMonths({
    yearsOfExperience: singleApplication.yearsOfExperience,
    monthsOfExperience: singleApplication.monthsOfExperience,
    resumeParsedData: toExperienceResumeData(parsedContent),
  });
  if (months !== null) {
    singleApplication.experienceMonths = months;
  }
};
