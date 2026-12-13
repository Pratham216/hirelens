import { useAnimationFrame } from "motion/react";
import type React from "react";
import { useCallback } from "react";

interface UseUploadScrollMaintenanceParams {
  isUploadingCv: boolean;
  isGrading: boolean;
  actionButtonsRef: React.RefObject<HTMLDivElement | null>;
  shouldMaintainScrollPosition: boolean;
  setShouldMaintainScrollPosition: (value: boolean) => void;
}

function findUploadDialogContent(
  actionButtonsRef: React.RefObject<HTMLDivElement | null>
): HTMLElement | null {
  const dialogContent = actionButtonsRef.current?.closest(
    "[data-radix-dialog-content]"
  ) as HTMLElement | undefined;
  return dialogContent ?? null;
}

export function useUploadScrollMaintenance({
  isUploadingCv,
  isGrading,
  actionButtonsRef,
  shouldMaintainScrollPosition,
  setShouldMaintainScrollPosition,
}: UseUploadScrollMaintenanceParams) {
  if (!(isUploadingCv || isGrading) && shouldMaintainScrollPosition) {
    setShouldMaintainScrollPosition(false);
  }

  const scrollNudge = useCallback(() => {
    if (!shouldMaintainScrollPosition) {
      return;
    }
    if (!(isUploadingCv || isGrading)) {
      return;
    }

    const container = findUploadDialogContent(actionButtonsRef);
    if (!container) {
      return;
    }

    const wasAtBottom =
      container.scrollHeight - container.scrollTop <=
      container.clientHeight + 90;

    if (wasAtBottom) {
      const currentContainer = findUploadDialogContent(actionButtonsRef);
      if (currentContainer) {
        currentContainer.scrollTop = currentContainer.scrollHeight;
      }
    }
  }, [
    isUploadingCv,
    isGrading,
    actionButtonsRef,
    shouldMaintainScrollPosition,
  ]);

  useAnimationFrame(scrollNudge);
}
