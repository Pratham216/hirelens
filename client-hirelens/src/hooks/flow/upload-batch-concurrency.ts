import type React from "react";
import { useCallback, useRef, useState } from "react";
import type { UploadProgress } from "@/types/job";

interface UseUploadBatchConcurrencyParams {
  setIsGrading: (value: boolean) => void;
  setIsBulkUploadTriggered: (value: boolean) => void;
  setUploadProgress: (progress: React.SetStateAction<UploadProgress>) => void;
}

export function useUploadBatchConcurrency({
  setIsGrading,
  setIsBulkUploadTriggered,
  setUploadProgress,
}: UseUploadBatchConcurrencyParams) {
  const [activeBatches, setActiveBatches] = useState(0);

  const isBatchActive = activeBatches > 0;
  const prevBatchActiveRef = useRef(isBatchActive);
  if (prevBatchActiveRef.current !== isBatchActive) {
    prevBatchActiveRef.current = isBatchActive;
    setIsGrading(isBatchActive);
    setIsBulkUploadTriggered(isBatchActive);
  }

  const incrementBatches = useCallback(() => {
    setActiveBatches((count) => count + 1);
  }, []);

  const decrementBatches = useCallback(() => {
    setActiveBatches((count) => Math.max(0, count - 1));
  }, []);

  const resetBatches = useCallback(() => {
    setActiveBatches((count) => (count === 0 ? count : 0));
  }, []);

  const safeSetIsGrading = useCallback(
    (value: boolean) => {
      if (value) {
        incrementBatches();
      } else {
        decrementBatches();
      }
    },
    [incrementBatches, decrementBatches]
  );

  const safeSetIsBulkUploadTriggered = useCallback(
    (value: boolean) => {
      if (value) {
        incrementBatches();
      } else {
        decrementBatches();
      }
    },
    [incrementBatches, decrementBatches]
  );

  const safeSetUploadProgress = useCallback(
    (action: React.SetStateAction<UploadProgress>) => {
      setUploadProgress((prev) => {
        const newVal =
          typeof action === "function"
            ? (action as (prev: UploadProgress) => UploadProgress)(prev)
            : action;

        if (Object.keys(newVal).length === 0 && activeBatches > 0) {
          return prev;
        }
        return newVal;
      });
    },
    [setUploadProgress, activeBatches]
  );

  return {
    activeBatches,
    incrementBatches,
    decrementBatches,
    resetBatches,
    safeSetIsGrading,
    safeSetIsBulkUploadTriggered,
    safeSetUploadProgress,
  };
}
