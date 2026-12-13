import type { CVGradingShape as CVGrading } from "@queries/cv-grading-bulk-import.queries";

interface CvGradingSkillEntry {
  skill?: string;
  description?: string;
  detailed_evidence?: string;
  task_action_result?: string[];
}

export interface ImportResumeProfileFields {
  name?: string;
  email?: string;
  contact?: string;
  designation?: string;
  employer?: string;
  college?: string;
  degree?: string;
  skills: string[];
}

export const hasText = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

export const asObject = (value: unknown): Record<string, unknown> | null => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
};

const asStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
};

const firstText = (...values: unknown[]): string | undefined => {
  for (const value of values) {
    if (hasText(value)) {
      return value.trim();
    }
  }
  return undefined;
};

const joinName = (src: Record<string, unknown>): string | undefined => {
  const parts = [src.firstName, src.middleName, src.lastName]
    .filter((part): part is string => hasText(part))
    .map((part) => part.trim());
  return parts.length > 0 ? parts.join(" ") : undefined;
};

const pushEvidenceLines = (entries: unknown, lines: string[]): void => {
  if (!Array.isArray(entries)) {
    return;
  }

  for (const entry of entries) {
    const row = asObject(entry) as CvGradingSkillEntry | null;
    if (!row) {
      continue;
    }

    const skillLabel = firstText(row.skill) ?? null;
    const evidenceParts = [
      firstText(row.detailed_evidence),
      firstText(row.description),
      ...asStringArray(row.task_action_result),
    ].filter((part): part is string => Boolean(part));

    if (skillLabel && evidenceParts.length > 0) {
      lines.push(`${skillLabel}: ${evidenceParts.join(" ")}`);
    } else if (skillLabel) {
      lines.push(skillLabel);
    } else if (evidenceParts.length > 0) {
      lines.push(evidenceParts.join(" "));
    }
  }
};

const collectSkillNames = (entries: unknown): string[] => {
  if (!Array.isArray(entries)) {
    return [];
  }
  const names: string[] = [];
  for (const entry of entries) {
    const row = asObject(entry);
    const skill = firstText(row?.skill);
    if (skill) {
      names.push(skill);
    }
  }
  return names;
};

const appendSection = (
  sections: string[],
  title: string,
  lines: string[]
): void => {
  if (lines.length > 0) {
    sections.push(`${title}:\n${lines.join("\n")}`);
  }
};

export const buildImportResumeRawText = (params: {
  profile: CVGrading["profile_details"] | null;
  cvGrading: CVGrading | null;
  src: Record<string, unknown>;
}): string => {
  const { profile, cvGrading, src } = params;
  const sections: string[] = [];

  appendSection(sections, "Summary", asStringArray(profile?.summary));

  if (cvGrading) {
    const experience: string[] = [];
    const technical: string[] = [];
    const education: string[] = [];
    const soft: string[] = [];
    pushEvidenceLines(cvGrading.experience, experience);
    pushEvidenceLines(cvGrading.technicalSkills, technical);
    pushEvidenceLines(cvGrading.education, education);
    pushEvidenceLines(cvGrading.softSkills, soft);
    appendSection(sections, "Experience evidence", experience);
    appendSection(sections, "Technical skills evidence", technical);
    appendSection(sections, "Education evidence", education);
    appendSection(sections, "Soft skills evidence", soft);
  }

  if (hasText(src.experienceDetails)) {
    sections.push(`Experience details:\n${src.experienceDetails.trim()}`);
  }
  if (hasText(src.educationalDetails)) {
    sections.push(`Education details:\n${src.educationalDetails.trim()}`);
  }

  return sections.join("\n\n").trim();
};

export const resolveImportResumeProfileFields = (
  src: Record<string, unknown>,
  profile: CVGrading["profile_details"] | null,
  cvGrading: CVGrading | null
): ImportResumeProfileFields => ({
  name: firstText(profile?.name) || joinName(src),
  email: firstText(profile?.email, src.email),
  contact: firstText(profile?.contact, src.phoneNumber),
  designation: firstText(profile?.current_designation, src.currentDesignation),
  employer: firstText(profile?.current_employer, src.currentEmployer),
  college: firstText(profile?.college),
  degree: firstText(profile?.education_degree_and_field_name),
  skills: Array.from(
    new Set([
      ...asStringArray(profile?.technical_skill),
      ...asStringArray(src.technicalSkill),
      ...asStringArray(src.skills),
      ...collectSkillNames(cvGrading?.technicalSkills),
      ...collectSkillNames(cvGrading?.experience),
      ...collectSkillNames(cvGrading?.education),
      ...collectSkillNames(cvGrading?.softSkills),
    ])
  ),
});
