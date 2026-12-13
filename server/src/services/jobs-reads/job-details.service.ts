import {
  findJobDetails,
  findJobDetailsFacets,
} from "@queries/job-application-job-details.queries";

export async function getJobDetailsFlow(
  input: Parameters<typeof findJobDetails>[0]
): Promise<Awaited<ReturnType<typeof findJobDetails>>> {
  return await findJobDetails(input);
}

export async function getJobDetailsFacetsFlow(
  input: Parameters<typeof findJobDetailsFacets>[0]
): Promise<Awaited<ReturnType<typeof findJobDetailsFacets>>> {
  return await findJobDetailsFacets(input);
}
