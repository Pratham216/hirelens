import type { JobForImport } from "@/types/job-more-details";
import { getEmptyJobsText } from "@/utils/filter/job-match-jobs";

import { JobList } from "./import-dialog-job-list";

export interface ImportJobListContentProps {
  isLoadingJobs: boolean;
  jobs: JobForImport[];
  search: string;
  locationFilter: string[];
  companyFilter: string[];
  sourcingFilter: string[];
  selectedJobIds: string[];
  onJobSelect: (jobId: string) => void;
}

export function ImportJobListContent({
  isLoadingJobs,
  jobs,
  search,
  locationFilter,
  companyFilter,
  sourcingFilter,
  selectedJobIds,
  onJobSelect,
}: ImportJobListContentProps) {
  if (isLoadingJobs) {
    return (
      <div className="flex flex-col items-center gap-2 py-10">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        <p className="text-fg-muted text-sm">Loading jobs...</p>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="py-10 text-center">
        <p className="text-fg-muted text-sm">
          {getEmptyJobsText(
            search,
            locationFilter,
            companyFilter,
            sourcingFilter
          )}
        </p>
      </div>
    );
  }

  return (
    <JobList
      jobs={jobs}
      onJobSelect={onJobSelect}
      selectedJobIds={selectedJobIds}
    />
  );
}
