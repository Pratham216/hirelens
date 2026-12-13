import { useCallback } from "react";
import type { RejectionReasonsMapping } from "@/types/candidate-profile";
import { isRejectOrQuitStage as isRejectionStage } from "@/utils/filter/counts-stage";

interface UseRejectionReasonsMappingParams {
  candidateId: string | null;
  candidateDataRejectReason?: string[];
  allCandidates: { _id?: string; rejectReason?: string[] }[] | null;
  setRejectionReasonsMapping: React.Dispatch<
    React.SetStateAction<RejectionReasonsMapping>
  >;
}

export function useRejectionReasonsMapping({
  candidateId,
  candidateDataRejectReason,
  allCandidates,
  setRejectionReasonsMapping,
}: UseRejectionReasonsMappingParams) {
  const updateRejectionReasons = useCallback(
    (newStage: string, reasons: string[]) => {
      if (!candidateId) {
        return;
      }
      if (isRejectionStage(newStage) && reasons && reasons.length > 0) {
        setRejectionReasonsMapping((prevMapping) => ({
          ...prevMapping,
          [candidateId]: reasons,
        }));
      } else {
        setRejectionReasonsMapping((prevMapping) => {
          const newMapping = { ...prevMapping };
          delete newMapping[candidateId];
          return newMapping;
        });
      }
    },
    [candidateId, setRejectionReasonsMapping]
  );

  const buildInitialRejectionReasons =
    useCallback((): RejectionReasonsMapping => {
      const initialReasons: RejectionReasonsMapping = {};
      if (allCandidates) {
        for (const candidate of allCandidates) {
          if (
            candidate._id &&
            candidate.rejectReason &&
            candidate.rejectReason.length > 0
          ) {
            initialReasons[candidate._id] = candidate.rejectReason;
          }
        }
      }
      if (candidateId && candidateDataRejectReason?.length) {
        initialReasons[candidateId] = candidateDataRejectReason;
      }
      return initialReasons;
    }, [allCandidates, candidateId, candidateDataRejectReason]);

  return { updateRejectionReasons, buildInitialRejectionReasons };
}
