import type {
  AggregateOptions,
  mongo,
  PipelineStage,
  QueryOptions,
  RootFilterQuery,
  UpdateQuery,
  UpdateWithAggregationPipeline,
} from "mongoose";
import { JobApplication } from "../model/job-application.model";

import { normalizeEmailLower } from "../utils/normalize-email-lower.util";

export type JobApplicationHydrated = InstanceType<typeof JobApplication>;

export function aggregateJobApplications<R = unknown>(
  pipeline?: PipelineStage[],
  options?: AggregateOptions
) {
  return JobApplication.aggregate<R>(pipeline, options);
}

export function countDocumentsJobApplications(
  filter: RootFilterQuery<JobApplicationHydrated> = {},
  options?: (mongo.CountOptions & QueryOptions) | null
) {
  return JobApplication.countDocuments(filter, options);
}

export function deleteManyJobApplications(
  filter: RootFilterQuery<JobApplicationHydrated> = {},
  options?: (mongo.DeleteOptions & QueryOptions) | null
) {
  return JobApplication.deleteMany(filter, options);
}

export function findJobApplicationDocById(id: unknown) {
  return JobApplication.findById(id);
}

export function findJobApplicationLeanById(id: unknown) {
  return JobApplication.findById(id).lean();
}

export function findJobApplicationByEmailLower(
  jobId: unknown,
  email: string,
  emailLower: string,
  excludeId?: unknown
) {
  return JobApplication.findOne({
    jobId,
    ...(excludeId === undefined ? {} : { _id: { $ne: excludeId } }),
    $or: [{ email }, { emailLower }],
  })
    .select("_id")
    .lean();
}
export function findApplicationJobRefById(id: unknown) {
  return JobApplication.findById(id, "jobId").lean();
}

function buildJobEmailMatch(jobId: string, email: string) {
  const normalized = normalizeEmailLower(email);
  return {
    jobId,
    $or: [{ emailLower: normalized }, { email: normalized }],
  };
}

export function findDuplicateApplicationRow(
  jobId: string,
  sanitizedEmail: string
) {
  return JobApplication.findOne(
    buildJobEmailMatch(jobId, sanitizedEmail),
    "_id createdAt isBulkUploadApplication candidateUserId",
    { lean: true }
  );
}
export function findStagedApplicationById(
  applicationId: unknown,
  jobId?: unknown
) {
  return JobApplication.findOne(
    { _id: applicationId, ...(jobId ? { jobId } : {}) },
    null,
    { lean: true }
  );
}

export function findJobApplicationsByIds(ids: unknown[]) {
  return JobApplication.find({ _id: { $in: ids } });
}

export async function findUngradedBulkApplicationIds(
  ids: string[]
): Promise<string[]> {
  const rows = await JobApplication.find(
    { _id: { $in: ids }, isBulkUploadApplication: true, cvGrading: null },
    "_id",
    { lean: true }
  );
  return rows.map((row) => String(row._id));
}

export function findApplicationIdsByJobId(jobId: unknown) {
  return JobApplication.find({ jobId }, "_id", { lean: true });
}

export function findTransferSourceRowsByJobId(jobId: unknown) {
  return JobApplication.find({ jobId }, null, {
    sort: { screeningScore: -1, createdAt: 1, _id: 1 },
    lean: true,
  });
}

export function findTransferDedupeRowsByJobId(jobId: unknown) {
  return JobApplication.find(
    { jobId },
    "email resume firstName lastName phoneNumber",
    { lean: true }
  );
}

export function findTransferFavoriteRowsByJobId(jobId: unknown) {
  return JobApplication.find({ jobId }, "_id email", { lean: true });
}

const SOURCE_CANDIDATE_PROJECTION =
  "jobId candidateUserId firstName middleName lastName email phoneNumber gender dateOfBirth " +
  "currentDesignation currentEmployer technicalSkill yearsOfExperience monthsOfExperience " +
  "currentLocation currentSalary expectedSalary currentSalaryNumeric expectedSalaryNumeric " +
  "skills experienceDetails educationalDetails resume resumeParsedData cvGrading " +
  "sourcedFrom isBulkUploadApplication screeningQuestions";

export function findSourceCandidatesByJobIds(jobIds: unknown[]) {
  return JobApplication.find(
    { jobId: { $in: jobIds } },
    SOURCE_CANDIDATE_PROJECTION,
    { lean: true }
  );
}

export function findTalentApplicationRowsByIds(ids: unknown[]) {
  return JobApplication.find(
    { _id: { $in: ids } },
    "email firstName lastName gender phoneNumber educationalDetails resume skills technicalSkill currentDesignation currentEmployer experienceDetails cvGrading.profile_details resumeParsedData.educationDetails resumeParsedData.resume.WorkExperience resumeParsedData.resume.Internships resumeParsedData.resume.Education resumeParsedData.resume.Skills",
    { lean: true }
  );
}

