import type { PaginationState } from "@tanstack/react-table";
import { useCallback, useState } from "react";
import type { Candidate } from "@/types/candidate";

export interface UseCandidatePageSteppingParams {
  isClient: boolean;
  allCandidates: Candidate[];
  navigationCandidates: Candidate[];
  currentCandidateIndex: number;
  setSelectedCandidateId: (id: string | null) => void;
  pagination: PaginationState;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
  pageCount: number;
}

export function useCandidatePageStepping({
  isClient,
  navigationCandidates,
  currentCandidateIndex,
  setSelectedCandidateId,
  pagination,
  setPagination,
  pageCount,
}: UseCandidatePageSteppingParams) {
  const [pendingPageTurn, setPendingPageTurn] = useState<{
    direction: "next" | "prev";
    pageIndex: number;
  } | null>(null);

  const handlePreviousCandidate = useCallback(() => {
    if (currentCandidateIndex > 0) {
      const newIndex = currentCandidateIndex - 1;
      setSelectedCandidateId(navigationCandidates[newIndex]._id);
      return;
    }

    if (isClient) {
      return;
    }

    const pageIndex = pagination?.pageIndex ?? 0;
    if (pageIndex > 0) {
      setPendingPageTurn({ direction: "prev", pageIndex: pageIndex - 1 });
      setPagination((prev) => ({
        ...prev,
        pageIndex: pageIndex - 1,
      }));
    }
  }, [
    currentCandidateIndex,
    navigationCandidates,
    isClient,
    pagination?.pageIndex,
    setPagination,
    setSelectedCandidateId,
  ]);

  const handleNextCandidate = useCallback(() => {
    if (currentCandidateIndex === -1) {
      if (navigationCandidates.length > 0) {
        setSelectedCandidateId(navigationCandidates[0]._id);
        return;
      }
    } else if (currentCandidateIndex < navigationCandidates.length - 1) {
      const newIndex = currentCandidateIndex + 1;
      setSelectedCandidateId(navigationCandidates[newIndex]._id);
      return;
    }

    if (isClient) {
      setSelectedCandidateId(null);
      return;
    }

    const pageIndex = pagination?.pageIndex ?? 0;
    const nextPageIndex = pageIndex + 1;
    if (nextPageIndex < pageCount) {
      setPendingPageTurn({ direction: "next", pageIndex: nextPageIndex });
      setPagination((prev) => ({
        ...prev,
        pageIndex: nextPageIndex,
      }));
    } else {
      setSelectedCandidateId(null);
    }
  }, [
    currentCandidateIndex,
    navigationCandidates,
    isClient,
    pagination?.pageIndex,
    pageCount,
    setPagination,
    setSelectedCandidateId,
  ]);

  const acknowledgePageTurn = useCallback(() => {
    setPendingPageTurn(null);
  }, []);

  return {
    handlePreviousCandidate,
    handleNextCandidate,
    pendingPageTurn,
    acknowledgePageTurn,
  };
}

export interface PendingPageTurn {
  direction: "next" | "prev";
  pageIndex: number;
}

export interface ResolvePendingPageTurnParams {
  pendingPageTurn: PendingPageTurn | null;
  acknowledgePageTurn: () => void;
  setSelectedCandidateId: (id: string | null) => void;
  pageIndex: number;
  isListSettled: boolean;
  allCandidates: Candidate[];
}

export function resolvePendingPageTurn({
  pendingPageTurn,
  acknowledgePageTurn,
  setSelectedCandidateId,
  pageIndex,
  isListSettled,
  allCandidates,
}: ResolvePendingPageTurnParams): void {
  if (!(pendingPageTurn && isListSettled)) {
    return;
  }
  if (pageIndex !== pendingPageTurn.pageIndex || allCandidates.length === 0) {
    acknowledgePageTurn();
    return;
  }
  const resolvedId =
    pendingPageTurn.direction === "next"
      ? allCandidates[0]?._id
      : allCandidates.at(-1)?._id;
  if (!resolvedId) {
    acknowledgePageTurn();
    return;
  }
  (async () => {
    await Promise.resolve();
    acknowledgePageTurn();
    setSelectedCandidateId(resolvedId);
  })();
}
