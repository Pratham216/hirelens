import { notifyActivityInBackground } from "../activity/notify-activity.util";
import {
  appendImportedApplicationsToJob,
  findExistingTargetImportEmails,
  findSourceCandidatesForImport,
  resolveBulkImportAuthorization,
  resolveImportSourceIds,
} from "@queries/job-application-import.queries";
import { findJobLeanById } from "@queries/job-description.queries";
import { StatusCodes } from "../../constants/status-codes";

import { emitBulkImportStageEvents } from "./import-emits.service";
import { insertImportApplicationsIgnoringDuplicates } from "./import-insert.service";
import {
  buildExistingEmailSet,
  buildImportPayload,
} from "./import-payload.service";
import {
  type BulkImportResponseCandidate,
  buildSkippedCandidateFromSource,
  formatBulkImportResponseCandidates,
  type SkippedImportCandidate,
} from "./import-response.service";

const IMPORT_LIMIT = 500;

export interface BulkImportFlowResult {
  message: string;
  count: number;
  skipped: number;
  candidates: BulkImportResponseCandidate[];
  skippedCandidates?: SkippedImportCandidate[];
  status: number;
}

export async function runBulkImportFlow(input: {
  targetJobId: string;
  sourceJobId?: string;
  sourceJobIds?: string[];
  userId: string;
  userEmail: string | undefined;
  actorUserId: string;
}): Promise<BulkImportFlowResult> {
  const {
    targetJobId,
    sourceJobId,
    sourceJobIds,
    userId,
    userEmail,
    actorUserId,
  } = input;

  const jobIdsToImport = resolveImportSourceIds(sourceJobId, sourceJobIds);

  const IMPOSSIBLE_JOB_ID = "000000000000000000000000";
  if (jobIdsToImport.includes(targetJobId)) {
    await findJobLeanById(IMPOSSIBLE_JOB_ID).orFail();
  }
  await findJobLeanById(targetJobId).orFail();

  const authorized = await resolveBulkImportAuthorization({
    userId,
    userEmail,
    targetJobId,
    sourceJobIds: jobIdsToImport,
  });
  if (!authorized) {
    await findJobLeanById(IMPOSSIBLE_JOB_ID).orFail();
  }
  const { targetJob } = authorized as NonNullable<typeof authorized>;

  const sourceCandidates = await findSourceCandidatesForImport(jobIdsToImport);

  if (sourceCandidates.length === 0) {
    return {
      message: "No candidates found in the source job.",
      count: 0,
      skipped: 0,
      candidates: [],
      status: StatusCodes.OK,
    };
  }

  if (sourceCandidates.length > IMPORT_LIMIT) {
    await findJobLeanById(IMPOSSIBLE_JOB_ID).orFail();
  }

  const existingEmails = await findExistingTargetImportEmails(targetJobId);
  const existingEmailSet = buildExistingEmailSet(existingEmails);

  const { newApplications, skipped, skippedCandidates } = buildImportPayload({
    existingEmailSet,
    sourceCandidates,
    targetJobId: targetJob._id,
    targetOrganisationId: targetJob.organisationId,
    screeningQuestionsConfig: targetJob.screeningQuestions || {},
  });

  if (newApplications.length === 0) {
    return {
      message:
        "All candidates from the source job already exist in the target job.",
      count: 0,
      skipped,
      candidates: [],
      skippedCandidates,
      status: StatusCodes.OK,
    };
  }

  const { saved: savedApplications, bouncedDocs } =
    await insertImportApplicationsIgnoringDuplicates(newApplications);
  for (const doc of bouncedDocs) {
    skippedCandidates.push(buildSkippedCandidateFromSource(doc));
  }
  const totalSkipped = skipped + bouncedDocs.length;

  await emitBulkImportStageEvents(
    savedApplications,
    String(targetJobId),
    actorUserId
  );

  if (savedApplications.length > 0) {
    const count = savedApplications.length;
    notifyActivityInBackground({
      actorUserId,
      jobId: String(targetJobId),
      type: "candidates_imported",
      title: count === 1 ? "Candidate imported" : "Candidates imported",
      body: (jobTitle) =>
        `${count} ${count === 1 ? "candidate" : "candidates"} imported into ${jobTitle}`,
    });
  }

  const savedIds = savedApplications.map((app) => app._id);

  await appendImportedApplicationsToJob(targetJobId, savedIds);

  const candidates = formatBulkImportResponseCandidates(savedApplications);

  return {
    message: `Successfully imported ${savedApplications.length} candidates. Ready for grading.`,
    count: savedApplications.length,
    skipped: totalSkipped,
    candidates,
    skippedCandidates,
    status: StatusCodes.CREATED,
  };
}
