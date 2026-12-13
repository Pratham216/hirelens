import {
  getActiveJobLocations,
  getJobFilterCounts,
} from "@queries/jobs-reads-filter-counts.queries";

export async function getActiveJobLocationsFlow(): Promise<
  Awaited<ReturnType<typeof getActiveJobLocations>>
> {
  return await getActiveJobLocations();
}

export async function getJobFilterCountsFlow(): Promise<
  Awaited<ReturnType<typeof getJobFilterCounts>>
> {
  return await getJobFilterCounts();
}
