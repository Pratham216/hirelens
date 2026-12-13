import { useCallback, useRef } from "react";
import { useUrlState } from "../nav/use-url-state";

export function useSelectedCandidateId(onSelect?: (id: string) => void) {
  const [selectedCandidateId, setCandidateIdParam] = useUrlState<string | null>(
    {
      parse: (params) => params.get("candidateId") || null,
      serialize: (id) => ({ candidateId: id }),
      isEqual: (a, b) => a === b,
    }
  );

  const setSelectedCandidateId = useCallback(
    (id: string | null) => {
      if (id) {
        onSelect?.(id);
      }
      setCandidateIdParam(id);
    },
    [setCandidateIdParam, onSelect]
  );

  return { selectedCandidateId, setSelectedCandidateId };
}

export function useResetSelectionOnJobChange(
  jobId: string | undefined,
  setSelectedCandidateId: (id: string | null) => void
) {
  const lastJobIdRef = useRef(jobId);

  if (jobId && lastJobIdRef.current !== jobId) {
    lastJobIdRef.current = jobId;
    setSelectedCandidateId(null);
  }
}
