import { deleteUnreferencedCompanyProfile } from "@queries/delete-company-profile.queries";
import { findDashboardAnalytics, findHrDashboardData, findHrOrganisationSnapshot, findHrProfileContext } from "@queries/hr-profile.queries";

export async function deleteCompanyProfileFlow(
  orgId: string,
  index: number,
  profileId?: string
) {
  return await deleteUnreferencedCompanyProfile(orgId, index, profileId);
}

export async function getDashboardAnalyticsFlow(
  userId: string
): Promise<Awaited<ReturnType<typeof findDashboardAnalytics>>> {
  return await findDashboardAnalytics(userId);
}

export async function getHrDashboardDataFlow(
  userId: string
): Promise<Awaited<ReturnType<typeof findHrDashboardData>>> {
  return await findHrDashboardData(userId);
}

export async function getHrProfileContextFlow(
  userId: string
): Promise<Awaited<ReturnType<typeof findHrProfileContext>>> {
  return await findHrProfileContext(userId);
}

export async function getHrOrganisationSnapshotFlow(
  ...args: Parameters<typeof findHrOrganisationSnapshot>
): Promise<Awaited<ReturnType<typeof findHrOrganisationSnapshot>>> {
  return await findHrOrganisationSnapshot(...args);
}
