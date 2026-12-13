import { findOrganisationLeanById } from "@queries/organisation.queries";
import { StatusCodes } from "../../constants/status-codes";
import { httpError } from "../../utils/http-error.util";
import { enrichCompanyProfile } from "./enrich-company-profile.util";

export function resolveEnrichmentLinkedIn(
  companyLinkedIn: unknown,
  fallbackLinkedIn: unknown
): string {
  const target =
    typeof companyLinkedIn === "string" && companyLinkedIn
      ? companyLinkedIn
      : fallbackLinkedIn;
  return target as string;
}

export async function enrichHrCompanyProfile(
  organisationId: string,
  targetLinkedIn: string,
  profileIndex: number
): Promise<void> {
  await findOrganisationLeanById(organisationId).orFail();
  if (!targetLinkedIn) {
    return Promise.reject(
      httpError(
        "A company LinkedIn URL is required for enrichment.",
        StatusCodes.BAD_REQUEST
      )
    );
  }
  await enrichCompanyProfile(organisationId, targetLinkedIn, profileIndex);
}
