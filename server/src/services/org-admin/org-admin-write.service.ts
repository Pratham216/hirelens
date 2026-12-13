import {
  assignAdminClientCompany,
  assignAdminJobCompany,
  countOrganisationDependencies,
  deleteOrganisationById,
  findAdminOrgById,
  insertOrganisation,
  updateOrganisationFields,
} from "@queries/org-admin.queries";
import {
  ensureOrganisationSlug,
  findOrganisationIdByExactName,
} from "@queries/organisation.queries";

export async function assignCompany(
  orgId: string,
  input: {
    kind: "job" | "client";
    recordId: string;
    profileId: string;
    expectedProfileId: string | null;
  }
) {
  const org = await findAdminOrgById(orgId);
  const profiles = org?.organizationProfiles ?? [];
  const matches = profiles
    .map((profile, index) => ({ profile, index }))
    .filter(({ profile }) => profile.profileId === input.profileId);
  if (matches.length !== 1 || !matches[0].profile.organization_name?.trim()) {
    return {
      updated: false,
      reason: "Company profile is missing, duplicated or unnamed",
    };
  }
  const { profile, index } = matches[0];
  const name = profile.organization_name?.trim() ?? "";
  const result =
    input.kind === "job"
      ? await assignAdminJobCompany(
          orgId,
          input.recordId,
          input.expectedProfileId,
          input.profileId,
          name,
          index
        )
      : await assignAdminClientCompany(
          orgId,
          input.recordId,
          input.expectedProfileId,
          input.profileId,
          name,
          index
        );
  return result.matchedCount === 1
    ? { updated: true }
    : {
        updated: false,
        reason:
          "Record changed or no longer belongs to this organisation; reload and try again",
      };
}

const ALLOWED_ORG_FIELDS = new Set([
  "organization_name",
  "website",
  "linkedIn",
  "industry",
  "companySize",
  "headquarters",
  "description",
]);

export async function createOrganisation(name: string, website?: string) {
  const existing = await findOrganisationIdByExactName(name.trim());
  if (existing) {
    return { created: false as const, organisationId: String(existing._id) };
  }
  const doc = await insertOrganisation({
    organization_name: name.trim(),
    website: website?.trim() || null,
  });
  await ensureOrganisationSlug(doc._id);
  return { created: true as const, organisationId: String(doc._id) };
}

export async function updateOrganisation(
  id: string,
  payload: Record<string, unknown>
) {
  const filtered: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (ALLOWED_ORG_FIELDS.has(key)) {
      filtered[key] = value;
    }
  }
  if (Object.keys(filtered).length === 0) {
    return findAdminOrgById(id);
  }
  if (typeof filtered.organization_name === "string") {
    filtered.organization_name = filtered.organization_name.trim();
  }
  await updateOrganisationFields(id, filtered);
  if (filtered.organization_name) {
    await ensureOrganisationSlug(id);
  }
  return findAdminOrgById(id);
}

export async function deleteOrganisation(id: string) {
  const dependencies = await countOrganisationDependencies(id);
  if (Object.values(dependencies).some((count) => count > 0)) {
    return {
      deleted: false as const,
      reason: "Organisation still has linked records or client access.",
      ...dependencies,
    };
  }
  await deleteOrganisationById(id);
  return { deleted: true as const, ...dependencies };
}
