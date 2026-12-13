import { escapeRegExp } from "@hirelens/shared-utils/escape-regexp";
import type {
  AggregateOptions,
  mongo,
  PipelineStage,
  QueryOptions,
  RootFilterQuery,
  Types,
  UpdateQuery,
  UpdateWithAggregationPipeline,
} from "mongoose";
import { JobDescription } from "../model/job-description.model";
import { generateJobCode } from "../utils/job-code.util";
import { resolveBaseName } from "./organisation.queries";

export type JobDescriptionHydrated = InstanceType<typeof JobDescription>;

export function findJobDocById(id: unknown) {
  return JobDescription.findById(id);
}

export function findOwnedJobDocById(id: unknown, ownerId: unknown) {
  return JobDescription.findOne({ _id: id, added_by: ownerId }).lean();
}

export function findJobLeanById(id: unknown) {
  return JobDescription.findById(id).lean();
}

function findJobOrgRefById(id: unknown) {
  return JobDescription.findById(id, "organisationId").lean();
}

export async function resolveJobOrganisationId(
  jobId: string | Types.ObjectId
): Promise<Types.ObjectId | null> {
  if (!jobId) {
    return null;
  }
  const job = await findJobOrgRefById(jobId);
  return job?.organisationId ?? null;
}

export function findJobAccessRefById(id: unknown) {
  return JobDescription.findById(
    id,
    "added_by organisationId organizationProfileId organizationProfileIndex organizationProfileName"
  ).lean();
}

export function findJobProfileContextById(id: unknown) {
  return JobDescription.findById(
    id,
    "screeningQuestions aiInterviewEnabled jdGrading job_title added_by salary_param organisationId organizationProfileId organizationProfileIndex organizationProfileName"
  ).lean();
}

export function findJobIdsByAuthorTitle(authorId: unknown, title: string) {
  return JobDescription.find(
    {
      added_by: authorId,
      job_title: { $regex: escapeRegExp(title), $options: "i" },
    },
    "_id"
  ).lean();
}

export function findStageJobsByAuthor(authorId: unknown) {
  return JobDescription.find(
    { added_by: authorId },
    "_id organizationProfileName job_location"
  ).lean();
}

export function findTalentJobsByAuthorIds(authorIds: unknown[]) {
  return JobDescription.find(
    { added_by: { $in: authorIds } },
    "_id job_title added_by"
  ).lean();
}

export function findActiveJobListingRows(
  filter: Record<string, unknown>,
  skip: number,
  limit: number
) {
  return JobDescription.find(
    filter,
    "_id job_code job_title job_location status createdAt added_by organisationId job_description job_type min_salary_range max_salary_range should_salary_visible salary_param experience_param min_experience max_experience idealCandidateSummary organizationProfileId organizationProfileName organizationProfileIndex jdGrading",
    { sort: { createdAt: -1 }, skip, limit, lean: true }
  );
}

export function findJobTitleCodeById(id: unknown) {
  return JobDescription.findById(id, "job_title job_code").lean();
}

export function findJobPosterTitleCodeById(id: unknown) {
  return JobDescription.findById(id, "added_by job_title job_code").lean();
}

export function findJobAccessPairById(id: unknown) {
  return JobDescription.findById(id, "added_by organisationId").lean();
}

export function findJobWithOrgById(id: unknown) {
  return JobDescription.findById(id)
    .populate(
      "organisationId",
      "organization_name profilePicture organizationProfiles"
    )
    .lean();
}

export function findJobDocByTitleAuthor(title: unknown, authorId: unknown) {
  return JobDescription.findOne({ job_title: title, added_by: authorId });
}

export function findJobIdsByAuthor(authorId: unknown) {
  return JobDescription.find({ added_by: authorId }, "_id").lean();
}

export function findJobIdsByFilter(filter: Record<string, unknown>) {
  return JobDescription.find(filter, "_id").lean();
}

