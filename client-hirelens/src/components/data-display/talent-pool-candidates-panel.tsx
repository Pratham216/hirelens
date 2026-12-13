import type React from "react";
import {
  CandidatesTable,
  type CandidatesTableSelection,
} from "@/components/data-display/candidates-table";
import { TalentPoolPagination } from "@/components/navigation/pagination";
import { SkeletonList } from "@/components/primitives/ui-kit";
import type { TalentPoolCandidateItem } from "@/types/talent-pool/talent-pool-search.types";

export interface TalentPoolCandidatesPanelProps {
  isLoading: boolean;
  loadingMessage: string;
  candidates: TalentPoolCandidateItem[];
  onToggleFavorite: (
    candidate: TalentPoolCandidateItem,
    e?: React.MouseEvent
  ) => void;
  onRowClick: (candidate: TalentPoolCandidateItem) => void;
  onPreviewResume: (candidate: TalentPoolCandidateItem) => void;
  matchedCount: number;
  page: number;
  limit: number;
  totalPages: number;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  showOnlyFavorites: boolean;
  selection?: CandidatesTableSelection;
}

export function TalentPoolCandidatesPanel({
  isLoading,
  loadingMessage,
  candidates,
  onToggleFavorite,
  onRowClick,
  onPreviewResume,
  matchedCount,
  page,
  limit,
  totalPages,
  setPage,
  setLimit,
  showOnlyFavorites,
  selection,
}: TalentPoolCandidatesPanelProps) {
  return (
    <div className="space-y-4">
      {isLoading ? (
        <SkeletonList density="table" message={loadingMessage} rows={5} />
      ) : (
        <CandidatesTable
          candidates={candidates}
          emptyMessage="No candidates found matching criteria."
          onPreviewResume={onPreviewResume}
          onRowClick={onRowClick}
          onToggleFavorite={onToggleFavorite}
          selection={selection}
        />
      )}

      <TalentPoolPagination
        filteredCount={matchedCount}
        limit={limit}
        page={page}
        setLimit={setLimit}
        setPage={setPage}
        showOnlyFavorites={showOnlyFavorites}
        total={matchedCount}
        totalPages={totalPages}
      />
    </div>
  );
}
