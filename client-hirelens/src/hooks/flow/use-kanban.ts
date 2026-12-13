import { useMemo } from "react";
import type { KanbanBoardProps } from "@/components/data-display/kanban-board-props";
import type { KanbanColumnOptions } from "@/components/data-display/kanban-column-options";
import {
  renderKanbanColumn,
  renderNotShortlistedColumn,
} from "@/components/data-display/kanban-column-render";
import { notify } from "@/services/notify";
import type { Candidate } from "@/types/candidate";
import type { ClientKanbanColumn } from "@/utils/map/kanban";
import {
  CLIENT_KANBAN_COLUMNS,
  getColumnIdForStage,
  getTargetStageForColumn,
} from "@/utils/map/kanban";
import {
  buildKanbanColumnData,
  dropCandidateOnColumn,
} from "@/utils/map/kanban-board";
import { getKanbanBoardLists } from "@/utils/map/kanban-card";
import { useKanbanDragState } from "./kanban-drag-state";
import { useKanbanColumnActions } from "./kanban-helpers";
export function useKanbanBoard({
  candidates,
  jobDetails,
  handleHiringStageChange,
  openCandidateProfile,
  onClientColumnActionComplete,
}: KanbanBoardProps) {
  const drag = useKanbanDragState({ candidates });

  const columnActions = useKanbanColumnActions({
    candidates,
    handleHiringStageChange,
    onClientColumnActionComplete,
  });

  const columnData = useMemo(
    () => buildKanbanColumnData(candidates),
    [candidates]
  );

  const handleDrop = (e: DragEvent, columnId: string) => {
    const rawId = e.dataTransfer?.getData("text/plain") ?? "";
    const candidateId = rawId.trim();
    const candidate = candidateId
      ? candidates.find((item) => item._id === candidateId)
      : undefined;
    const currentColumnId = candidate
      ? getColumnIdForStage(candidate.stage, candidate.stageHistory)
      : null;
    const targetStage = getTargetStageForColumn(columnId);
    const isValidDrop =
      candidateId && candidate && currentColumnId !== columnId && targetStage;
    if (isValidDrop) {
      const columnTitle =
        CLIENT_KANBAN_COLUMNS.find((column) => column.id === columnId)?.title ??
        columnId;
      notify.success(`Candidate moved to ${columnTitle} successfully!`, {
        id: "kanban-move",
      });
    }
    dropCandidateOnColumn({
      event: e,
      columnId,
      candidates,
      handleHiringStageChange,
      clearDragState: drag.finishDragInteraction,
    }).then(
      () => undefined,
      (err: unknown) => {
        const message =
          err instanceof Error ? err.message : "Failed to move candidate.";
        notify.error(message);
      }
    );
  };

  const handleCardClick = (candidateId: string) => {
    if (!drag.shouldOpenProfile()) {
      return;
    }
    openCandidateProfile(candidateId);
  };

  const renderColumn = (
    column: ClientKanbanColumn,
    list: Candidate[],
    options?: KanbanColumnOptions
  ) =>
    renderKanbanColumn(
      {
        draggedCandidateId: drag.draggedCandidateId,
        draggedOverColumn: drag.draggedOverColumn,
        sourceColumnId: drag.sourceColumnId,
        getCardFooter: columnActions.getCardFooter,
        jobDetails,
        onCardClick: handleCardClick,
        onDrag: drag.handleDrag,
        onDragEnd: drag.handleDragEnd,
        onDragStart: drag.handleDragStart,
        onDragLeave: drag.handleDragLeave,
        onDragOver: drag.handleDragOver,
        onDrop: (e, columnId) => {
          handleDrop(e, columnId);
        },
      },
      column,
      list,
      options
    );

  const boardLists = getKanbanBoardLists(columnData);

  const renderNotShortlisted = (columnId: string, list: Candidate[]) =>
    renderNotShortlistedColumn(
      {
        draggedCandidateId: drag.draggedCandidateId,
        draggedOverColumn: drag.draggedOverColumn,
        sourceColumnId: drag.sourceColumnId,
        getCardFooter: columnActions.getCardFooter,
        jobDetails,
        onCardClick: handleCardClick,
        onDrag: drag.handleDrag,
        onDragEnd: drag.handleDragEnd,
        onDragStart: drag.handleDragStart,
        onDragLeave: drag.handleDragLeave,
        onDragOver: drag.handleDragOver,
        onDrop: (e, droppedColumnId) => {
          handleDrop(e, droppedColumnId);
        },
      },
      columnId,
      list
    );

  return {
    notShortlistedCandidateId: columnActions.notShortlistedCandidateId,
    notShortlistedFeedback: columnActions.notShortlistedFeedback,
    setNotShortlistedFeedback: columnActions.setNotShortlistedFeedback,
    closeNotShortlistedDialog: columnActions.closeNotShortlistedDialog,
    boardLists,
    renderColumn,
    renderNotShortlisted,
    handleNotShortlistedConfirm: columnActions.handleNotShortlistedConfirm,
  };
}
