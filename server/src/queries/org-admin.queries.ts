import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { JobApplication } from "../model/job-application.model";
import { JobDescription } from "../model/job-description.model";
import { Organisation } from "../model/organisation.model";
import { TalentPoolCandidate } from "../model/talent-pool-candidate.model";
import { TalentPoolCandidateComment } from "../model/talent-pool-candidate-comment.model";
import { User } from "../model/user.model";
import { UserHr } from "../model/user-hr.model";
import { hashPassword } from "../utils/password.util";

function companiesStillMatch(
  profiles: Array<{
    profileId?: string | null;
    organization_name?: string | null;
  }>,
  companies: Array<{
    profileId: string;
    profileName: string;
    profileIndex: number;
  }>
) {
  return companies.every((company) => {
    const selected = profiles[company.profileIndex];
    const matches = profiles.filter(
      (profile) =>
        profile.organization_name?.trim().toLowerCase() ===
        company.profileName.toLowerCase()
    );
    return (
      selected?.profileId === company.profileId &&
      matches.length === 1 &&
      matches[0].profileId === company.profileId
    );
  });
}

function movedAccessIds(
  ids: mongoose.Types.ObjectId[],
  from: unknown,
  to: unknown
) {
  if (!ids.some((id) => String(id) === String(from))) {
    return ids;
  }
  const retained = ids.filter((id) => String(id) !== String(from));
  if (!retained.some((id) => String(id) === String(to))) {
    retained.push(new mongoose.Types.ObjectId(String(to)));
  }
  return retained;
}

interface AtomicMoveInput {
  userId: unknown;
  sourceOrgId: unknown;
  targetOrgId: unknown;
  expectedClientProfileId: string | null | undefined;
  clientCompany: {
    profileId: string;
    profileName: string;
    profileIndex: number;
  } | null;
  jobs: Array<{
    id: unknown;
    sourceOrgId: unknown;
    expectedProfileId: string | null | undefined;
    company: { profileId: string; profileName: string; profileIndex: number };
  }>;
}

async function moveAtomicUser(
  input: AtomicMoveInput,
  session: mongoose.ClientSession
): Promise<void> {
  const userFilter: Record<string, unknown> = {
    userId: input.userId,
    organisationId: input.sourceOrgId,
  };
  const fields: Record<string, unknown> = {
    organisationId: input.targetOrgId,
  };
  if (input.clientCompany) {
    userFilter.role = "client";
    userFilter.clientProfileId = input.expectedClientProfileId ?? null;
    const client = await UserHr.findOne(userFilter).session(session).lean();
    if (!client) {
      return Promise.reject(new Error("The client changed during the move"));
    }
    fields.clientOrganisationIds = movedAccessIds(
      client.clientOrganisationIds ?? [],
      input.sourceOrgId,
      input.targetOrgId
    );
    Object.assign(fields, {
      clientProfileId: input.clientCompany.profileId,
      clientProfileName: input.clientCompany.profileName,
      clientProfileIndex: input.clientCompany.profileIndex,
    });
  }
  const user = await UserHr.updateOne(
    userFilter,
    { $set: fields },
    { session }
  );
  if (user.matchedCount !== 1) {
    return Promise.reject(new Error("The user changed during the move"));
  }
}

export async function moveUserAndJobsAtomically(input: AtomicMoveInput) {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(async () => {
      const target = await Organisation.findById(input.targetOrgId)
        .session(session)
        .lean();
      const expectedCompanies = [
        input.clientCompany,
        ...input.jobs.map((job) => job.company),
      ].filter((company) => company !== null);
      const profiles = target?.organizationProfiles ?? [];
      const validTarget = companiesStillMatch(profiles, expectedCompanies);
      if (!(target && validTarget)) {
        return Promise.reject(
          new Error("Destination company profiles changed during the move")
        );
      }
      const locked = await Organisation.updateOne(
        { _id: input.targetOrgId },
        { $inc: { companyReferenceVersion: 1 } },
        { session }
      );
      if (locked.matchedCount !== 1) {
        return Promise.reject(
          new Error("Destination organisation changed during the move")
        );
      }
      for (const job of input.jobs) {
        const changed = await JobDescription.updateOne(
          {
            _id: job.id,
            organisationId: job.sourceOrgId,
            organizationProfileId: job.expectedProfileId ?? null,
          },
          {
            $set: {
              organisationId: input.targetOrgId,
              organizationProfileId: job.company.profileId,
              organizationProfileName: job.company.profileName,
              organizationProfileIndex: job.company.profileIndex,
            },
          },
          { session }
        );
        if (changed.matchedCount !== 1) {
          return Promise.reject(new Error("A job changed during the move"));
        }
      }
      await moveAtomicUser(input, session);
      const applications = await JobApplication.updateMany(
        { jobId: { $in: input.jobs.map((job) => job.id) } },
        { $set: { organisationId: input.targetOrgId } },
        { session }
      );
      return {
        jobsMoved: input.jobs.length,
        applicationsMoved: applications.modifiedCount,
      };
    });
  } finally {
    await session.endSession();
  }
}

