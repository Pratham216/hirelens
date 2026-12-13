import type { CVGradingShape as CVGrading } from "@queries/cv-grading-bulk-import.queries";
import {
  asObject,
  buildImportResumeRawText,
  hasText,
  type ImportResumeProfileFields,
  resolveImportResumeProfileFields,
} from "./import-resume-fields.service";

interface ResumeLike {
  About?: { Name?: string | null } | null;
  WorkExperience?: Array<{ Company?: string | null; Title?: string | null }>;
  Internships?: Array<{ Company?: string | null; Title?: string | null }>;
  Education?: Array<{ College?: string | null; Degree?: string | null }>;
  rawText?: string | null;
}

const hasNamedRole = (
  entries: Array<{ Company?: string | null; Title?: string | null }> | undefined
): boolean => {
  if (!entries?.length) {
    return false;
  }
  return entries.some(
    (entry) => hasText(entry.Company) || hasText(entry.Title)
  );
};

const hasNamedEducation = (
  entries:
    | Array<{ College?: string | null; Degree?: string | null }>
    | undefined
): boolean => {
  if (!entries?.length) {
    return false;
  }
  return entries.some(
    (entry) => hasText(entry.College) || hasText(entry.Degree)
  );
};

function hasUsableResumeParsedData(value: unknown): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const root = value as ResumeLike & { resume?: ResumeLike };
  const resume = root.resume ?? root;

  if (hasText(resume.rawText)) {
    return true;
  }
  if (hasText(resume.About?.Name)) {
    return true;
  }
  if (hasNamedRole(resume.WorkExperience) || hasNamedRole(resume.Internships)) {
    return true;
  }
  if (hasNamedEducation(resume.Education)) {
    return true;
  }

  return false;
}

const buildAbout = (
  fields: ImportResumeProfileFields,
  src: Record<string, unknown>
): Record<string, unknown> => {
  const about: Record<string, unknown> = {};
  if (fields.name) {
    about.Name = fields.name;
  }
  if (fields.email) {
    about.Email = fields.email;
  }
  if (fields.contact) {
    about.Mobile = [fields.contact];
  }
  if (
    typeof src.yearsOfExperience === "number" ||
    typeof src.monthsOfExperience === "number"
  ) {
    about.TotalWorkExperience = {
      years:
        typeof src.yearsOfExperience === "number" ? src.yearsOfExperience : 0,
      month:
        typeof src.monthsOfExperience === "number" ? src.monthsOfExperience : 0,
    };
  }
  return about;
};

const buildFromSourceFields = (
  src: Record<string, unknown>
): Record<string, unknown> => {
  const cvGrading = asObject(src.cvGrading) as CVGrading | null;
  const profile = (asObject(cvGrading?.profile_details) ?? null) as
    | CVGrading["profile_details"]
    | null;
  const fields = resolveImportResumeProfileFields(src, profile, cvGrading);

  const resume: Record<string, unknown> = {};
  const about = buildAbout(fields, src);
  if (Object.keys(about).length > 0) {
    resume.About = about;
  }

  if (fields.employer || fields.designation || fields.skills.length > 0) {
    resume.WorkExperience = [
      {
        Company: fields.employer ?? null,
        Title: fields.designation ?? null,
        Skills: fields.skills,
      },
    ];
  }

  if (fields.college || fields.degree) {
    resume.Education = [
      {
        College: fields.college ?? null,
        Degree: fields.degree ?? null,
        Course: fields.degree ?? null,
        Skills: fields.skills,
      },
    ];
  }

  if (fields.skills.length > 0) {
    resume.CandidateOverall = { Skills: fields.skills };
  }

  const rawText = buildImportResumeRawText({ profile, cvGrading, src });
  if (rawText) {
    resume.rawText = rawText;
  }

  return Object.keys(resume).length > 0 ? { resume } : {};
};

export function buildImportResumeParsedData(
  src: Record<string, unknown>
): Record<string, unknown> {
  if (hasUsableResumeParsedData(src.resumeParsedData)) {
    return src.resumeParsedData as Record<string, unknown>;
  }

  return buildFromSourceFields(src);
}
