import {
  findOrganisationLeanById,
  findOrganisationLeanTypedById,
  updateOrganisationBranding,
} from "@queries/organisation.queries";
import { findUserHrLeanByUserId } from "@queries/user-hr.queries";
import { StatusCodes } from "../../constants/status-codes";
import type { ApiResponse } from "../../types/common-response.types";
import { httpError } from "../../utils/http-error.util";
import {
  buildRootSyncPayloadFromProfile,
  resolveRootSyncProfile,
} from "../../utils/sync-root-profile-fields.util";
import {
  buildProfileDataFromParams,
  cloneCurrentProfiles,
  getLegacyProfileFromOrganisation,
  mergeProfileAtIndex,
  type UpdateOrganisationParams,
} from "./organisation-profile-merge.service";

export async function assertAgencyBrandingEditor(
  role: string | undefined,
  userId?: string,
  organisationId?: string
): Promise<void> {
  if (organisationId) {
    await findOrganisationLeanById(organisationId).orFail();
  }
  if (userId) {
    await findUserHrLeanByUserId(userId).orFail();
  }
  if (role === "client") {
    return Promise.reject(
      httpError("Clients cannot edit company profiles.", StatusCodes.FORBIDDEN)
    );
  }
}

export async function updateOrganisationWithS3Urls(
  params: UpdateOrganisationParams
): Promise<ApiResponse> {
  const profileData = buildProfileDataFromParams(params);

  const organisationData = await findOrganisationLeanTypedById<
    Record<string, unknown>
  >(params.userHrOrganisationId).orFail();
  const legacyProfile = getLegacyProfileFromOrganisation(organisationData);
  const currentProfiles = cloneCurrentProfiles(organisationData, legacyProfile);
  const safeProfileIndex =
    typeof params.profileIndex === "number" && params.profileIndex >= 0
      ? params.profileIndex
      : 0;

  const newOrgName =
    typeof profileData.organization_name === "string"
      ? profileData.organization_name.trim().toLowerCase()
      : "";
  if (newOrgName) {
    const isDuplicate =
      currentProfiles.some((profile, idx) => {
        if (idx === safeProfileIndex) {
          return false;
        }
        const otherName =
          typeof profile.organization_name === "string"
            ? profile.organization_name.trim().toLowerCase()
            : "";
        return Boolean(otherName && otherName === newOrgName);
      }) ||
      (safeProfileIndex !== 0 &&
        typeof organisationData.organization_name === "string" &&
        organisationData.organization_name.trim().toLowerCase() === newOrgName);

    if (isDuplicate) {
      return Promise.reject(
        httpError(
          `A company profile for "${String(profileData.organization_name)}" already exists.`,
          StatusCodes.CONFLICT
        )
      );
    }
  }

  mergeProfileAtIndex(currentProfiles, safeProfileIndex, profileData);

  const updatePayload: Record<string, unknown> = {
    organizationProfiles: currentProfiles,
  };

  const rootSyncProfile = resolveRootSyncProfile({
    rootOrganizationName: organisationData.organization_name,
    profiles: currentProfiles,
    updatedProfileIndex: safeProfileIndex,
  });
  if (rootSyncProfile) {
    Object.assign(
      updatePayload,
      buildRootSyncPayloadFromProfile(rootSyncProfile)
    );
  }

  const updatedOrganisation = await updateOrganisationBranding(
    params.userHrOrganisationId,
    updatePayload
  ).orFail();

  return {
    statusCode: StatusCodes.OK,
    message: "User HR details updated successfully",
    data: updatedOrganisation,
  } as ApiResponse;
}
