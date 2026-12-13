import type {
  PaginationState,
  RowSelectionState,
  SortingState,
} from "@tanstack/react-table";
import type React from "react";
import type { FetchJobsForImport } from "@/hooks/flow/use-import-job-loader";
import type {
  AllFilters,
  Candidate,
  HiringStageCounts,
  TableRow,
} from "@/types/candidate";
import type { JobDetails } from "@/types/job";
import type { UploadDialogUploadFilesArgs } from "../overlays/upload-dialog-modal";
export interface StageCountsForCurrentView {
  all: number;
  shortlisted: number;
  didNotPick: number;
  rejected: number;
  quit: number;
}

export interface JobMoreDetailsLayoutProps {
  allCandidates: Candidate[];
  applyFilters: (filters: Partial<AllFilters>) => void;
  candidateTypeCounts: Record<string, number>;
  clientKanbanCandidates: Candidate[];
  closeCandidateProfile: () => void;
  currentCandidateIndex: number;
  displayedCandidateCount: number;
  fetchJobDetails: () => Promise<void>;
  filteredCandidatesForTable: Candidate[];
  filters: AllFilters;
  filtersApplied: boolean;
  globalCandidatePosition: number;
  handleCloseUploadDialog: () => void;
  handleClientColumnActionComplete: (params: {
    actedOnCandidateId: string;
    sourceColumnOrderedIds: string[];
  }) => void;
  handleHiringStageChange: (
    candidateId: string,
    newStage: string,
    reasons?: string[]
  ) => Promise<void>;
  handleJobStatusChange: (newStatus: string) => Promise<void>;
  handleNextCandidate: () => void;
  handleOpenUploadDialog: (files?: File[]) => void;
  handlePreviousCandidate: () => void;
  hiringStageCounts: HiringStageCounts;
  isClient: boolean;
  isDrawerOpen: boolean;
  isOpen: boolean;
  isPlaceholderData: boolean;
  isUploadDialogOpen: boolean;
  jobDetails: JobDetails | null;
  jobId: string | undefined;
  navigationCandidates: Candidate[];
  openCandidateProfile: (candidateId: string) => void;
  overallCandidateCount: number;
  pageCount: number;
  pagination: PaginationState;
  resetFilters: () => void;
  rowSelection: RowSelectionState;
  rows: TableRow[];
  selectedCandidateId: string | null;
  selectedCandidateIds: string[];
  setIsDrawerOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
  setRowSelection: React.Dispatch<React.SetStateAction<RowSelectionState>>;
  setShowOnlyFavorites: React.Dispatch<React.SetStateAction<boolean>>;
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
  showOnlyFavorites: boolean;
  sorting: SortingState;
  stageCountsForCurrentView: StageCountsForCurrentView;
  totalFilteredCount: number;
  uploadDialogInitialFiles: File[];
  onUploadFiles: (args: UploadDialogUploadFilesArgs) => void;
  fetchJobs: FetchJobsForImport;
}

export interface FiltersSectionSharedProps {
  applyFilters: JobMoreDetailsLayoutProps["applyFilters"];
  candidateTypeCounts: JobMoreDetailsLayoutProps["candidateTypeCounts"];
  filters: AllFilters;
  hiringStageCounts: HiringStageCounts;
  layout: { isClient: boolean; isDrawerOpen: boolean };
  setSorting: JobMoreDetailsLayoutProps["setSorting"];
  sorting: SortingState;
}
