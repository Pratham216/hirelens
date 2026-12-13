import { randomUUID } from "node:crypto";
import type mongoose from "mongoose";
import { Organisation } from "../model/organisation.model";
import { UserHr } from "../model/user-hr.model";
import { buildAgencySlug } from "../utils/build-agency-slug.util";

export function isSameOrganisationId(a: unknown, b: unknown): boolean {
  return Boolean(a) && Boolean(b) && String(a) === String(b);
}

async function findOrganisationIdBySlug(
  slug: string,
  excludeId?: unknown
): Promise<unknown | null> {
  const filter: Record<string, unknown> = {
    $or: [{ slug }, { previousSlugs: slug }],
  };
  if (excludeId !== undefined) {
    filter._id = { $ne: excludeId };
  }
  const row = await Organisation.findOne(filter, "_id").lean();
  return row ? row._id : null;
}

export async function ensureOrganisationSlug(
  organisationId: unknown
): Promise<string | null> {
  const organisation = await Organisation.findById(organisationId);
  if (!organisation) {
    return null;
  }
  if (
    typeof organisation.slug === "string" &&
    organisation.slug.trim().length > 0
  ) {
    return organisation.slug;
  }
  const base =
    buildAgencySlug(organisation.organization_name) ||
    `org-${String(organisation._id).slice(-6)}`;
  let candidate = base;
  let attempt = 1;
  while (await findOrganisationIdBySlug(candidate, organisation._id)) {
    attempt += 1;
    candidate = `${base}-${attempt}`;
  }
  organisation.slug = candidate;
  await organisation.save();
  return candidate;
}

export function findOrganisationLeanById(
  id: unknown,
  projection?: Parameters<typeof Organisation.findById>[1]
) {
  return Organisation.findById(id, projection).lean();
}

export function findOrganisationLeanTypedById<T>(id: unknown) {
  return Organisation.findById(id).lean<T>();
}

export function findOrganisationIdByExactName(name: string) {
  return Organisation.findOne({ organization_name: name }, "_id").lean();
}

export function findOrganisationsByIds(ids: unknown[]) {
  return Organisation.find({ _id: { $in: ids } }).lean();
}

export function findOrganisationForEdit(id: unknown) {
  return Organisation.findById(id);
}

export function updateOrganisationBranding(
  id: unknown,
  payload: Record<string, unknown>
) {
  return Organisation.findOneAndUpdate({ _id: id }, payload, {
    new: true,
    upsert: false,
  });
}

const PLACEHOLDER_ORG_NAMES = new Set([
  "unknown",
  "unknown company",
  "unknown organization",
  "unknown organisation",
  "n/a",
  "na",
  "none",
  "-",
]);

function normalizeRegistrationOrgName(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.trim()) {
    return null;
  }
  const trimmed = raw.trim();
  return PLACEHOLDER_ORG_NAMES.has(trimmed.toLowerCase()) ? null : trimmed;
}

export async function findOrCreateOrganisationForRegistration(args: {
  organizationName: unknown;
  companyLinkedIn?: string | null;
}) {
  const organizationName = normalizeRegistrationOrgName(args.organizationName);
  if (organizationName) {
    const organisation = await Organisation.findOneAndUpdate(
      { organization_name: organizationName },
      {
        $setOnInsert: {
          organization_name: organizationName,
          companyLinkedin: args.companyLinkedIn || null,
          organizationProfiles: [
            {
              profileId: randomUUID(),
              organization_name: organizationName,
              companyLinkedin: args.companyLinkedIn || null,
            },
          ],
        },
      },
      { upsert: true, new: true }
    ).orFail();
    await ensureOrganisationSlug(organisation._id);
    return organisation;
  }
  // No company name yet: leave the field out (not null) so the unique name
  // index skips it; many accounts can start without a company name.
  const organisation = new Organisation({
    companyLinkedin: args.companyLinkedIn || null,
    organizationProfiles: [
      {
        profileId: randomUUID(),
        organization_name: organizationName,
        companyLinkedin: args.companyLinkedIn || null,
      },
    ],
  });
  await organisation.save();
  await ensureOrganisationSlug(organisation._id);
  return organisation;
}

export async function resolveBaseName(
  addedBy?: string | mongoose.Types.ObjectId,
  organisationId?: string | mongoose.Types.ObjectId
): Promise<string> {
  if (addedBy) {
    const userHr = await UserHr.findOne(
      { userId: addedBy },
      "firstName organisationId"
    ).lean();
    if (userHr?.firstName) {
      return userHr.firstName;
    }
    if (userHr?.organisationId) {
      const organisation = await findOrganisationLeanById(
        userHr.organisationId,
        "organization_name"
      );
      if (organisation?.organization_name) {
        return organisation.organization_name;
      }
    }
  }

  if (organisationId) {
    const organisation = await findOrganisationLeanById(
      organisationId,
      "organization_name"
    );
    if (organisation?.organization_name) {
      return organisation.organization_name;
    }
  }

  return "JOB";
}
