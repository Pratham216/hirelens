import { useCallback, useMemo, useState } from "react";
import { useDebounceValue } from "usehooks-ts";
import { useTalentPoolFavorites } from "@/hooks/list/use-talent-pool-favorites";
import { useTalentPoolHistory } from "@/hooks/list/use-talent-pool-history";
import { useTalentPoolSelection } from "@/hooks/list/use-talent-pool-selection";
import { useClassicTalentPoolQuery } from "@/hooks/query/use-classic-talent-pool-query";
import { notify } from "@/services/notify";
import { exportClassicTalentPool } from "@/services/talent-pool/export-classic-talent-pool.service";
import type { TalentPoolCandidateItem } from "@/types/talent-pool/talent-pool-search.types";
import { downloadBlob } from "@/utils/file/download";
import { downloadTalentPoolCandidatesCsv } from "@/utils/file/talent-pool-candidates-csv";
import { classicToCandidateItem } from "@/utils/map/talent-pool-classic";
import { ensureAbsoluteUrl } from "@/utils/parse/url";

const SEARCH_DEBOUNCE_MS = 400;
const DEFAULT_PAGE_SIZE = 25;

export function useTalentPool() {
  const [searchTerm, setSearchTermState] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimitState] = useState(DEFAULT_PAGE_SIZE);
  const [sourcingFilter, setSourcingFilterState] = useState<string[]>([]);
  const [showOnlyFavorites, setShowOnlyFavoritesState] = useState(false);
  const [previewResume, setPreviewResume] = useState<{
    url: string;
    name: string;
  } | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const trimmedSearch = searchTerm.trim();
  const [debouncedSearch] = useDebounceValue(trimmedSearch, SEARCH_DEBOUNCE_MS);

  const favorites = useTalentPoolFavorites();
  const history = useTalentPoolHistory();

  const query = useClassicTalentPoolQuery(
    {
      page,
      limit,
      search: debouncedSearch || undefined,
      sourcedBy: sourcingFilter,
      favoritesOnly: showOnlyFavorites,
    },
    true
  );

  const candidates = useMemo(
    () =>
      favorites.withFavoriteFlags(
        (query.data?.candidates ?? []).map(classicToCandidateItem)
      ),
    [query.data?.candidates, favorites.withFavoriteFlags]
  );
  const matchedCount = query.data?.pagination?.totalJobs ?? 0;

  const selectionApi = useTalentPoolSelection({
    scopeKey: [
      debouncedSearch,
      sourcingFilter.join(","),
      page,
      limit,
      String(showOnlyFavorites),
    ].join("|"),
    filteredCandidates: candidates,
  });

  const exportFileName = `Talent_Pool_${new Date().toISOString().split("T")[0]}.csv`;

  const handleExportSelected = useCallback(() => {
    const selected = Array.from(selectionApi.selectedById.values());
    if (selected.length === 0) {
      notify.error("Select at least one candidate to export.");
      return;
    }
    downloadTalentPoolCandidatesCsv(selected, exportFileName);
    notify.success("Selected candidates exported successfully.");
  }, [exportFileName, selectionApi.selectedById]);

  const handleExportAll = useCallback(async () => {
    if (matchedCount <= 0) {
      notify.error("No candidates available to download.");
      return;
    }
    setIsExporting(true);
    try {
      const blob = await exportClassicTalentPool({
        search: debouncedSearch || undefined,
        sourcedBy: sourcingFilter,
      });
      downloadBlob(blob, exportFileName);
      notify.success("Candidates exported successfully.");
    } catch (error) {
      notify.error(
        error instanceof Error ? error.message : "Failed to export candidates."
      );
    } finally {
      setIsExporting(false);
    }
  }, [debouncedSearch, exportFileName, matchedCount, sourcingFilter]);

  const handlePreviewResume = useCallback(
    (candidate: TalentPoolCandidateItem) => {
      const resumeUrl = candidate.resumeUrl?.trim();
      if (!resumeUrl) {
        notify.error("No resume available for this candidate.");
        return;
      }
      setPreviewResume({
        url: ensureAbsoluteUrl(resumeUrl) || resumeUrl,
        name: candidate.name,
      });
    },
    []
  );

  const hasRows = candidates.length > 0;

  return {
    searchTerm,
    setSearchTerm: (value: string) => {
      setSearchTermState(value);
      setPage(1);
    },
    sourcingFilter,
    setSourcingFilter: (values: string[]) => {
      setSourcingFilterState(values);
      setPage(1);
    },
    sourcingOptions: query.data?.sourcingOptions ?? [],
    showOnlyFavorites,
    setShowOnlyFavorites: (value: boolean) => {
      setShowOnlyFavoritesState(value);
      setPage(1);
    },
    isListLoading:
      trimmedSearch !== debouncedSearch ||
      query.isPending ||
      (query.isFetching && !hasRows),
    listLoadingMessage: showOnlyFavorites
      ? "Loading favourite candidates..."
      : "Loading talent pool candidates...",
    candidates,
    matchedCount,
    page,
    setPage,
    limit,
    setLimit: (next: number) => {
      setLimitState(next);
      setPage(1);
    },
    totalPages: Math.max(Math.ceil(matchedCount / Math.max(limit, 1)), 1),
    handleToggleFavorite: favorites.handleToggleFavorite,
    handlePreviewResume,
    previewResume,
    handleCloseResume: () => setPreviewResume(null),
    handleRowClick: history.openHistoryForCandidate,
    historyCandidate: history.historyCandidate,
    closeHistory: history.closeHistory,
    handleHistoryBackdropClick: history.handleHistoryBackdropClick,
    handleHistoryKeyDown: history.handleHistoryKeyDown,
    handleJobApplicationClick: history.handleJobApplicationClick,
    selection: selectionApi.selection,
    selectedCount: selectionApi.selectedCount,
    handleExportAll,
    handleExportSelected,
    isExporting,
  };
}
