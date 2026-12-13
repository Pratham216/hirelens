import { HIRING_STAGES } from "@hirelens/contracts/hiring-stages";
import type { RowSelectionState, SortingState } from "@tanstack/react-table";
import type { Dispatch, SetStateAction } from "react";
import { useCallback, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useTimeout } from "usehooks-ts";
import { useIsCandidateFavorite } from "@/hooks/flow/use-favorites";
import { useDataTablePagination } from "@/hooks/table/use-table-pagination";
import type { Candidate } from "@/types/candidate";
import type { JobDetails } from "@/types/job";
import { filterClientKanbanCandidates } from "@/utils/map/kanban";
import { createTableRows } from "@/utils/map/table-columns-layout";
import type { useHiringStageMutation } from "../mutation/hiring-stage-mutations";
import type { useJobStatusMutation } from "../mutation/job-mutations-helpers";
export interface UseJobDetailsActionsParams {
  allCandidates: Candidate[];
  hiringStageMutation: ReturnType<typeof useHiringStageMutation>;
  jobStatusMutation: ReturnType<typeof useJobStatusMutation>;
  refetchJobData: () => void;
}

export function useJobDetailsActions({
  allCandidates,
  hiringStageMutation,
  jobStatusMutation,
  refetchJobData,
}: UseJobDetailsActionsParams) {
  const handleHiringStageChange = useCallback(
    async (
      candidateUserId: string,
      newStage: string,
      reasons: string[] = []
    ): Promise<void> => {
      const candidate = allCandidates.find((c) => c._id === candidateUserId);

      const oldStage = candidate?.stage || "";

      const isRejectOrQuit = (stage: string) =>
        stage === HIRING_STAGES.REJECTED ||
        stage === HIRING_STAGES.RESUME_REJECT ||
        stage === HIRING_STAGES.CALL_REJECT ||
        stage === HIRING_STAGES.QUIT;

      const shouldClearReasons =
        isRejectOrQuit(oldStage) && !isRejectOrQuit(newStage);
      const newRejectionReasons = shouldClearReasons ? [] : reasons;

      await hiringStageMutation.mutateAsync({
        candidateUserId,
        newStage,
        reasons: newRejectionReasons,
      });
    },
    [allCandidates, hiringStageMutation]
  );

  const handleJobStatusChange = useCallback(
    async (newStatus: string): Promise<void> => {
      await jobStatusMutation.mutateAsync(newStatus);
    },
    [jobStatusMutation]
  );

  const fetchJobDetails = useCallback(async () => {
    await refetchJobData();
  }, [refetchJobData]);

  return {
    handleHiringStageChange,
    handleJobStatusChange,
    fetchJobDetails,
  };
}

const CLIENT_KANBAN_PAGE_SIZE = 500;

export function useJobDetailsPagination(isClient?: boolean) {
  const [pagination, setPagination] = useDataTablePagination({
    initialFromUrl: true,
  });

  const effectivePagination = useMemo(
    () =>
      isClient
        ? { pageIndex: 0, pageSize: CLIENT_KANBAN_PAGE_SIZE }
        : pagination,
    [isClient, pagination]
  );

  // Newest applicants first. HireLens never orders candidates by AI score
  // unless HR chooses to sort by that column (decision support only).
  const [sorting, setSorting] = useState<SortingState>([
    { id: "DateApplied", desc: true },
  ]);

  return {
    pagination,
    setPagination,
    effectivePagination,
    sorting,
    setSorting,
  };
}

export function useJobMoreDetailsUiState(
  allCandidates: Candidate[],
  jobDetails: JobDetails | null,
  isClient: boolean,
  favoritesToggle: {
    showOnlyFavorites: boolean;
    setShowOnlyFavorites: Dispatch<SetStateAction<boolean>>;
  }
) {
  const location = useLocation();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [uploadDialogInitialFiles, setUploadDialogInitialFiles] = useState<
    File[]
  >([]);
  const { showOnlyFavorites, setShowOnlyFavorites } = favoritesToggle;

  const isCandidateFavorite = useIsCandidateFavorite();

  const handleOpenUploadDialog = useCallback((files?: File[]) => {
    if (files && files.length > 0) {
      setUploadDialogInitialFiles(files);
    }
    setIsUploadDialogOpen(true);
  }, []);

  const handleCloseUploadDialog = useCallback(() => {
    setIsUploadDialogOpen(false);
    setUploadDialogInitialFiles([]);
  }, []);

  const shouldAutoOpenUpload =
    new URLSearchParams(location.search).get("openUpload") === "true";

  useTimeout(
    () => {
      setIsUploadDialogOpen(true);
    },
    shouldAutoOpenUpload ? 500 : null
  );

  const selectedCandidateIds = useMemo(
    () => Object.keys(rowSelection).filter((key) => rowSelection[key]),
    [rowSelection]
  );

  const filteredCandidatesForTable = useMemo(() => {
    if (!showOnlyFavorites) {
      return allCandidates;
    }
    return allCandidates.filter((c) => isCandidateFavorite(c));
  }, [allCandidates, showOnlyFavorites, isCandidateFavorite]);

  const clientKanbanCandidates = useMemo(() => {
    if (!isClient) {
      return filteredCandidatesForTable;
    }
    return filterClientKanbanCandidates(filteredCandidatesForTable);
  }, [isClient, filteredCandidatesForTable]);

  const rows = useMemo(
    () => createTableRows(filteredCandidatesForTable, jobDetails),
    [filteredCandidatesForTable, jobDetails]
  );

  return {
    isDrawerOpen,
    setIsDrawerOpen,
    rowSelection,
    setRowSelection,
    selectedCandidateIds,
    isUploadDialogOpen,
    uploadDialogInitialFiles,
    showOnlyFavorites,
    setShowOnlyFavorites,
    handleOpenUploadDialog,
    handleCloseUploadDialog,
    filteredCandidatesForTable,
    clientKanbanCandidates,
    rows,
  };
}
