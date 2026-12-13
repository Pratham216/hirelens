import { checkDuplicateApplication, setJobSalaryVisibility } from "@queries/job-application-submission.queries";
import { findJobWithOrgById } from "@queries/job-description.queries";

export async function checkDuplicateApplicationFlow(
  ...args: Parameters<typeof checkDuplicateApplication>
): Promise<Awaited<ReturnType<typeof checkDuplicateApplication>>> {
  return await checkDuplicateApplication(...args);
}

export async function setJobSalaryVisibilityFlow(
  ...args: Parameters<typeof setJobSalaryVisibility>
): Promise<NonNullable<Awaited<ReturnType<typeof setJobSalaryVisibility>>>> {
  return await setJobSalaryVisibility(...args).orFail();
}

export async function getJobWithOrgFlow(
  ...args: Parameters<typeof findJobWithOrgById>
): Promise<NonNullable<Awaited<ReturnType<typeof findJobWithOrgById>>>> {
  return await findJobWithOrgById(...args).orFail();
}
