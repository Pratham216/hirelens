import type { OrganisationData } from "../types/organisation-data.type";
import { selectOrganisationProfile } from "../utils/select-organisation-profile.util";
import { countDocumentsJobApplications } from "./job-application.queries";
import { findJobLeanById } from "./job-description.queries";
import { findOrganisationLeanById } from "./organisation.queries";
import { findUserHrWithOrgByUserId } from "./user-hr.queries";

export interface Scenario {
  ScenarioId?: string;
  SessionId?: unknown[];
  CompanyLogo?: string;
  jobId?: unknown;
  [key: string]: unknown;
}

const fetchOrganisationForJob = async (args: {
  hrUserId?: unknown;
  organisationId?: unknown;
}): Promise<OrganisationData | null> => {
  if (args.organisationId) {
    return findOrganisationLeanById(
      args.organisationId
    ).lean<OrganisationData | null>();
  }
  if (args.hrUserId) {
    const userHr = await findUserHrWithOrgByUserId(args.hrUserId).lean<{
      organisationId?: OrganisationData | null;
    }>();
    if (userHr?.organisationId) {
      return userHr.organisationId;
    }
  }
  return null;
};

export interface CompanyRecord {
  jobCode: string | null | undefined;
  viewCount: number;
  organisationProfile: OrganisationData | null;
  totalApplications: number;
}

export async function findCompanyRecord(jobId: string): Promise<CompanyRecord> {
  const job = await findJobLeanById(jobId).orFail();

  const organisation = await fetchOrganisationForJob({
    hrUserId: job.added_by,
    organisationId: job.organisationId,
  });

  const totalApplications = await countDocumentsJobApplications({
    jobId,
  });

  if (!organisation) {
    return {
      jobCode: job.job_code,
      viewCount: job.view_count || 0,
      organisationProfile: null,
      totalApplications,
    };
  }

  const profileIndex =
    typeof job.organizationProfileIndex === "number"
      ? job.organizationProfileIndex
      : 0;

  return {
    jobCode: job.job_code,
    viewCount: job.view_count || 0,
    organisationProfile: selectOrganisationProfile(
      organisation,
      profileIndex,
      job.organizationProfileId,
      job.organizationProfileName
    ),
    totalApplications,
  };
}

