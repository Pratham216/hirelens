import { saveDocument } from "@queries/cross-model/transactions.queries";
import {
  findOrganisationForEdit,
  findOrganisationIdByExactName,
  findOrganisationLeanTypedById,
} from "@queries/organisation.queries";
import { StatusCodes } from "../../constants/status-codes";
import { httpError } from "../../utils/http-error.util";
import { logger } from "../../utils/logger";
import {
  applyRootProfileFields,
  ensureProfileSlot,
} from "./enrich-company-profile/apply-root-fields.util";
import { fetchPearchCompanyData } from "./enrich-company-profile/fetch.util";
import { computeCompanyFields } from "./enrich-company-profile/field-mapping.util";
import {
  extractLinkedinSlug,
  isNameOrSlugMatch,
  normalizeProfileName,
  normalizeProfileSlug,
} from "./enrich-company-profile/input-parse.util";
import { applyFieldsToProfileSubdocument } from "./enrich-company-profile/persist.util";

async function assertNoDuplicateCompany(
  organisationId: string,
  targetProfileIndex: number,
  newNormalizedName: string,
  newNormalizedSlug: string,
  displayName: string
): Promise<void> {
  const org = await findOrganisationLeanTypedById<{
    organization_name?: unknown;
    companyLinkedin?: unknown;
    linkedIn?: unknown;
    organizationProfiles?: Array<{
      organization_name?: unknown;
      slug?: unknown;
      companyLinkedin?: unknown;
      linkedIn?: unknown;
    }>;
  }>(organisationId).orFail();

  const profiles = Array.isArray(org.organizationProfiles)
    ? org.organizationProfiles
    : [];

  const sameProfileName = normalizeProfileName(
    profiles[targetProfileIndex]?.organization_name
  );
  if (newNormalizedName && sameProfileName === newNormalizedName) {
    return;
  }

  const rootName = normalizeProfileName(org.organization_name);
  const rootSlug = normalizeProfileSlug("", org.companyLinkedin, org.linkedIn);

  const isDuplicateRoot =
    targetProfileIndex !== 0 &&
    isNameOrSlugMatch(newNormalizedName, rootName, newNormalizedSlug, rootSlug);

  const isDuplicateSubProfile = profiles.some((existingProfile, idx) => {
    if (idx === targetProfileIndex) {
      return false;
    }
    return isNameOrSlugMatch(
      newNormalizedName,
      normalizeProfileName(existingProfile.organization_name),
      newNormalizedSlug,
      normalizeProfileSlug(
        existingProfile.slug,
        existingProfile.companyLinkedin,
        existingProfile.linkedIn
      )
    );
  });

  if (isDuplicateRoot || isDuplicateSubProfile) {
    return Promise.reject(
      httpError(
        `A company profile for "${displayName || "this company"}" already exists.`,
        StatusCodes.CONFLICT
      )
    );
  }
}

export async function enrichCompanyProfile(
  organisationId: string,
  companyLinkedinInput: string,
  targetProfileIndex = 0
): Promise<void> {
  if (!(organisationId && companyLinkedinInput)) {
    return;
  }

  const slug = extractLinkedinSlug(companyLinkedinInput);
  if (!slug) {
    return;
  }

  const org = await findOrganisationForEdit(organisationId).orFail();

  await assertNoDuplicateCompany(
    organisationId,
    targetProfileIndex,
    slug.toLowerCase(),
    slug.toLowerCase(),
    slug
  );

  let pearchData: Awaited<ReturnType<typeof fetchPearchCompanyData>>;
  try {
    pearchData = await fetchPearchCompanyData(slug, companyLinkedinInput);
  } catch (err) {
    logger.warn("Company enrichment skipped", {
      organisationId,
      message: err instanceof Error ? err.message : String(err),
    });
    return;
  }

  const isRootProfile = targetProfileIndex === 0;
  const fields = computeCompanyFields(
    pearchData,
    {
      organization_name: org.organization_name,
      website: org.website,
      companyLinkedin: org.companyLinkedin,
      description: org.description,
      industry: org.industry,
      companySize: org.companySize,
      foundedIn: org.foundedIn,
      headquarters: org.headquarters,
      facebook: org.facebook,
      instagram: org.instagram,
      profilePicture: org.profilePicture,
    },
    slug,
    companyLinkedinInput,
    isRootProfile
  );

  const newNormalizedName = (fields.companyName || "").trim().toLowerCase();
  const newNormalizedSlug = slug.toLowerCase();

  await assertNoDuplicateCompany(
    organisationId,
    targetProfileIndex,
    newNormalizedName,
    newNormalizedSlug,
    fields.companyName || slug
  );

  ensureProfileSlot(org, targetProfileIndex, fields.companyName || "");

  const prof = org.get(`organizationProfiles.${targetProfileIndex}`);

  applyFieldsToProfileSubdocument(prof, fields);

  const nameOwner =
    fields.companyName && fields.companyName !== org.organization_name
      ? await findOrganisationIdByExactName(fields.companyName)
      : null;
  const allowRename = !nameOwner || nameOwner._id.toString() === organisationId;
  if (!allowRename) {
    logger.warn("Company enrichment rename skipped", {
      organisationId,
      companyName: fields.companyName,
    });
  }
  applyRootProfileFields(org, fields, targetProfileIndex, allowRename);

  org.markModified("organizationProfiles");
  await saveDocument(org);
}
