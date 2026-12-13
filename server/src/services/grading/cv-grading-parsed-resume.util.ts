import { extractParserAboutName } from "../../utils/extract-parser-about-name.util";
import { normalizeEmailLower } from "../../utils/normalize-email-lower.util";
import { resolveApplicationCandidateName } from "../../utils/resolve-application-candidate-name.util";
import { resolveApplicationContact } from "../../utils/resolve-application-contact.util";
import {
  applyParsedExperienceMonthsField,
  applyParsedLinkedinField,
  type ParsedResumeApplicationLike,
} from "./cv-grading-parsed-resume-narrowing.util";

interface ParsedResumeAbout {
  Name?: string | null;
  Email?: unknown;
  TotalWorkExperience?: { years?: number; month?: number };
}

const readParsedResumeAbout = (
  parsedContent: Record<string, unknown>
): ParsedResumeAbout | undefined => {
  return (parsedContent?.resume as { About?: ParsedResumeAbout } | undefined)
    ?.About;
};

const syncFirstNameIntoParsedResume = (
  singleApplication: ParsedResumeApplicationLike,
  parsedContent: Record<string, unknown>
): void => {
  if (!singleApplication.firstName) {
    return;
  }
  const resumeForName = parsedContent.resume as
    | { About?: { Name?: string | null } }
    | undefined;
  if (resumeForName?.About) {
    resumeForName.About.Name = singleApplication.firstName;
  }
};

const applyParsedYearsMonths = (
  singleApplication: ParsedResumeApplicationLike,
  parsedContent: Record<string, unknown>
): void => {
  const resumeData = parsedContent?.resume as
    | { About?: { TotalWorkExperience?: { years?: number; month?: number } } }
    | undefined;
  if (!resumeData?.About?.TotalWorkExperience) {
    return;
  }
  const totalExp = resumeData.About.TotalWorkExperience;
  singleApplication.yearsOfExperience = totalExp.years;
  singleApplication.monthsOfExperience = totalExp.month;
};

const applyParsedNameField = (
  singleApplication: ParsedResumeApplicationLike,
  parsedContent: Record<string, unknown>
): void => {
  if (singleApplication.firstName) {
    return;
  }
  const resolvedName = resolveApplicationCandidateName(
    extractParserAboutName(parsedContent),
    null
  );
  if (resolvedName) {
    singleApplication.firstName = resolvedName;
  }
};

const applyParsedPhoneField = (
  singleApplication: ParsedResumeApplicationLike,
  parsedContent: Record<string, unknown>
): void => {
  if (singleApplication.phoneNumber) {
    return;
  }
  const resolvedContact = resolveApplicationContact(parsedContent, null);
  if (resolvedContact) {
    singleApplication.phoneNumber = resolvedContact;
  }
};

const applyParsedEmailField = (
  singleApplication: ParsedResumeApplicationLike,
  parsedContent: Record<string, unknown>
): void => {
  if (singleApplication.email) {
    return;
  }
  const parsedEmail = readParsedResumeAbout(parsedContent)?.Email;
  if (typeof parsedEmail !== "string" || !parsedEmail.trim()) {
    return;
  }
  singleApplication.email = parsedEmail.trim();

  singleApplication.emailLower = normalizeEmailLower(parsedEmail) || undefined;
};

export function applyParsedResumeToApplication(
  singleApplication: ParsedResumeApplicationLike,
  parsedContent: Record<string, unknown>
): void {
  syncFirstNameIntoParsedResume(singleApplication, parsedContent);

  singleApplication.resumeParsedData = parsedContent;

  applyParsedYearsMonths(singleApplication, parsedContent);
  applyParsedNameField(singleApplication, parsedContent);
  applyParsedPhoneField(singleApplication, parsedContent);
  applyParsedEmailField(singleApplication, parsedContent);
  applyParsedLinkedinField(singleApplication, parsedContent);
  applyParsedExperienceMonthsField(singleApplication, parsedContent);
}