export async function assignAdminJobCompany(
  orgId: string,
  recordId: string,
  expectedId: string | null,
  profileId: string,
  name: string,
  index: number
) {
  return await mongoose.connection.transaction(async (session) => {
    const lock = await Organisation.updateOne(
      {
        _id: orgId,
        [`organizationProfiles.${index}.profileId`]: profileId,
        [`organizationProfiles.${index}.organization_name`]: name,
      },
      { $inc: { companyReferenceVersion: 1 } },
      { session }
    );
    if (lock.matchedCount !== 1) {
      return Promise.reject(new Error("Company profile changed"));
    }
    return JobDescription.updateOne(
      {
        _id: recordId,
        organisationId: orgId,
        organizationProfileId: expectedId,
      },
      {
        $set: {
          organizationProfileId: profileId,
          organizationProfileName: name,
          organizationProfileIndex: index,
        },
      },
      { session }
    );
  });
}

export async function assignAdminClientCompany(
  orgId: string,
  recordId: string,
  expectedId: string | null,
  profileId: string,
  name: string,
  index: number
) {
  return await mongoose.connection.transaction(async (session) => {
    const lock = await Organisation.updateOne(
      {
        _id: orgId,
        [`organizationProfiles.${index}.profileId`]: profileId,
        [`organizationProfiles.${index}.organization_name`]: name,
      },
      { $inc: { companyReferenceVersion: 1 } },
      { session }
    );
    if (lock.matchedCount !== 1) {
      return Promise.reject(new Error("Company profile changed"));
    }
    return UserHr.updateOne(
      {
        _id: recordId,
        organisationId: orgId,
        role: "client",
        clientProfileId: expectedId,
        clientOrganisationIds: {
          $not: { $elemMatch: { $ne: new mongoose.Types.ObjectId(orgId) } },
        },
      },
      {
        $set: {
          clientProfileId: profileId,
          clientProfileName: name,
          clientProfileIndex: index,
        },
      },
      { session }
    );
  });
}

