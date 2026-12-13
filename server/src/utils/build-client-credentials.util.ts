import type { Types } from "mongoose";
import {
  buildAgencySlug,
  buildLegacyAgencySlug,
} from "./build-agency-slug.util";
import { companySlugFor } from "./company-slug.util";

export function clientPasswordCandidates(
  email: string,
  companyNames: Array<string | null | undefined>
): string[] {
  const agencyPart = (email.split("@")[0] || "").trim().toLowerCase();
  if (!agencyPart) {
    return [];
  }
  const companyParts = companyNames.flatMap((name) => [
    buildAgencySlug(name),
    buildLegacyAgencySlug(name),
  ]);
  return [
    ...new Set(
      companyParts.filter(Boolean).map((company) => `${company}@${agencyPart}`)
    ),
  ];
}

export interface ResolvedClientProfile {
  profileName: string;
  profileIndex: number | null;
  profileId: string | null;
  website: string | null;
  companySlug: string;
}

export const extractDomain = (
  website: string | null | undefined,
  orgName: string
): string => {
  if (!website) {
    const cleaned = orgName.toLowerCase().replace(/[^a-z0-9]/g, "");
    return `${cleaned}.com`;
  }
  let domain = website.trim().toLowerCase();
  if (domain.startsWith("http://")) {
    domain = domain.slice(7);
  }
  if (domain.startsWith("https://")) {
    domain = domain.slice(8);
  }
  if (domain.startsWith("www.")) {
    domain = domain.slice(4);
  }
  const slashIndex = domain.indexOf("/");
  if (slashIndex !== -1) {
    domain = domain.slice(0, slashIndex);
  }
  const colonIndex = domain.indexOf(":");
  if (colonIndex !== -1) {
    domain = domain.slice(0, colonIndex);
  }
  return domain || `${orgName.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`;
};

export function resolveJobClientProfile(
  job: {
    organizationProfileId?: string | null;
    organizationProfileIndex?: unknown;
    organizationProfileName?: unknown;
  },
  organisation: {
    organization_name?: string | null | undefined;
    website?: string | null;
    organizationProfiles?: Array<{
      organization_name?: string | null;
      profileId?: string | null;
      website?: string | null;
      portalSlug?: string | null;
    }>;
  }
): ResolvedClientProfile {
  const profiles = organisation.organizationProfiles || [];
  const savedName =
    typeof job.organizationProfileName === "string"
      ? job.organizationProfileName.trim()
      : "";
  const targetName = savedName || organisation.organization_name?.trim() || "";
  const candidates = job.organizationProfileId
    ? profiles.filter(
        (profile) => profile.profileId === job.organizationProfileId
      )
    : profiles.filter(
        (profile) =>
          profile.organization_name?.trim().toLowerCase() ===
          targetName.toLowerCase()
      );
  if (candidates.length !== 1) {
    return {
      profileName: "",
      profileIndex: null,
      profileId: null,
      website: null,
      companySlug: "",
    };
  }
  const profile = candidates[0];
  return {
    profileName: profile.organization_name?.trim() || "",
    profileIndex: profiles.indexOf(profile),
    profileId: profile.profileId || null,
    website: profile.website || null,
    companySlug: companySlugFor(profile),
  };
}

export function buildClientCredentials(
  agencySlugOrName: string,
  companyName: string,
  website: string | null,
  companySlugOverride?: string
): {
  email: string;
  password: string;
  agencySlug: string;
  companySlug: string;
} {
  const agencySlug = buildAgencySlug(agencySlugOrName);
  const companySlug = companySlugOverride || buildAgencySlug(companyName);
  const domain = extractDomain(website, companyName);
  const email = `${agencySlug}@${domain}`;
  const password = `${companySlug}@${agencySlug}`;
  return { email, password, agencySlug, companySlug };
}

export function buildCredentialsForJob(
  organisation: {
    _id: Types.ObjectId;
    organization_name?: string | null | undefined;
    slug?: string | null | undefined;
    website?: string | null;
    organizationProfiles?: Array<{
      organization_name?: string | null;
      profileId?: string | null;
      website?: string | null;
      portalSlug?: string | null;
    }>;
  },
  job: {
    added_by?: Types.ObjectId | string | null;
    organisationId?: Types.ObjectId | string | null;
    organizationProfileId?: string | null;
    organizationProfileIndex?: unknown;
    organizationProfileName?: unknown;
  }
): {
  agencyName: string;
  agencySlug: string;
  profileName: string;
  companySlug: string;
  profileIndex: number | null;
  profileId: string | null;
  email: string;
  password: string;
} | null {
  const orgSlug = buildAgencySlug(
    typeof organisation.slug === "string" ? organisation.slug : null
  );
  if (!orgSlug) {
    return null;
  }

  const {
    profileName,
    profileIndex,
    profileId,
    website,
    companySlug: slug,
  } = resolveJobClientProfile(job, organisation);
  const { email, password, agencySlug, companySlug } = buildClientCredentials(
    orgSlug,
    profileName,
    website,
    slug
  );

  if (!(agencySlug && companySlug)) {
    return null;
  }

  return {
    agencyName: organisation.organization_name || agencySlug,
    agencySlug,
    profileName,
    companySlug,
    profileIndex,
    profileId,
    email,
    password,
  };
}
