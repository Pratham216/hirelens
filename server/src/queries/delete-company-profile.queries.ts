import { escapeRegExp } from "@hirelens/shared-utils/escape-regexp";
import mongoose from "mongoose";
import { JobDescription } from "../model/job-description.model";
import { Organisation } from "../model/organisation.model";
import { UserHr } from "../model/user-hr.model";
import { buildRootSyncPayloadFromProfile } from "../utils/sync-root-profile-fields.util";

const EMPTY_PROFILE_NAME = /^\s*$/;

function findProfileIndex(
  profiles: Array<{ profileId?: string | null }>,
  index: number,
  profileId?: string
) {
  if (!profileId) {
    return index;
  }
  const matches = profiles
    .map((profile, position) => ({ profile, position }))
    .filter(({ profile }) => profile.profileId === profileId);
  return matches.length === 1 ? matches[0].position : -1;
}

function buildReferenceFilters(
  profile: { profileId?: string | null; organization_name?: string | null },
  organisationName?: string | null
) {
  const name = profile.organization_name?.trim() || "";
  const escaped = name
    ? new RegExp(`^\\s*${escapeRegExp(name)}\\s*$`, "i")
    : null;
  const jobRefs: Record<string, unknown>[] = [];
  const clientRefs: Record<string, unknown>[] = [];
  if (profile.profileId) {
    jobRefs.push({ organizationProfileId: profile.profileId });
    clientRefs.push({ clientProfileId: profile.profileId });
  }
  if (escaped) {
    jobRefs.push({
      organizationProfileId: null,
      organizationProfileName: escaped,
    });
    clientRefs.push({ clientProfileId: null, clientProfileName: escaped });
  }
  if (name && name.toLowerCase() === organisationName?.trim().toLowerCase()) {
    jobRefs.push({
      organizationProfileId: null,
      $or: [
        { organizationProfileName: null },
        { organizationProfileName: EMPTY_PROFILE_NAME },
      ],
    });
  }
  return { jobRefs, clientRefs };
}

async function countProfileReferences(
  orgId: string,
  profile: { profileId?: string | null; organization_name?: string | null },
  organisationName: string | null | undefined,
  session: mongoose.ClientSession
) {
  const { jobRefs, clientRefs } = buildReferenceFilters(
    profile,
    organisationName
  );
  const jobs = jobRefs.length
    ? await JobDescription.countDocuments({
        organisationId: orgId,
        $or: jobRefs,
      }).session(session)
    : 0;
  const clients = clientRefs.length
    ? await UserHr.countDocuments({
        role: "client",
        $and: [
          {
            $or: [{ organisationId: orgId }, { clientOrganisationIds: orgId }],
          },
          { $or: clientRefs },
        ],
      }).session(session)
    : 0;
  return { jobs, clients };
}

export async function deleteUnreferencedCompanyProfile(
  orgId: string,
  profileIndex: number,
  profileId?: string
) {
  if (!profileId) {
    return {
      deleted: false as const,
      reason:
        "A stable company ID is required. Refresh after the company data migration.",
    };
  }
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(async () => {
      const org = await Organisation.findById(orgId).session(session).lean();
      const profiles = org?.organizationProfiles ?? [];
      const actualIndex = findProfileIndex(profiles, profileIndex, profileId);
      const profile = profiles[actualIndex];
      if (!(org && profile)) {
        return {
          deleted: false as const,
          reason: "Company profile not found.",
        };
      }
      const lock = await Organisation.updateOne(
        { _id: org._id, "organizationProfiles.profileId": profileId },
        { $inc: { companyReferenceVersion: 1 } },
        { session }
      );
      if (lock.matchedCount !== 1) {
        return Promise.reject(
          new Error("Company profile changed during deletion.")
        );
      }
      const { jobs, clients } = await countProfileReferences(
        orgId,
        profile,
        org.organization_name,
        session
      );
      if (jobs || clients) {
        return {
          deleted: false as const,
          reason: `Company is linked to ${jobs} jobs and ${clients} clients.`,
        };
      }
      const remaining = profiles.filter((_, index) => index !== actualIndex);
      const root =
        actualIndex === 0 && remaining[0]
          ? buildRootSyncPayloadFromProfile({ ...remaining[0] })
          : {};
      const result = await Organisation.collection.updateOne(
        { _id: org._id, organizationProfiles: profiles },
        { $set: { ...root, organizationProfiles: remaining } },
        { session }
      );
      if (result.matchedCount !== 1) {
        return Promise.reject(
          new Error("Company profiles changed during deletion.")
        );
      }
      return {
        deleted: true as const,
        profiles: remaining,
        deletedProfileIndex: actualIndex,
      };
    });
  } finally {
    await session.endSession();
  }
}
