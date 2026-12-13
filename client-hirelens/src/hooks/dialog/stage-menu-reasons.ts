import { useMemo, useRef, useState } from "react";
import {
  displayReasonsForStage,
  isRejectOrQuitStage,
  reasonsForCurrentStage,
} from "@/utils/filter/counts-stage";

export interface UseStageMenuReasonsParams {
  stageValue: string;
  existingReasons: string[];
}

export function useStageMenuReasons({
  stageValue,
  existingReasons,
}: UseStageMenuReasonsParams) {
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);

  const displayReasons = useMemo(
    () => displayReasonsForStage(stageValue, existingReasons || []),
    [stageValue, existingReasons]
  );

  const restoreDraftFromPersisted = () => {
    if (isRejectOrQuitStage(stageValue)) {
      setSelectedReasons(
        reasonsForCurrentStage(stageValue, existingReasons || [])
      );
    }
  };

  const existingReasonsKey = JSON.stringify(existingReasons || []);
  const prevReasonsSyncKeyRef = useRef(
    `${stageValue}::${JSON.stringify(existingReasons || [])}`
  );
  const reasonsSyncKey = `${stageValue}::${existingReasonsKey}`;
  if (prevReasonsSyncKeyRef.current !== reasonsSyncKey) {
    prevReasonsSyncKeyRef.current = reasonsSyncKey;
    if (isRejectOrQuitStage(stageValue)) {
      setSelectedReasons(
        reasonsForCurrentStage(
          stageValue,
          JSON.parse(existingReasonsKey) as string[]
        )
      );
    } else {
      setSelectedReasons([]);
    }
  }

  const handleReasonToggle = (reason: string) => {
    setSelectedReasons((prev) =>
      prev.includes(reason)
        ? prev.filter((r) => r !== reason)
        : [...prev, reason]
    );
  };

  return {
    selectedReasons,
    setSelectedReasons,
    displayReasons,
    restoreDraftFromPersisted,
    handleReasonToggle,
  };
}