export function findLatestJobByAuthor(authorId: unknown) {
  return JobDescription.find(
    { added_by: authorId },
    "_id job_title job_location status createdAt",
    { sort: { createdAt: -1 }, limit: 1, lean: true }
  );
}

export function findSourceJobsByIds(jobIds: unknown[]) {
  return JobDescription.find({ _id: { $in: jobIds } }).lean();
}

export function findJobRowsByOrganisationIds(organisationIds: unknown[]) {
  return JobDescription.find(
    { organisationId: { $in: organisationIds } },
    "_id organisationId organizationProfileId organizationProfileName organizationProfileIndex"
  ).lean();
}

const JOBS_BY_HR_ROW_PROJECTION =
  "_id job_title job_location status createdAt updatedAt job_code max_salary_range min_salary_range salary_param organizationProfileId organizationProfileName organizationProfileIndex transferredTo transferredBy job_type idealCandidateSummary min_experience max_experience experience_param jdGrading aiInterviewEnabled draft";

export function findJobRowsByIds(jobIds: unknown[]) {
  return JobDescription.find(
    { _id: { $in: jobIds } },
    JOBS_BY_HR_ROW_PROJECTION,
    {
      sort: { createdAt: -1 },
      lean: true,
    }
  );
}

export function findJobRowsByAuthor(authorId: unknown) {
  return JobDescription.find(
    { added_by: authorId },
    JOBS_BY_HR_ROW_PROJECTION,
    { sort: { createdAt: -1 }, lean: true }
  );
}

const IMPORT_SOURCE_JOB_PROJECTION =
  "_id job_title job_code status job_location organizationProfileId organizationProfileName organizationProfileIndex organisationId added_by createdAt";

export function findImportSourceJobRows(
  ownerIds: unknown[],
  excludeJobId?: unknown
) {
  const filter: Record<string, unknown> = { added_by: { $in: ownerIds } };
  if (excludeJobId) {
    filter._id = { $ne: excludeJobId };
  }
  return JobDescription.find(filter, IMPORT_SOURCE_JOB_PROJECTION, {
    sort: { createdAt: -1 },
    lean: true,
  });
}

export function countPostedJobsByAuthor(authorId: unknown) {
  return JobDescription.countDocuments({
    added_by: authorId,
    status: { $ne: "drafted" },
  });
}

export function countDocumentsJobDescriptions(
  filter: RootFilterQuery<JobDescriptionHydrated> = {},
  options?: (mongo.CountOptions & QueryOptions) | null
) {
  return JobDescription.countDocuments(filter, options);
}

export function aggregateJobDescriptions<R = unknown>(
  pipeline?: PipelineStage[],
  options?: AggregateOptions
) {
  return JobDescription.aggregate<R>(pipeline, options);
}

export function findJobDescriptionByIdAndUpdate(
  id: unknown,
  update: UpdateQuery<JobDescriptionHydrated> | UpdateWithAggregationPipeline,
  options?: QueryOptions | null
) {
  return JobDescription.findByIdAndUpdate(id, update, options);
}

export function updateManyJobDescriptions(
  filter: RootFilterQuery<JobDescriptionHydrated>,
  update: UpdateQuery<JobDescriptionHydrated> | UpdateWithAggregationPipeline,
  options?: (mongo.UpdateOptions & QueryOptions) | null
) {
  return JobDescription.updateMany(filter, update, options);
}

export function createJobDescription(
  data?: ConstructorParameters<typeof JobDescription>[0]
) {
  return new JobDescription(data);
}

export async function ensureJobCode(
  doc: JobDescriptionHydrated
): Promise<void> {
  if (doc.job_code) {
    return;
  }
  const baseName = await resolveBaseName(doc.added_by, doc.organisationId);
  doc.job_code = await generateJobCode(baseName, async (prefix) => {
    const jobs = await JobDescription.find(
      { job_code: { $regex: `^${prefix}\\d+$` } },
      { job_code: 1 }
    )
      .lean()
      .exec();
    return jobs
      .map((job) => job.job_code)
      .filter((code): code is string => typeof code === "string");
  });
}