export function findAdminOrganisations(
  search: string | undefined,
  limit: number
) {
  const filter: Record<string, unknown> = {};
  if (search && search.trim().length > 0) {
    const pattern = new RegExp(
      search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.$or = [
      { organization_name: pattern },
      { slug: pattern },
      { previousSlugs: pattern },
    ];
  }
  return Organisation.find(
    filter,
    "_id organization_name slug website organizationProfiles isSubscribed createdAt"
  )
    .sort({ organization_name: 1 })
    .limit(limit)
    .lean();
}

export function countUsersByOrgId(organisationId: unknown) {
  return UserHr.countDocuments({ organisationId });
}

export function countJobsByOrgId(organisationId: unknown) {
  return JobDescription.countDocuments({ organisationId });
}

export function countApplicationsByOrgId(organisationId: unknown) {
  return JobApplication.countDocuments({ organisationId });
}

export async function countOrganisationDependencies(organisationId: unknown) {
  const [
    users,
    jobs,
    applications,
    candidates,
    comments,
    clientAccess,
  ] = await Promise.all([
    UserHr.countDocuments({ organisationId }),
    JobDescription.countDocuments({ organisationId }),
    JobApplication.countDocuments({ organisationId }),
    TalentPoolCandidate.countDocuments({ organisationId }),
    TalentPoolCandidateComment.countDocuments({ organisationId }),
    UserHr.countDocuments({ clientOrganisationIds: organisationId }),
  ]);
  return {
    users,
    jobs,
    applications,
    candidates,
    comments,
    clientAccess,
  };
}

export function findAdminOrgById(id: unknown) {
  return Organisation.findById(id).lean();
}

export function findAdminUsersByOrg(
  organisationId: unknown,
  includeClients: boolean
) {
  const filter: Record<string, unknown> = { organisationId };
  if (!includeClients) {
    filter.role = { $nin: ["client"] };
  }
  return UserHr.find(
    filter,
    "_id userId organisationId firstName lastName role clientProfileId clientProfileName clientProfileIndex"
  )
    .sort({ firstName: 1 })
    .lean();
}

export function findAdminClientsWithOrgAccess(organisationId: unknown) {
  return UserHr.find(
    {
      role: "client",
      $or: [{ organisationId }, { clientOrganisationIds: organisationId }],
    },
    "_id userId organisationId firstName lastName role clientProfileId clientProfileName clientProfileIndex clientOrganisationIds"
  ).lean();
}

export function findAdminUserEmailsByIds(userIds: unknown[]) {
  if (userIds.length === 0) {
    return Promise.resolve([] as Array<{ _id: unknown; email: string }>);
  }
  return User.find(
    { _id: { $in: userIds } },
    "_id email is_verified createdAt"
  ).lean();
}

export function findJobsByAuthorId(userId: unknown) {
  return JobDescription.find(
    { added_by: userId },
    "_id job_title organisationId organizationProfileId organizationProfileName"
  ).lean();
}

export function findJobsByOrgId(
  organisationId: unknown,
  limit: number,
  offset = 0
) {
  return JobDescription.find(
    { organisationId },
    "_id job_title status added_by organisationId organizationProfileId organizationProfileName createdAt"
  )
    .sort({ createdAt: -1, _id: -1 })
    .skip(offset)
    .limit(limit)
    .lean();
}

export function countApplicationsByJobIdsGrouped(jobIds: unknown[]) {
  if (jobIds.length === 0) {
    return Promise.resolve([] as Array<{ _id: unknown; count: number }>);
  }
  return JobApplication.aggregate([
    { $match: { jobId: { $in: jobIds } } },
    { $group: { _id: "$jobId", count: { $sum: 1 } } },
  ]);
}

export function findUsersByEmailPattern(pattern: RegExp, limit: number) {
  return User.find({ email: pattern }, "_id email is_verified createdAt")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
}

export function findHrsByNamePattern(pattern: RegExp, limit: number) {
  return UserHr.find(
    { $or: [{ firstName: pattern }, { lastName: pattern }] },
    "_id userId organisationId firstName lastName role"
  )
    .limit(limit)
    .lean();
}

export function findHrFullByUserId(userId: unknown) {
  return UserHr.findOne({ userId }).lean();
}

export function findUserAccountById(userId: unknown) {
  return User.findById(userId, "-password -refresh_token").lean();
}

export function findJobFullById(jobId: unknown) {
  return JobDescription.findById(jobId).lean();
}

export function findJobLeanTitleById(jobId: unknown) {
  return JobDescription.findById(jobId, "_id job_title").lean();
}

export function findOrgNamesByIds(ids: unknown[]) {
  if (ids.length === 0) {
    return Promise.resolve([] as Array<{ _id: unknown }>);
  }
  return Organisation.find(
    { _id: { $in: ids } },
    "_id organization_name slug"
  ).lean();
}

export function countApplicationsByJobIds(jobIds: unknown[]) {
  if (jobIds.length === 0) {
    return Promise.resolve(0);
  }
  return JobApplication.countDocuments({ jobId: { $in: jobIds } });
}

export function updateUserHrRole(userId: unknown, role: string) {
  return UserHr.updateOne({ userId }, { $set: { role } });
}

export function setUserVerified(userId: unknown, isVerified: boolean) {
  return User.updateOne({ _id: userId }, { $set: { is_verified: isVerified } });
}

export function deleteOrganisationById(id: unknown) {
  return Organisation.deleteOne({ _id: id });
}

export function updateOrganisationFields(
  id: unknown,
  fields: Record<string, unknown>
) {
  return Organisation.updateOne({ _id: id }, { $set: fields });
}

export async function insertOrganisation(data: {
  organization_name: string;
  website: string | null;
}) {
  const doc = new Organisation({
    ...data,
    organizationProfiles: [
      { profileId: randomUUID(), organization_name: data.organization_name },
    ],
  });
  await doc.save();
  return doc;
}

export async function setUserPasswordById(id: unknown, plainPassword: string) {
  const password = await hashPassword(plainPassword);
  return User.updateOne({ _id: id }, { $set: { password } });
}

export function clearClientProfileFields(userId: unknown) {
  return UserHr.updateOne(
    { userId },
    {
      $set: {
        role: "viewer",
        clientProfileId: null,
        clientProfileName: null,
        clientProfileIndex: null,
        clientOrganisationIds: [],
      },
    }
  );
}

export function findJobsWithOwnerOrgMismatch(limit: number) {
  return JobDescription.aggregate([
    { $match: { added_by: { $ne: null } } },
    {
      $lookup: {
        from: "userhrs",
        localField: "added_by",
        foreignField: "userId",
        as: "owner",
      },
    },
    { $unwind: "$owner" },
    {
      $match: {
        $expr: { $ne: ["$organisationId", "$owner.organisationId"] },
      },
    },
    {
      $project: {
        _id: 1,
        job_title: 1,
        organisationId: 1,
        added_by: 1,
        ownerOrganisationId: "$owner.organisationId",
      },
    },
    { $limit: limit },
  ]);
}

export function findApplicationsWithJobOrgMismatch(limit: number) {
  return JobApplication.aggregate([
    {
      $lookup: {
        from: "jobdescriptions",
        localField: "jobId",
        foreignField: "_id",
        as: "job",
      },
    },
    { $unwind: "$job" },
    {
      $match: {
        $expr: { $ne: ["$organisationId", "$job.organisationId"] },
      },
    },
    {
      $project: {
        _id: 1,
        jobId: 1,
        organisationId: 1,
        jobOrganisationId: "$job.organisationId",
      },
    },
    { $limit: limit },
  ]);
}
