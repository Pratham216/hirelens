import { buildJobExportMatchPipeline } from "@queries/job-application-job-details.queries";
import type { JobDetailsFilters } from "@queries/job-application-job-details-filters.queries";
import { findJobLeanById } from "@queries/job-description.queries";
import { canRecruiterReadJob } from "@queries/job-read-access.queries";
import { StatusCodes } from "../../constants/status-codes";
import { joinRow } from "../../utils/csv-escape.util";
import { normalizeStage, parseIdList } from "../../utils/csv-parsing.util";
import { httpError } from "../../utils/http-error.util";
import { buildJobCsvFilename } from "./csv-export-filename.service";
import {
  buildMetadataLines,
  type CsvExportLeanJob,
} from "./csv-export-headers.service";
import {
  collectCandidateRowLines,
  countExportRows,
} from "./csv-export-rows.service";
import { buildCsvHeaders } from "./csv-row-builder";

export interface CsvExportInput {
  jobId: string;
  userId: string;
  stage?: string;
  ids?: string[] | string;
  filters?: unknown;
}

export interface JobCsvExportPayload {
  filename: string;
  metadataLines: string[];
  headerLine: string;
  rowLines: string[];
}

export const buildJobCsvExportPayload = async (
  input: CsvExportInput
): Promise<JobCsvExportPayload | null> => {
  const { jobId, stage, ids, filters, userId } = input;

  const job = (await findJobLeanById(jobId)) as CsvExportLeanJob | null;
  if (!(job && (await canRecruiterReadJob(job, userId)))) {
    return null;
  }

  const stageFilter = normalizeStage(stage);
  const idList = parseIdList(ids);
  const filteredPipeline = buildJobExportMatchPipeline({
    jobId,
    filters: filters as JobDetailsFilters | undefined,
    stageFilter,
    idList,
  });

  const count = await countExportRows(filteredPipeline);

  if (count === 0) {
    return Promise.reject(
      httpError("No candidate to download", StatusCodes.BAD_REQUEST)
    );
  }

  const { headers } = buildCsvHeaders();
  const metadataLines = await buildMetadataLines(job, count, stageFilter);

  const filename = buildJobCsvFilename(job.job_title, stageFilter);

  return {
    filename,
    metadataLines: metadataLines.map((line) => `${line}\r\n`),
    headerLine: `${joinRow(headers)}\r\n`,
    rowLines: await collectCandidateRowLines(filteredPipeline),
  };
};