export async function findApplicationNumbersByJobId(
  jobId: unknown,
  applicationIds: string[]
): Promise<Map<string, string>> {
  const numbers = new Map<string, string>();
  if (applicationIds.length === 0) {
    return numbers;
  }
  const mine = await JobApplication.find(
    { _id: { $in: applicationIds } },
    "_id createdAt",
    { lean: true }
  );
  const dated = mine.filter(
    (row): row is typeof row & { createdAt: Date } =>
      row.createdAt instanceof Date
  );
  const times = [...new Set(dated.map((row) => row.createdAt.getTime()))];
  const [sameTimeRows, earlierCounts] = await Promise.all([
    JobApplication.find(
      { jobId, createdAt: { $in: times.map((time) => new Date(time)) } },
      "_id createdAt",
      { lean: true }
    ),
    Promise.all(
      times.map((time) =>
        JobApplication.countDocuments({
          jobId,
          createdAt: { $lt: new Date(time) },
        })
      )
    ),
  ]);
  for (const row of dated) {
    const time = row.createdAt.getTime();
    const sameTimeEarlier = sameTimeRows.filter(
      (other) =>
        other.createdAt instanceof Date &&
        other.createdAt.getTime() === time &&
        String(other._id) < String(row._id)
    ).length;
    const earlier = earlierCounts[times.indexOf(time)] ?? 0;
    numbers.set(String(row._id), String(earlier + sameTimeEarlier + 1));
  }
  return numbers;
}

export function findApplicationEmailById(id: unknown) {
  return JobApplication.findById(id, "email").lean();
}

export async function findApplicationNumberByJobId(
  jobId: unknown,
  applicationId: unknown
): Promise<string> {
  const mine = await JobApplication.findById(applicationId, "createdAt").lean<{
    createdAt?: Date;
  } | null>();
  if (!mine?.createdAt) {
    return "";
  }
  const earlier = await JobApplication.countDocuments({
    jobId,
    $or: [
      { createdAt: { $lt: mine.createdAt } },
      { createdAt: mine.createdAt, _id: { $lt: applicationId } },
    ],
  });
  return String(earlier + 1);
}

export function findApplicationIdByEmail(email: string) {
  const normalizedEmail = normalizeEmailLower(email);
  return JobApplication.findOne(
    { $or: [{ emailLower: normalizedEmail }, { email: normalizedEmail }] },
    "_id",
    { lean: true }
  );
}

export function findImportDeletableRowsByIds(ids: unknown[], jobId: unknown) {
  return JobApplication.find(
    { _id: { $in: ids }, jobId, isImported: true },
    "_id",
    { lean: true }
  );
}
export function findAppliedJobsWithJobForFetch(
  email: string | undefined,
  excludeApplicationId: unknown,
  jobIds: unknown[]
) {
  const normalized = normalizeEmailLower(email);
  return JobApplication.find(
    {
      $or: [{ emailLower: normalized }, { email: normalized || email }],
      _id: { $ne: excludeApplicationId },
      jobId: { $in: jobIds },
    },
    "jobId stage",
    { lean: true }
  ).populate({ path: "jobId", select: "job_title added_by" });
}

export function findOneAndUpdateJobApplication(
  filter: RootFilterQuery<JobApplicationHydrated>,
  update: UpdateQuery<JobApplicationHydrated> | UpdateWithAggregationPipeline,
  options?: QueryOptions | null
) {
  return JobApplication.findOneAndUpdate(filter, update, options);
}

export function insertManyJobApplications<DocContents>(
  docs: DocContents[],
  options?: mongo.BulkWriteOptions & QueryOptions & { lean?: boolean }
) {
  if (options == null) {
    return JobApplication.insertMany(docs);
  }
  return JobApplication.insertMany(docs, options);
}

export function updateManyJobApplications(
  filter: RootFilterQuery<JobApplicationHydrated>,
  update: UpdateQuery<JobApplicationHydrated> | UpdateWithAggregationPipeline,
  options?: (mongo.UpdateOptions & QueryOptions) | null
) {
  return JobApplication.updateMany(filter, update, options);
}

export function updateOneJobApplication(
  filter: RootFilterQuery<JobApplicationHydrated>,
  update: UpdateQuery<JobApplicationHydrated> | UpdateWithAggregationPipeline,
  options?: (mongo.UpdateOptions & QueryOptions) | null
) {
  return JobApplication.updateOne(filter, update, options);
}

export function createJobApplication(
  data?: ConstructorParameters<typeof JobApplication>[0]
) {
  return new JobApplication(data);
}

export function findApplicationForGrading(jobId: unknown, userId: unknown) {
  return JobApplication.findOne({ jobId, candidateUserId: userId });
}

export function findNotificationApplication(applicationId: unknown) {
  return JobApplication.findById(applicationId, "firstName lastName email", {
    lean: true,
  });
}

type BackgroundCvProcessingClaimStatus = "claimed" | "finished" | "failed";

