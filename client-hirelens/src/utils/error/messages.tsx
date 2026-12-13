import type {
  HandleHiringStageChange,
  OnClientColumnActionComplete,
} from "@/components/data-display/kanban-board-props";
import { notify } from "@/services/notify";

export function getToastHeaderTheme(
  hasSuccess: boolean,
  hasFailures: boolean
): {
  iconBgClass: string;
  titleTextClass: string;
} {
  const isPureFailure = !hasSuccess && hasFailures;
  return {
    iconBgClass: isPureFailure ? "bg-danger-500" : "bg-brand-500",
    titleTextClass: isPureFailure ? "text-danger-600" : "text-brand-800",
  };
}

export function getToastHeaderTitle(params: {
  titleOverride?: string;
  hasSuccess: boolean;
  hasFailures: boolean;
  failedCount?: number;
  resumeCount: number;
}): string {
  const { titleOverride, hasSuccess, hasFailures, failedCount, resumeCount } =
    params;

  if (titleOverride) {
    return titleOverride;
  }

  if (!hasSuccess && hasFailures) {
    const count = failedCount ?? 0;
    return `${count} resume${count === 1 ? "" : "s"} failed processing`;
  }

  return `${resumeCount} resume${
    resumeCount === 1 ? "" : "s"
  } processed successfully!`;
}

export async function moveCandidateWithToast(params: {
  candidateId: string;
  stage: string;
  successMessage: string;
  toastId: string;
  handleHiringStageChange: HandleHiringStageChange;
  sourceColumnOrderedIds?: string[];
  onClientColumnActionComplete?: OnClientColumnActionComplete;
}): Promise<void> {
  const {
    candidateId,
    stage,
    successMessage,
    toastId,
    handleHiringStageChange,
    sourceColumnOrderedIds,
    onClientColumnActionComplete,
  } = params;

  notify.success(successMessage, { id: toastId });

  await handleHiringStageChange(candidateId, stage).then(
    () => {
      if (sourceColumnOrderedIds && onClientColumnActionComplete) {
        onClientColumnActionComplete({
          actedOnCandidateId: candidateId,
          sourceColumnOrderedIds,
        });
      }
    },
    (err: unknown) => {
      const message =
        err instanceof Error ? err.message : "Failed to move candidate.";
      notify.error(message);
    }
  );
}

