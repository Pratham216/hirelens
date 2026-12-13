export interface HrInfoInput {
  _id: unknown;
  email?: string;
}

export interface HrProfileInput {
  firstName: string;
  lastName: string;
  role?: string;
  clientProfileName?: string | null;
  clientCompanySlug?: string | null;
  organisationId?: {
    organization_name?: string;
    slug?: string;
    isSubscribed?: boolean;
  } | null;
}

export function buildHrUserInfoPayload(
  user: HrInfoInput,
  userHr: HrProfileInput,
  jdsUploaded: number
) {
  const organisation = userHr.organisationId ?? null;
  const clientProfileName = userHr.clientProfileName?.trim() || null;

  const displayOrganization =
    userHr.role === "client" && clientProfileName
      ? clientProfileName
      : organisation?.organization_name;
  return {
    username: user.email?.split("@")[0] ?? "",
    email: user.email,
    org: displayOrganization,
    userInitials: userHr.firstName.charAt(0) + userHr.lastName.charAt(0),
    id: user._id,
    organization: displayOrganization,
    clientProfileName,
    clientCompanySlug:
      userHr.role === "client" ? userHr.clientCompanySlug || null : null,
    clientAgencySlug:
      userHr.role === "client" ? organisation?.slug?.trim() || null : null,
    name: `${userHr.firstName} ${userHr.lastName}`,
    role: userHr.role || "recruiter",
    isSubscribed: organisation?.isSubscribed ?? false,
    jdsUploaded,
  };
}

export function summarizeOrganisation(orgRef: unknown): {
  organization_name?: string;
  slug?: string;
  isSubscribed?: boolean;
} | null {
  if (
    !(orgRef && typeof orgRef === "object" && "organization_name" in orgRef)
  ) {
    return null;
  }
  return {
    organization_name:
      typeof orgRef.organization_name === "string"
        ? orgRef.organization_name
        : undefined,
    slug:
      "slug" in orgRef && typeof orgRef.slug === "string"
        ? orgRef.slug
        : undefined,
    isSubscribed:
      "isSubscribed" in orgRef && typeof orgRef.isSubscribed === "boolean"
        ? orgRef.isSubscribed
        : undefined,
  };
}
