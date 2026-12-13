import { StatusCodes } from "../constants/status-codes";
import { httpError } from "../utils/http-error.util";
import { findJobDocById, findOwnedJobDocById, type JobDescriptionHydrated } from "./job-description.queries";
import { findOrganisationLeanById } from "./organisation.queries";
import { findUserHrLeanByUserId } from "./user-hr.queries";

type JobDescriptionDoc = JobDescriptionHydrated;
type UserHrDoc = NonNullable<
  Awaited<ReturnType<typeof findUserHrLeanByUserId>>
>;

export function canUseLegacyProfileIndex(
  organisationDoc: Record<string, unknown>
): boolean {
  return !(
    Array.isArray(organisationDoc.organizationProfiles) &&
    organisationDoc.organizationProfiles.some(
      (profile) =>
        profile &&
        typeof profile === "object" &&
        typeof profile.profileId === "string" &&
        profile.profileId.length > 0
    )
  );
}

export function resolveOrganizationProfile(
  organisationDoc: Record<string, unknown>,
  requestedIndex: number | null,
  currentIndex = 0
): {
  profileIndex: number;
  profileName: string | null;
  profileId: string | null;
} {
  const profiles = Array.isArray(organisationDoc.organizationProfiles)
    ? (organisationDoc.organizationProfiles as Record<string, unknown>[])
    : [];
  const legacyProfileName =
    typeof organisationDoc.organization_name === "string"
      ? organisationDoc.organization_name
      : null;
  const baseIndex = requestedIndex ?? currentIndex;

  if (profiles.length === 0) {
    return {
      profileIndex: 0,
      profileName: legacyProfileName,
      profileId: null,
    };
  }

  const selectedProfile = profiles[baseIndex] ?? null;
  if (selectedProfile) {
    const name =
      typeof selectedProfile.organization_name === "string"
        ? selectedProfile.organization_name
        : legacyProfileName;
    return {
      profileIndex: baseIndex,
      profileName: name,
      profileId:
        typeof selectedProfile.profileId === "string"
          ? selectedProfile.profileId
          : null,
    };
  }

  const fallbackProfile = profiles[0] ?? {};
  const fallbackName =
    typeof fallbackProfile.organization_name === "string"
      ? fallbackProfile.organization_name
      : legacyProfileName;
  return {
    profileIndex: 0,
    profileName: fallbackName,
    profileId:
      typeof fallbackProfile.profileId === "string"
        ? fallbackProfile.profileId
        : null,
  };
}

export function resolveOrganizationProfileById(
  organisationDoc: Record<string, unknown>,
  profileId: string
) {
  const profiles = Array.isArray(organisationDoc.organizationProfiles)
    ? (organisationDoc.organizationProfiles as Record<string, unknown>[])
    : [];
  const matches = profiles
    .map((profile, index) => ({ profile, index }))
    .filter(({ profile }) => profile.profileId === profileId);
  if (matches.length !== 1) {
    return null;
  }
  return resolveOrganizationProfile(organisationDoc, matches[0].index);
}

export async function resolveJobPostingContext(
  userId: unknown,
  requestedOrganizationProfileIndex: number,
  requestedProfileId?: string
): Promise<{
  userHr: UserHrDoc;
  profileIndex: number;
  profileName: string | null;
  profileId: string | null;
}> {
  const userHr = await findUserHrLeanByUserId(userId).orFail();
  const organisationDoc = await findOrganisationLeanById(userHr.organisationId)
    .lean<Record<string, unknown>>()
    .orFail();
  if (!(requestedProfileId || canUseLegacyProfileIndex(organisationDoc))) {
    return Promise.reject(
      httpError(
        "Select a company using its stable ID; refresh and try again",
        StatusCodes.CONFLICT
      )
    );
  }
  const selected = requestedProfileId
    ? resolveOrganizationProfileById(organisationDoc, requestedProfileId)
    : resolveOrganizationProfile(
        organisationDoc,
        requestedOrganizationProfileIndex,
        0
      );
  if (!selected) {
    return Promise.reject(
      httpError(
        "Selected company profile no longer exists",
        StatusCodes.CONFLICT
      )
    );
  }
  const { profileIndex, profileName, profileId } = selected;
  return { userHr, profileIndex, profileName, profileId };
}

export async function verifyJobUpdateAccess(
  jobId: string,
  authUserId: unknown
): Promise<{ existingJob: JobDescriptionDoc; userHr: UserHrDoc }> {
  const existingJob = await findJobDocById(jobId).orFail();

  const userHr = await findUserHrLeanByUserId(authUserId).orFail();

  const jobOrgId = existingJob.organisationId
    ? String(existingJob.organisationId)
    : null;
  const userOrgId = userHr.organisationId
    ? String(userHr.organisationId)
    : null;
  const jobAddedBy = existingJob.added_by ? String(existingJob.added_by) : null;
  const currentUserId = String(authUserId);

  const orgMatches = jobOrgId === userOrgId;
  const userCreatedJob = jobAddedBy === currentUserId;
  const isAuthorized = orgMatches || userCreatedJob;

  if (!isAuthorized) {
    await findOwnedJobDocById(jobId, authUserId).orFail();
  }

  return { existingJob, userHr };
}

