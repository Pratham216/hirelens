import { cn } from "@hirelens/client-utils/cn";
import { StatusBadge } from "@/components/primitives/ui-kit";
import type { HiringStage } from "@/types/candidate-profile";
import {
  getClientKanbanColumnForStage,
  getNotShortlistedReason,
  getOfferSentColumnBadge,
} from "@/utils/map/kanban-card";

export interface ClientStageDisplayProps {
  currentStage: HiringStage;
  rejectReason?: string[];
}

export function ClientStageDisplay({
  currentStage,
  rejectReason,
}: ClientStageDisplayProps) {
  const clientKanbanColumn = getClientKanbanColumnForStage(currentStage);
  const notShortlistedReason = getNotShortlistedReason(rejectReason);
  const isClientNotShortlisted = clientKanbanColumn?.id === "Not Shortlisted";
  const offerSentStatusBadge = getOfferSentColumnBadge({
    stage: currentStage,
    rejectReason,
  });

  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-semibold text-fg-muted text-xs uppercase tracking-wider">
        Current Stage
      </span>
      <div className="flex flex-wrap items-center gap-2 self-start">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold text-sm",
            clientKanbanColumn?.badgeClassName ??
              "border-border bg-surface-muted text-fg"
          )}
        >
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              clientKanbanColumn?.dotColor ?? "bg-fg-muted"
            )}
          />
          {clientKanbanColumn?.title ?? currentStage}
        </span>
        {offerSentStatusBadge ? (
          <StatusBadge tone={currentStage === "Joined" ? "info" : "danger"}>
            <span title={offerSentStatusBadge}>{offerSentStatusBadge}</span>
          </StatusBadge>
        ) : null}
      </div>
      {isClientNotShortlisted && notShortlistedReason ? (
        <p className="max-w-xs whitespace-pre-wrap break-words text-danger-600 text-xs">
          Reason: {notShortlistedReason}
        </p>
      ) : null}
    </div>
  );
}
