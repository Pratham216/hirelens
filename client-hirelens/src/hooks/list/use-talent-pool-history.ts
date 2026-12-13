import type { KeyboardEvent, MouseEvent } from "react";
import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { notify } from "@/services/notify";
import { fetchClassicTalentPool } from "@/services/talent-pool/classic-talent-pool-service";
import type { TalentPoolCandidate } from "@/types/talent-pool/talent-pool-candidate.types";
import type { TalentPoolCandidateItem } from "@/types/talent-pool/talent-pool-search.types";
import {
  contractCandidateToHistoryModal,
  pickClassicMatchByEmail,
  toHistoryModalCandidate,
} from "@/utils/map/talent-pool-history";

export function useTalentPoolHistory() {
  const navigate = useNavigate();
  const [historyCandidate, setHistoryCandidate] =
    useState<TalentPoolCandidate | null>(null);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  const closeHistory = useCallback(() => {
    setHistoryCandidate(null);
  }, []);

  const handleHistoryBackdropClick = useCallback(
    (event: MouseEvent) => {
      if (event.target === event.currentTarget) {
        closeHistory();
      }
    },
    [closeHistory]
  );

  const handleHistoryKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeHistory();
      }
    },
    [closeHistory]
  );

  const openHistoryForCandidate = useCallback(
    async (candidate: TalentPoolCandidateItem) => {
      if (candidate.appliedJobs && candidate.appliedJobs.length > 0) {
        setHistoryCandidate(toHistoryModalCandidate(candidate));
        return;
      }

      const email = candidate.email.trim();
      if (!email) {
        setHistoryCandidate(toHistoryModalCandidate(candidate));
        return;
      }

      setIsHistoryLoading(true);
      try {
        const response = await fetchClassicTalentPool({
          page: 1,
          limit: 10,
          search: email,
        });
        const match = pickClassicMatchByEmail(response.candidates, email);
        if (match) {
          setHistoryCandidate(contractCandidateToHistoryModal(match));
          return;
        }
        setHistoryCandidate(toHistoryModalCandidate(candidate));
      } catch {
        notify.error("Unable to load job application history.");
        setHistoryCandidate(toHistoryModalCandidate(candidate));
      } finally {
        setIsHistoryLoading(false);
      }
    },
    []
  );

  const handleJobApplicationClick = useCallback(
    (candidateId: string, jobId: string) => {
      closeHistory();
      navigate(`/jobs/more/${jobId}?page=0&candidateId=${candidateId}`);
    },
    [closeHistory, navigate]
  );

  return {
    historyCandidate,
    isHistoryLoading,
    openHistoryForCandidate,
    closeHistory,
    handleHistoryBackdropClick,
    handleHistoryKeyDown,
    handleJobApplicationClick,
  };
}
