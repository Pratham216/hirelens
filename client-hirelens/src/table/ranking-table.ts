import type {
  PaginationState,
  RowSelectionState,
  SortingState,
  Updater,
} from "@tanstack/react-table";
import type { AllFilters, Candidate, TableRow } from "@/types/candidate";
import type { JobDetails } from "@/types/job";

export interface RankingTableProps {
  rows: TableRow[];
  allCandidates: Candidate[];
  filters: AllFilters;
  tableTitle?: string;
  handleHiringStageChange: (
    candidateUserId: string,
    newStage: string,
    reasons?: string[]
  ) => Promise<void>;
  openCandidateProfile: (candidateId: string) => void;
  jobDetails: JobDetails | null;
  isDrawerOpen?: boolean;

  pagination: PaginationState;
  setPagination: (updater: Updater<PaginationState>) => void;
  sorting: SortingState;
  setSorting: (updater: Updater<SortingState>) => void;
  pageCount: number;
  totalFilteredCount: number;
  loading?: boolean;
  rowSelection?: RowSelectionState;
  setRowSelection?: (updater: Updater<RowSelectionState>) => void;
  showOnlyFavorites?: boolean;
}
