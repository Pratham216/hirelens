export function resolveJobLocation(jobDetails: {
  job_location?: unknown;
  jobLocation?: unknown;
}): string {
  const { job_location, jobLocation } = jobDetails;
  if (typeof job_location === "string" && job_location) {
    return job_location;
  }
  if (typeof jobLocation === "string" && jobLocation) {
    return jobLocation;
  }
  return "";
}

export function parseLocationList(location: string): string[] {
  return location
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

export function formatLocationList(location?: string): string {
  if (!location) {
    return "";
  }
  return parseLocationList(location).join(", ");
}

export function extractImportJobLocations(
  allJobs: Array<{ job_location?: string | null }>
): string[] {
  const set = new Set<string>();
  for (const job of allJobs) {
    if (job.job_location) {
      for (const part of parseLocationList(job.job_location)) {
        set.add(part);
      }
    }
  }
  return Array.from(set).sort();
}

