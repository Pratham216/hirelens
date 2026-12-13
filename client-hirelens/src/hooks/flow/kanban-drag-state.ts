import { useState } from "react";
import { useDebounceCallback } from "usehooks-ts";
import { DRAG_PREVIEW_OFFSET } from "@/constants/job-more-details-components-kanban-board-kanban-drag.constants";
import type { Candidate } from "@/types/candidate";
import { getColumnIdForStage } from "@/utils/map/kanban";
import {
  resolveDropEffect,
  shouldClearDragOver,
} from "@/utils/map/kanban-card";
export interface UseKanbanDragStateParams {
  candidates: Candidate[];
}

export function useKanbanDragState({ candidates }: UseKanbanDragStateParams) {
  const [draggedOverColumn, setDraggedOverColumn] = useState<string | null>(
    null
  );
  const [draggedCandidateId, setDraggedCandidateId] = useState<string | null>(
    null
  );

  const [didDrag, setDidDrag] = useState(false);

  const clearClickSuppress = useDebounceCallback(() => {
    setDidDrag(false);
  }, 100);

  const armClickSuppressBriefly = () => {
    setDidDrag(true);
    clearClickSuppress();
  };

  const clearVisualDragState = () => {
    setDraggedCandidateId(null);
    setDraggedOverColumn(null);
  };

  const finishDragInteraction = () => {
    clearVisualDragState();
    armClickSuppressBriefly();
  };

  const draggedCandidate =
    candidates.find((candidate) => candidate._id === draggedCandidateId) ??
    null;

  const sourceColumnId = draggedCandidate
    ? getColumnIdForStage(draggedCandidate.stage, draggedCandidate.stageHistory)
    : null;

  const handleDragStart = (e: DragEvent, candidateId: string) => {
    setDidDrag(false);
    clearClickSuppress.cancel();

    const transfer = e.dataTransfer;
    if (!transfer) {
      return;
    }
    transfer.setData("text/plain", candidateId);
    transfer.effectAllowed = "move";

    if (e.currentTarget instanceof HTMLElement) {
      const dragSource =
        e.target instanceof HTMLElement
          ? (e.target.closest("[data-candidate-id]") ?? e.currentTarget)
          : e.currentTarget;
      if (dragSource instanceof HTMLElement) {
        transfer.setDragImage(
          dragSource,
          DRAG_PREVIEW_OFFSET.x,
          DRAG_PREVIEW_OFFSET.y
        );
      }
    }

    setDraggedCandidateId(candidateId);
  };

  const handleDrag = (e: DragEvent) => {
    if (e.clientX === 0 && e.clientY === 0) {
      return;
    }
    setDidDrag(true);
  };

  const handleDragEnd = () => {
    finishDragInteraction();
  };

  const handleDragOver = (e: DragEvent, columnId: string) => {
    e.preventDefault();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = resolveDropEffect(sourceColumnId, columnId);
    }
    if (draggedOverColumn !== columnId) {
      setDraggedOverColumn(columnId);
    }
  };

  const handleDragLeave = (e: DragEvent) => {
    if (!shouldClearDragOver(e.currentTarget, e.relatedTarget)) {
      return;
    }
    setDraggedOverColumn(null);
  };

  const shouldOpenProfile = () => !didDrag;

  return {
    draggedCandidateId,
    draggedOverColumn,
    sourceColumnId,
    handleDragStart,
    handleDrag,
    handleDragEnd,
    handleDragOver,
    handleDragLeave,
    finishDragInteraction,
    shouldOpenProfile,
  };
}
