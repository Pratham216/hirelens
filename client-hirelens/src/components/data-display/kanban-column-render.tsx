import type React from "react";
import type { KanbanColumnOptions } from "@/components/data-display/kanban-column-options";
import type { Candidate } from "@/types/candidate";
import type { JobDetails } from "@/types/job";
import type { ClientKanbanColumn } from "@/utils/map/kanban";
import {
  CLIENT_KANBAN_COLUMNS,
  NOT_SHORTLISTED_COLUMN,
} from "@/utils/map/kanban";
import { KanbanColumnView } from "./kanban-column-view";
export interface KanbanColumnRenderDeps {
  draggedCandidateId: string | null;
  draggedOverColumn: string | null;
  sourceColumnId: string | null;
  getCardFooter: (
    columnId: string,
    candidateId: string
  ) => React.ReactNode | undefined;
  jobDetails: JobDetails | null;
  onCardClick: (candidateId: string) => void;
  onDrag: (e: DragEvent) => void;
  onDragEnd: () => void;
  onDragStart: (e: DragEvent, candidateId: string) => void;
  onDragLeave: (e: DragEvent) => void;
  onDragOver: (e: DragEvent, columnId: string) => void;
  onDrop: (e: DragEvent, columnId: string) => void;
}

export function renderKanbanColumn(
  deps: KanbanColumnRenderDeps,
  column: ClientKanbanColumn,
  list: Candidate[],
  options?: KanbanColumnOptions
) {
  return (
    <KanbanColumnView
      column={column}
      columnCount={CLIENT_KANBAN_COLUMNS.length}
      columnIndex={CLIENT_KANBAN_COLUMNS.findIndex((c) => c.id === column.id)}
      draggedCandidateId={deps.draggedCandidateId}
      draggedOverColumn={deps.draggedOverColumn}
      getCardFooter={deps.getCardFooter}
      jobDetails={deps.jobDetails}
      key={column.id}
      list={list}
      onCardClick={deps.onCardClick}
      onDrag={deps.onDrag}
      onDragEnd={deps.onDragEnd}
      onDragLeave={deps.onDragLeave}
      onDragOver={deps.onDragOver}
      onDragStart={deps.onDragStart}
      onDrop={deps.onDrop}
      options={options}
      sourceColumnId={deps.sourceColumnId}
    />
  );
}

export function renderNotShortlistedColumn(
  deps: KanbanColumnRenderDeps,
  columnId: string,
  list: Candidate[]
) {
  return renderKanbanColumn(
    deps,
    {
      ...NOT_SHORTLISTED_COLUMN,
      id: columnId,
    },
    list,
    {
      acceptDrop: false,
      showEmptyPlaceholder: false,
      fitContentHeight: true,
    }
  );
}
