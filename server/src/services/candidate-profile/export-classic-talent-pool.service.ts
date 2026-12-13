import type { TalentPoolQuery } from "@hirelens/contracts/rest-dashboard";
import { StatusCodes } from "../../constants/status-codes";
import type { TalentPoolClassicExportRow } from "../../queries/job-application-talent-pool.queries";
import { findTalentPoolCandidatesForClassicExport } from "../../queries/job-application-talent-pool-export.queries";
import { type CsvValue, joinRow } from "../../utils/csv-escape.util";
import { sanitizeHeaderFilename } from "../../utils/csv-filename.util";
import { httpError } from "../../utils/http-error.util";

const CSV_HEADERS = [
  "Name",
  "Email",
  "Phone",
  "Experience",
  "Education",
  "Top Skills",
];

function formatName(row: TalentPoolClassicExportRow): string {
  return `${row.firstName ?? ""} ${row.lastName ?? ""}`.trim() || "Unnamed";
}

function formatExperience(row: TalentPoolClassicExportRow): string | null {
  const designation = (row.currentDesignation || "").trim();
  const employer = (row.currentEmployer || "").trim();
  const details = (row.experienceDetails || "").trim();
  const parts: string[] = [];
  if (designation && employer) {
    parts.push(`${designation} at ${employer}`);
  } else if (designation || employer) {
    parts.push(designation || employer);
  }
  if (details) {
    parts.push(details);
  }
  return parts.length > 0 ? parts.join(" | ") : null;
}

function formatSkills(row: TalentPoolClassicExportRow): string | null {
  if (!Array.isArray(row.skills) || row.skills.length === 0) {
    return null;
  }
  const skills = row.skills
    .flatMap((skill) =>
      typeof skill === "string" ? skill.split(",").map((s) => s.trim()) : []
    )
    .filter(Boolean);
  return skills.length > 0 ? skills.join("; ") : null;
}

function buildRow(row: TalentPoolClassicExportRow): CsvValue[] {
  return [
    formatName(row),
    row.email || null,
    row.phoneNumber || null,
    formatExperience(row),
    row.educationalDetails || null,
    formatSkills(row),
  ];
}

export async function getClassicTalentPoolCsvPayload(
  query: TalentPoolQuery & { userId: string; userEmail?: string }
): Promise<{
  filename: string;
  headerLine: string;
  rowLines: string[];
}> {
  const rows = await findTalentPoolCandidatesForClassicExport(query);
  if (rows.length === 0) {
    return Promise.reject(
      httpError("No candidates available to download.", StatusCodes.BAD_REQUEST)
    );
  }

  return {
    filename: sanitizeHeaderFilename("talent_pool_candidates.csv"),
    headerLine: `${joinRow(CSV_HEADERS)}\r\n`,
    rowLines: rows.map((row) => `${joinRow(buildRow(row))}\r\n`),
  };
}
