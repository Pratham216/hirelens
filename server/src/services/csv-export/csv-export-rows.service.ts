import { streamJobExportRows } from "@queries/job-application-job-details.queries";
import { joinRow } from "../../utils/csv-escape.util";
import type { CandidateLean } from "./csv-candidate-data";
import { buildCandidateRow } from "./csv-row-builder";

const CSV_CURSOR_BATCH_SIZE = 100;

export async function countExportRows(
  pipeline: Parameters<typeof streamJobExportRows>[0]
): Promise<number> {
  let count = 0;
  const cursor = streamJobExportRows(
    [...pipeline, { $project: { _id: 1 } }],
    CSV_CURSOR_BATCH_SIZE
  );
  for await (const _doc of cursor) {
    count += 1;
  }
  return count;
}

function buildRowExportPipeline(
  filteredPipeline: Parameters<typeof streamJobExportRows>[0]
): Parameters<typeof streamJobExportRows>[0] {
  return [
    ...filteredPipeline,
    {
      $project: {
        createdAt: 1,
        screeningScore: 1,
        stage: 1,
        resume: 1,
        comments: 1,
        isBulkUploadApplication: 1,
        firstName: 1,
        middleName: 1,
        lastName: 1,
        phoneNumber: 1,
        email: 1,
        linkedin: 1,
        yearsOfExperience: 1,
        monthsOfExperience: 1,
        experienceMonths: 1,
        educationalDetails: 1,
        currentDesignation: 1,
        currentEmployer: 1,
        "cvGrading.profile_details.college": 1,
        "cvGrading.profile_details.education_degree_and_field_name": 1,
        "cvGrading.profile_details.contact": 1,
        "cvGrading.profile_details.email": 1,
        "cvGrading.profile_details.current_designation": 1,
        "cvGrading.profile_details.current_employer": 1,
        "cvGrading.profile_details.linkedin_url": 1,
        "cvGrading.profile_details.linkedinUrl": 1,
        "cvGrading.profile_details.linkedin": 1,
        "cvGrading.profile_details.linkedIn": 1,
        "resumeParsedData.contact": 1,
        "resumeParsedData.email": 1,
        "resumeParsedData.linkedin_url": 1,
        "resumeParsedData.linkedinUrl": 1,
        "resumeParsedData.linkedin": 1,
        "resumeParsedData.linkedIn": 1,
        "resumeParsedData.resume.Weblinks.LinkedIn": 1,
        "resumeParsedData.resume.Weblinks.Linkedin": 1,
        "resumeParsedData.About.Linkedin": 1,
        "resumeParsedData.About.TotalWorkExperience.years": 1,
        "resumeParsedData.About.TotalWorkExperience.month": 1,
        "resumeParsedData.About.TotalInternshipExperience.years": 1,
        "resumeParsedData.About.TotalInternshipExperience.month": 1,
        "resumeParsedData.resume.About.Linkedin": 1,
        "resumeParsedData.resume.About.TotalWorkExperience.years": 1,
        "resumeParsedData.resume.About.TotalWorkExperience.month": 1,
        "resumeParsedData.resume.About.TotalInternshipExperience.years": 1,
        "resumeParsedData.resume.About.TotalInternshipExperience.month": 1,
      },
    },
  ];
}

export async function collectCandidateRowLines(
  filteredPipeline: Parameters<typeof streamJobExportRows>[0]
): Promise<string[]> {
  const rowCursor = streamJobExportRows(
    buildRowExportPipeline(filteredPipeline),
    CSV_CURSOR_BATCH_SIZE
  );
  const rowLines: string[] = [];
  for await (const doc of rowCursor) {
    const c = doc as CandidateLean;
    rowLines.push(
      `${joinRow(
        buildCandidateRow({
          c,
        })
      )}\r\n`
    );
  }
  return rowLines;
}
