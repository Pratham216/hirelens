import { useCallback, useMemo, useState } from "react";
import type { TalentPoolCandidateItem } from "@/types/talent-pool/talent-pool-search.types";

export function useTalentPoolSelection(input: {
  scopeKey: string;
  filteredCandidates: TalentPoolCandidateItem[];
}) {
  const [selectedById, setSelectedById] = useState<
    Map<string, TalentPoolCandidateItem>
  >(() => new Map());
  const [selectionScope, setSelectionScope] = useState(input.scopeKey);
  if (selectionScope !== input.scopeKey) {
    setSelectionScope(input.scopeKey);
    setSelectedById(new Map());
  }

  const selectedIds = useMemo(
    () => new Set(selectedById.keys()),
    [selectedById]
  );
  const allPageSelected =
    input.filteredCandidates.length > 0 &&
    input.filteredCandidates.every((candidate) =>
      selectedById.has(candidate.id)
    );

  const handleSelectCandidate = useCallback(
    (candidate: TalentPoolCandidateItem, checked: boolean) => {
      setSelectedById((prev) => {
        const next = new Map(prev);
        if (checked) {
          next.set(candidate.id, candidate);
        } else {
          next.delete(candidate.id);
        }
        return next;
      });
    },
    []
  );

  const handleSelectAllOnPage = useCallback(
    (checked: boolean) => {
      setSelectedById((prev) => {
        const next = new Map(prev);
        for (const candidate of input.filteredCandidates) {
          if (checked) {
            next.set(candidate.id, candidate);
          } else {
            next.delete(candidate.id);
          }
        }
        return next;
      });
    },
    [input.filteredCandidates]
  );

  return {
    selectedById,
    selectedCount: selectedById.size,
    selection: {
      selectedIds,
      allSelected: allPageSelected,
      onSelectAll: handleSelectAllOnPage,
      onSelect: handleSelectCandidate,
    },
  };
}