export interface BackgroundCvProcessingClaim {
  status: BackgroundCvProcessingClaimStatus;
  ownerToken?: string | null;
  claimedAt?: Date | null;
  finishedAt?: Date | null;
}

const BACKGROUND_CV_PROCESSING_STALE_MS = 660_000;

function toBackgroundCvClaim(doc: unknown): BackgroundCvProcessingClaim | null {
  const claim = (doc as { backgroundCvProcessingClaim?: unknown } | null)
    ?.backgroundCvProcessingClaim as BackgroundCvProcessingClaim | null;
  return claim ?? null;
}

async function findBackgroundCvProcessingClaim(
  jobApplicationId: unknown
): Promise<BackgroundCvProcessingClaim | null> {
  const doc = await JobApplication.findById(
    jobApplicationId,
    { backgroundCvProcessingClaim: 1 },
    { lean: true }
  );
  return toBackgroundCvClaim(doc);
}

export async function tryClaimBackgroundCvProcessing(
  jobApplicationId: unknown,
  ownerToken: string
): Promise<{ won: boolean; claim: BackgroundCvProcessingClaim | null }> {
  const now = new Date();
  const staleBefore = new Date(
    now.getTime() - BACKGROUND_CV_PROCESSING_STALE_MS
  );

  const filter: RootFilterQuery<JobApplicationHydrated> = {
    _id: jobApplicationId,
    $or: [
      { backgroundCvProcessingClaim: { $exists: false } },
      { "backgroundCvProcessingClaim.status": "failed" },
      {
        "backgroundCvProcessingClaim.status": "claimed",
        "backgroundCvProcessingClaim.claimedAt": { $lt: staleBefore },
      },
      {
        "backgroundCvProcessingClaim.status": "claimed",
        "backgroundCvProcessingClaim.claimedAt": { $exists: false },
      },
    ],
  };
  const update: UpdateQuery<JobApplicationHydrated> = {
    $set: {
      backgroundCvProcessingClaim: {
        status: "claimed",
        ownerToken,
        claimedAt: now,
        finishedAt: null,
      },
    },
  };
  const options: QueryOptions = { new: true, lean: true };
  const updated = await JobApplication.findOneAndUpdate(
    filter,
    update,
    options
  );

  const claim = toBackgroundCvClaim(updated);

  if (claim && claim.ownerToken === ownerToken) {
    return { won: true, claim };
  }

  const current = await findBackgroundCvProcessingClaim(jobApplicationId);

  return { won: false, claim: current };
}

export async function extendBackgroundCvProcessingClaim(
  jobApplicationId: unknown,
  ownerToken: string
): Promise<boolean> {
  const filter: RootFilterQuery<JobApplicationHydrated> = {
    _id: jobApplicationId,
    "backgroundCvProcessingClaim.status": "claimed",
    "backgroundCvProcessingClaim.ownerToken": ownerToken,
  };
  const update: UpdateQuery<JobApplicationHydrated> = {
    $set: {
      "backgroundCvProcessingClaim.claimedAt": new Date(),
    },
  };
  const options: QueryOptions = { new: true, lean: true };
  const updated = await JobApplication.findOneAndUpdate(
    filter,
    update,
    options
  );
  return updated !== null;
}

export async function completeBackgroundCvProcessingClaim(
  jobApplicationId: unknown,
  ownerToken: string
): Promise<BackgroundCvProcessingClaim | null> {
  const filter: RootFilterQuery<JobApplicationHydrated> = {
    _id: jobApplicationId,
    "backgroundCvProcessingClaim.status": "claimed",
    "backgroundCvProcessingClaim.ownerToken": ownerToken,
  };
  const update: UpdateQuery<JobApplicationHydrated> = {
    $set: {
      "backgroundCvProcessingClaim.status": "finished",
      "backgroundCvProcessingClaim.finishedAt": new Date(),
    },
  };
  const options: QueryOptions = { new: true, lean: true };
  const updated = await JobApplication.findOneAndUpdate(
    filter,
    update,
    options
  );
  const claim = toBackgroundCvClaim(updated);

  return claim;
}

export async function failBackgroundCvProcessingClaim(
  jobApplicationId: unknown,
  ownerToken: string
): Promise<BackgroundCvProcessingClaim | null> {
  const filter: RootFilterQuery<JobApplicationHydrated> = {
    _id: jobApplicationId,
    "backgroundCvProcessingClaim.status": "claimed",
    "backgroundCvProcessingClaim.ownerToken": ownerToken,
  };
  const update: UpdateQuery<JobApplicationHydrated> = {
    $set: {
      "backgroundCvProcessingClaim.status": "failed",
      "backgroundCvProcessingClaim.finishedAt": new Date(),
    },
  };
  const options: QueryOptions = { new: true, lean: true };
  const updated = await JobApplication.findOneAndUpdate(
    filter,
    update,
    options
  );
  const claim = toBackgroundCvClaim(updated);

  return claim;
}
