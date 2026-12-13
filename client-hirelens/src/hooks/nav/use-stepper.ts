import type { PaginationState } from "@tanstack/react-table";
import { useCallback, useMemo } from "react";
import type { Candidate } from "@/types/candidate";
import {
  getNavigationCandidatesForClient,
  resolveNextCandidateIdAfterAction,
} from "@/utils/filter/navigation-drawer";
import {
  resolvePendingPageTurn,
  useCandidatePageStepping,
} from "./stepper-page";

interface UseCandidateNavigationParams {
  isClient: boolean;
  allCandidates: Candidate[];
  clientKanbanCandidates: Candidate[];
  selectedCandidateId: string | null;
  setSelectedCandidateId: (id: string | null) => void;
  pagination: PaginationState;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
  pageCount: number;
  isListSettled: boolean;
}

export function useCandidateNavigation({
  isClient,
  allCandidates,
  clientKanbanCandidates,
  selectedCandidateId,
  setSelectedCandidateId,
  pagination,
  setPagination,
  pageCount,
  isListSettled,
}: UseCandidateNavigationParams) {
  const navigationCandidates = useMemo(() => {
    if (!isClient) {
      return allCandidates;
    }
    return getNavigationCandidatesForClient(
      clientKanbanCandidates,
      selectedCandidateId
    );
  }, [isClient, allCandidates, clientKanbanCandidates, selectedCandidateId]);

  const currentCandidateIndex = useMemo(() => {
    if (
      !(selectedCandidateId && navigationCandidates) ||
      navigationCandidates.length === 0
    ) {
      return -1;
    }
    return navigationCandidates.findIndex(
      (candidate) => candidate._id === selectedCandidateId
    );
  }, [selectedCandidateId, navigationCandidates]);

  const globalCandidatePosition = useMemo(() => {
    if (isClient) {
      return currentCandidateIndex >= 0 ? currentCandidateIndex + 1 : 1;
    }
    const pageIndex = pagination?.pageIndex ?? 0;
    const pageSize = pagination?.pageSize ?? 25;
    const cleanIndex = currentCandidateIndex >= 0 ? currentCandidateIndex : 0;
    return pageIndex * pageSize + cleanIndex + 1;
  }, [
    isClient,
    pagination?.pageIndex,
    pagination?.pageSize,
    currentCandidateIndex,
  ]);

  const openCandidateProfile = useCallback(
    (candidateId: string) => {
      setSelectedCandidateId(candidateId);
    },
    [setSelectedCandidateId]
  );

  const closeCandidateProfile = useCallback(() => {
    setSelectedCandidateId(null);
  }, [setSelectedCandidateId]);

  const {
    handlePreviousCandidate,
    handleNextCandidate,
    pendingPageTurn,
    acknowledgePageTurn,
  } = useCandidatePageStepping({
    isClient,
    allCandidates,
    navigationCandidates,
    currentCandidateIndex,
    setSelectedCandidateId,
    pagination,
    setPagination,
    pageCount,
  });

  resolvePendingPageTurn({
    pendingPageTurn,
    acknowledgePageTurn,
    setSelectedCandidateId,
    pageIndex: pagination?.pageIndex ?? 0,
    isListSettled,
    allCandidates,
  });

  const handleClientColumnActionComplete = useCallback(
    (params: {
      actedOnCandidateId: string;
      sourceColumnOrderedIds: string[];
    }) => {
      if (
        !selectedCandidateId ||
        selectedCandidateId !== params.actedOnCandidateId
      ) {
        return;
      }

      const nextId = resolveNextCandidateIdAfterAction({
        orderedIdsInColumn: params.sourceColumnOrderedIds,
        actedOnId: params.actedOnCandidateId,
      });
      if (nextId) {
        setSelectedCandidateId(nextId);
        return;
      }
      setSelectedCandidateId(null);
    },
    [selectedCandidateId, setSelectedCandidateId]
  );

  return {
    navigationCandidates,
    currentCandidateIndex,
    globalCandidatePosition,
    openCandidateProfile,
    closeCandidateProfile,
    handlePreviousCandidate,
    handleNextCandidate,
    handleClientColumnActionComplete,
  };
}
