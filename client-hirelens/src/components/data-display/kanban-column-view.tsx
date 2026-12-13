import { cn } from "@hirelens/client-utils/cn";

import type React from "react";
import type { KanbanColumnOptions } from "@/components/data-display/kanban-column-options";
import type { Candidate } from "@/types/candidate";
import type { JobDetails } from "@/types/job";
import type { ClientKanbanColumn } from "@/utils/map/kanban";
import {
  resolveCardNotShortlistedReason,
  resolveCardStatusBadge,
  resolveColumnClassName,
  resolveHeightClass,
} from "@/utils/map/kanban-card";
import { KanbanCandidateCard } from "./kanban-candidate-card";
import { KanbanDropZone } from "./kanban-drop-zone";

export interface KanbanColumnViewProps {
  column: ClientKanbanColumn;
  list: Candidate[];
  options?: KanbanColumnOptions;
  draggedOverColumn: string | null;
  sourceColumnId: string | null;
  draggedCandidateId: string | null;
  jobDetails: JobDetails | null;
  getCardFooter: (
    columnId: string,
    candidateId: string
  ) => React.ReactNode | undefined;
  onCardClick: (candidateId: string) => void;
  columnIndex?: number;
  columnCount?: number;
  onDrag: (e: DragEvent) => void;
  onDragEnd: () => void;
  onDragStart: (e: DragEvent, candidateId: string) => void;
  onDragLeave: (e: DragEvent) => void;
  onDragOver: (e: DragEvent, columnId: string) => void;
  onDrop: (e: DragEvent, columnId: string) => void;
}

export function KanbanColumnView({
  column,
  list,
  options,
  draggedOverColumn,
  sourceColumnId,
  draggedCandidateId,
  jobDetails,
  getCardFooter,
  onCardClick,
  columnIndex,
  columnCount,
  onDrag,
  onDragEnd,
  onDragStart,
  onDragLeave,
  onDragOver,
  onDrop,
}: KanbanColumnViewProps) {
  const acceptDrop = options?.acceptDrop ?? true;
  const showEmptyPlaceholder = options?.showEmptyPlaceholder ?? true;
  const fitContentHeight = options?.fitContentHeight ?? false;
  const fillHeight = options?.fillHeight ?? !fitContentHeight;
  const withBottomMargin = options?.withBottomMargin ?? false;
  const minHeightClass = options?.minHeightClass ?? "";
  const isOver = draggedOverColumn === column.id;
  const isSameColumnDrop = isOver && sourceColumnId === column.id;

  const columnClassName = resolveColumnClassName(
    column.bgColor,
    acceptDrop,
    isOver,
    !!isSameColumnDrop
  );
  const heightClass = resolveHeightClass(
    fitContentHeight,
    fillHeight,
    minHeightClass
  );
  const marginClass = withBottomMargin ? "mb-2" : "";
  const paddingClass = fitContentHeight ? "px-4 pt-4 pb-4" : "px-4 pt-4 pb-2";

  return (
    <KanbanDropZone
      acceptDrop={acceptDrop}
      ariaLabel={`${column.title}, ${list.length} candidates`}
      columnId={column.id}
      handlers={{
        onDrag,
        onDragEnd,
        onDragLeave,
        onDragOver,
        onDragStart,
        onDrop,
      }}
      key={column.id}
      layout={cn(
        heightClass,
        marginClass,
        paddingClass,
        "flex-col rounded-xl border transition duration-200"
      )}
      tone={columnClassName}
    >
      <div
        className={cn(
          "flex items-center justify-between rounded-lg border px-3 py-2 font-semibold text-sm",
          column.headerColor
        )}
      >
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={cn("h-2.5 w-2.5 rounded-full", column.dotColor)}
          />
          <h3 className="font-semibold text-sm">{column.title}</h3>
        </div>
        <span
          className="rounded-full border bg-white px-2 py-0.5 font-semibold text-fg-muted text-xs shadow-sm"
          role="status"
        >
          {list.length}
        </span>
      </div>

      <div
        className={cn(
          "mt-4 flex flex-col gap-3 pr-1",
          !fitContentHeight && "flex-1"
        )}
      >
        {list.map((candidate) => (
          <KanbanCandidateCard
            data={{
              candidate,
              jobDetails,
            }}
            handlers={{ onCardClick }}
            key={candidate._id}
            position={{
              columnCount,
              columnId: column.id,
              columnIndex,
            }}
            visual={{
              footer: getCardFooter(column.id, candidate._id),
              isDragging: draggedCandidateId === candidate._id,
              notShortlistedReason: resolveCardNotShortlistedReason(
                column.id,
                candidate.rejectReason
              ),
              statusBadge: resolveCardStatusBadge(column.id, candidate),
            }}
          />
        ))}

        {showEmptyPlaceholder && list.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center rounded-xl border-2 border-border border-dashed bg-white/50 py-12 text-center text-fg-muted text-sm">
            Drag candidates here
          </div>
        )}
      </div>
    </KanbanDropZone>
  );
}
