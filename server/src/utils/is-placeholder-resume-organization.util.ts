import type { FabricatedResumeParseLike } from "../types/fabricated-resume-parse.type";

const EXACT_PLACEHOLDER_COMPANIES = new Set([
  "tech solutions pvt ltd",
  "tech solutions",
  "abc corporation",
  "abc corp",
  "xyz company",
  "sample company",
]);

const EXACT_PLACEHOLDER_SCHOOLS = new Set([
  "xyz university",
  "abc university",
  "sample university",
  "example university",
]);

const WHITESPACE_REGEX = /\s+/g;
const MIN_RAW_TEXT_ORG_MATCH_LENGTH = 4;

function normalizeOrganizationName(name: string): string {
  return name.trim().toLowerCase().replace(WHITESPACE_REGEX, " ");
}

function normalizeRawTextForOrganizationMatch(rawText: string): string {
  return rawText.toLowerCase().replace(WHITESPACE_REGEX, " ");
}

function rawTextIncludesOrganization(
  organization: string | null | undefined,
  rawText: string | null | undefined
): boolean {
  if (!(organization?.trim() && rawText?.trim())) {
    return false;
  }

  const normalized = normalizeOrganizationName(organization);
  if (normalized.length < MIN_RAW_TEXT_ORG_MATCH_LENGTH) {
    return false;
  }

  return normalizeRawTextForOrganizationMatch(rawText).includes(normalized);
}

function isExactPlaceholderOrganization(
  organization: string,
  placeholders: Set<string>
): boolean {
  return placeholders.has(normalizeOrganizationName(organization));
}

export function isPlaceholderResumeCompany(
  company: string | null | undefined,
  rawText?: string | null
): boolean {
  if (!company?.trim()) {
    return false;
  }
  if (rawTextIncludesOrganization(company, rawText)) {
    return false;
  }
  return isExactPlaceholderOrganization(company, EXACT_PLACEHOLDER_COMPANIES);
}

export function isPlaceholderResumeSchool(
  college: string | null | undefined,
  rawText?: string | null
): boolean {
  if (!college?.trim()) {
    return false;
  }
  if (rawTextIncludesOrganization(college, rawText)) {
    return false;
  }
  return isExactPlaceholderOrganization(college, EXACT_PLACEHOLDER_SCHOOLS);
}

export function hasPlaceholderResumeCompanyOrSchool(
  result: FabricatedResumeParseLike,
  rawText?: string | null
): boolean {
  for (const job of result.resume?.WorkExperience ?? []) {
    if (isPlaceholderResumeCompany(job?.Company, rawText)) {
      return true;
    }
  }

  for (const school of result.resume?.Education ?? []) {
    if (isPlaceholderResumeSchool(school?.College, rawText)) {
      return true;
    }
  }

  return false;
}
