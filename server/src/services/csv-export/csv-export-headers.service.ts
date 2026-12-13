import { formatDate } from "@hirelens/shared-utils/date-utils";
import { findOrganisationLeanById } from "@queries/organisation.queries";
import { findUserHrLeanByUserId } from "@queries/user-hr.queries";
import type mongoose from "mongoose";
import { joinRow } from "../../utils/csv-escape.util";
import type { ScreeningConfig } from "../../utils/csv-screening-headers.util";

export interface CsvExportLeanJob {
  _id?: mongoose.Types.ObjectId;
  job_title?: string;
  job_code?: string;
  createdAt?: Date | string | null;
  added_by?: string;
  organisationId?: mongoose.Types.ObjectId | string;
  screeningQuestions?: ScreeningConfig | null;
}

export async function buildMetadataLines(
  job: CsvExportLeanJob,
  candidatesCount: number,
  stageFilter: string | undefined
): Promise<string[]> {
  const lines: string[] = [];
  lines.push(joinRow(["Job Title", job.job_title]));
  lines.push(joinRow(["Job ID", job.job_code || job._id?.toString()]));

  let postedBy = "N/A";
  const [hr, organisationFromJob] = await Promise.all([
    findUserHrLeanByUserId(job.added_by),
    job.organisationId
      ? findOrganisationLeanById(job.organisationId)
      : Promise.resolve(null),
  ]);

  if (hr) {
    const organisation =
      organisationFromJob ||
      (hr.organisationId
        ? await findOrganisationLeanById(hr.organisationId)
        : null);
    postedBy =
      [hr.firstName, hr.lastName].filter(Boolean).join(" ") ||
      organisation?.organization_name ||
      "N/A";
  }

  lines.push(joinRow(["Posted by", postedBy]));
  lines.push(joinRow(["Date posted", formatDate(job.createdAt, "ordinal")]));
  lines.push(joinRow(["Date exported", formatDate(new Date(), "ordinal")]));
  lines.push(joinRow(["Total Applicants", candidatesCount]));
  lines.push(joinRow(["Stage", stageFilter || "All candidates"]));
  lines.push("");

  return lines;
}
