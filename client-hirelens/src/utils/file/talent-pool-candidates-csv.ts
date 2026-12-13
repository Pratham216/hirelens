import type { TalentPoolCandidateItem } from "@/types/talent-pool/talent-pool-search.types";
import { downloadBlob } from "@/utils/file/download";

const CSV_HEADERS = [
  "Name",
  "Email",
  "Phone",
  "Experience",
  "Education",
  "Top Skills",
] as const;

const CSV_SPECIAL_CHARS = /[",\n\r]/;

function escapeCsvValue(value: string): string {
  if (CSV_SPECIAL_CHARS.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatExperience(candidate: TalentPoolCandidateItem): string {
  const company = candidate.currentCompany.trim();
  const showCompany = company.length > 0 && company !== "Not mentioned";
  const role = candidate.currentRole.trim();
  const parts: string[] = [];
  if (role && showCompany) {
    parts.push(`${role} at ${company}`);
  } else if (role) {
    parts.push(role);
  }
  if (candidate.totalExperienceMonths) {
    const years = Math.floor(candidate.totalExperienceMonths / 12);
    const months = candidate.totalExperienceMonths % 12;
    parts.push(
      months > 0
        ? `${years} yrs ${months} mos total experience`
        : `${years} yrs total experience`
    );
  }
  return parts.join(" | ");
}

function formatEducation(candidate: TalentPoolCandidateItem): string {
  const institute = candidate.educationInstitute.trim();
  if (institute) {
    return `${candidate.educationDegree} • ${institute}`;
  }
  return candidate.educationDegree;
}

function buildRow(candidate: TalentPoolCandidateItem): string {
  const values = [
    candidate.name,
    candidate.email,
    candidate.phoneNumber ?? "",
    formatExperience(candidate),
    formatEducation(candidate),
    candidate.topSkills.join("; "),
  ];
  return values.map(escapeCsvValue).join(",");
}

export function downloadTalentPoolCandidatesCsv(
  candidates: TalentPoolCandidateItem[],
  fileName: string
): void {
  const lines = [
    CSV_HEADERS.join(","),
    ...candidates.map((candidate) => buildRow(candidate)),
  ];
  const blob = new Blob([`\ufeff${lines.join("\r\n")}\r\n`], {
    type: "text/csv; charset=utf-8",
  });
  downloadBlob(blob, fileName);
}
