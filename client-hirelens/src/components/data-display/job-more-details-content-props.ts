import type { PaginationState, SortingState } from "@tanstack/react-table";
import type { FetchJobsForImport } from "@/hooks/flow/use-import-job-loader";
import type { useHiringStageMutation } from "@/hooks/mutation/hiring-stage-mutations";
import type { useJobStatusMutation } from "@/hooks/mutation/job-mutations-helpers";
import type { AllFilters } from "@/types/candidate";
import type { JobDetails } from "@/types/job";
import type {
  JobDataResult,
} from "@/types/job-more-details";
export interface JobMoreDetailsContentProps {
  applyFilters: (filters: Partial<AllFilters>) => void;
  fetchJobs: FetchJobsForImport;
  filters: AllFilters;
  hiringStageMutation: ReturnType<typeof useHiringStageMutation>;
  isClient: boolean;
  isPlaceholderData: boolean;
  jobData: JobDataResult;
  jobId: string | undefined;
  jobStatusMutation: ReturnType<typeof useJobStatusMutation>;
  pagination: PaginationState;
  refetchJobData: () => Promise<unknown>;
  resetFilters: (jobDetails: JobDetails) => void;
  selectedCandidateId: string | null;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
  setSelectedCandidateId: (id: string | null) => void;
  setShowOnlyFavorites: React.Dispatch<React.SetStateAction<boolean>>;
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
  showOnlyFavorites: boolean;
  sorting: SortingState;
}
