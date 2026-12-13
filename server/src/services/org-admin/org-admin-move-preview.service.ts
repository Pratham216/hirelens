import {
  countApplicationsByJobIds,
  findJobsByAuthorId,
} from "@queries/org-admin.queries";
import { findOrganisationLeanById } from "@queries/organisation.queries";
import { findUserLeanById } from "@queries/user.queries";
import { findUserHrByUserId } from "@queries/user-hr.queries";
import { planCompanyMove } from "./company-move-plan.util";

export async function previewUserMove(
  userId: string,
  targetOrganisationId: string,
  moveJobs: boolean
) {
  const hr = await findUserHrByUserId(userId);
  if (!hr) {
    return null;
  }
  const [user, currentOrg, targetOrg] = await Promise.all([
    findUserLeanById(hr.userId, "_id email"),
    hr.organisationId
      ? findOrganisationLeanById(
          hr.organisationId,
          "organization_name organizationProfiles"
        )
      : null,
    findOrganisationLeanById(
      targetOrganisationId,
      "organization_name organizationProfiles"
    ),
  ]);
  if (!targetOrg) {
    return null;
  }
  const jobs = moveJobs ? await findJobsByAuthorId(hr.userId) : [];
  const jobSources = await Promise.all(
    jobs.map((job) =>
      String(job.organisationId) === String(hr.organisationId)
        ? Promise.resolve(currentOrg)
        : findOrganisationLeanById(
            job.organisationId,
            "organization_name organizationProfiles"
          )
    )
  );
  const applications = moveJobs
    ? await countApplicationsByJobIds(jobs.map((job) => job._id))
    : 0;
  return {
    userId: String(hr.userId),
    email: (user as { email?: string } | null)?.email ?? null,
    name: `${hr.firstName ?? ""} ${hr.lastName ?? ""}`.trim(),
    role: hr.role,
    fromOrganisationId: hr.organisationId ? String(hr.organisationId) : null,
    clientCompany:
      hr.role === "client" && currentOrg
        ? planCompanyMove(currentOrg, targetOrg, {
            profileId: hr.clientProfileId,
            profileName: hr.clientProfileName,
          })
        : null,
    fromOrganisationName:
      (currentOrg as { organization_name?: string } | null)
        ?.organization_name ?? null,
    toOrganisationId: String(targetOrg._id),
    toOrganisationName:
      (targetOrg as { organization_name?: string }).organization_name ?? null,
    moveJobs,
    jobs: jobs.map((job, index) => ({
      _id: String(job._id),
      job_title: (job as { job_title?: string }).job_title ?? null,
      company: jobSources[index]
        ? planCompanyMove(jobSources[index], targetOrg, {
            profileId: job.organizationProfileId,
            profileName: job.organizationProfileName,
          })
        : null,
    })),
    jobsCount: jobs.length,
    applicationsCount: applications,
  };
}
