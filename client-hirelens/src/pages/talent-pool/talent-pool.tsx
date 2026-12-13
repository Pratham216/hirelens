import { TalentCandidateHistoryModal } from "@/components/data-display/talent-candidate-history-modal";
import { TalentPoolCandidatesPanel } from "@/components/data-display/talent-pool-candidates-panel";
import { TalentPoolToolbar } from "@/components/forms/talent-pool-toolbar";
import { PageShell } from "@/components/layout/stage-dashboard-shell";
import { TalentPoolHeader } from "@/components/navigation/talent-pool-header";
import { ResumePreviewModal } from "@/components/overlays/resume-preview-modal";
import { useTalentPool } from "@/hooks/list/use-talent-pool";

export default function TalentPool() {
  const pool = useTalentPool();

  return (
    <PageShell>
      <TalentPoolHeader
        isExporting={pool.isExporting}
        onExportAll={pool.handleExportAll}
        onExportSelected={pool.handleExportSelected}
        onToggleShowOnlyFavorites={() =>
          pool.setShowOnlyFavorites(!pool.showOnlyFavorites)
        }
        selectedCount={pool.selectedCount}
        showOnlyFavorites={pool.showOnlyFavorites}
        totalCount={pool.matchedCount}
      />

      <TalentPoolToolbar
        onSearchTermChange={pool.setSearchTerm}
        onSourcingFilterChange={pool.setSourcingFilter}
        searchTerm={pool.searchTerm}
        sourcingFilter={pool.sourcingFilter}
        sourcingOptions={pool.sourcingOptions}
      />

      <TalentPoolCandidatesPanel
        candidates={pool.candidates}
        isLoading={pool.isListLoading}
        limit={pool.limit}
        loadingMessage={pool.listLoadingMessage}
        matchedCount={pool.matchedCount}
        onPreviewResume={pool.handlePreviewResume}
        onRowClick={pool.handleRowClick}
        onToggleFavorite={pool.handleToggleFavorite}
        page={pool.page}
        selection={pool.selection}
        setLimit={pool.setLimit}
        setPage={pool.setPage}
        showOnlyFavorites={pool.showOnlyFavorites}
        totalPages={pool.totalPages}
      />

      {pool.historyCandidate ? (
        <TalentCandidateHistoryModal
          candidate={pool.historyCandidate}
          onBackdropClick={pool.handleHistoryBackdropClick}
          onClose={pool.closeHistory}
          onJobApplicationClick={pool.handleJobApplicationClick}
          onKeyDown={pool.handleHistoryKeyDown}
        />
      ) : null}

      {pool.previewResume ? (
        <ResumePreviewModal
          onBackdropClick={pool.handleCloseResume}
          onClose={pool.handleCloseResume}
          onKeyDown={pool.handleCloseResume}
          resume={pool.previewResume}
        />
      ) : null}
    </PageShell>
  );
}
