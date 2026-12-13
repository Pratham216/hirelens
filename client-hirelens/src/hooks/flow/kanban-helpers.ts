import { HIRING_STAGES } from "@hirelens/contracts/hiring-stages";
import type React from "react";
import { useState } from "react";
import { buildKanbanCardFooter } from "@/components/data-display/adapters/kanban";
import type {
  HandleHiringStageChange,
  OnClientColumnActionComplete,
} from "@/components/data-display/kanban-board-props";
import { notify } from "@/services/notify";
import type { Candidate } from "@/types/candidate";
import { moveCandidateWithToast } from "@/utils/error/messages";
import {
  getColumnIdForStage,
  IN_REVIEW_COLUMN_ID,
  INTERVIEW_PIPELINE_COLUMN_ID,
} from "@/utils/map/kanban";
import { confirmNotShortlisted } from "@/utils/map/kanban-board";
export interface UseKanbanColumnActionsParams {
  candidates: Candidate[];
  handleHiringStageChange: HandleHiringStageChange;
  onClientColumnActionComplete?: OnClientColumnActionComplete;
}

export function useKanbanColumnActions({
  candidates,
  handleHiringStageChange,
  onClientColumnActionComplete,
}: UseKanbanColumnActionsParams) {
  const [notShortlistedCandidateId, setNotShortlistedCandidateId] = useState<
    string | null
  >(null);
  const [notShortlistedFeedback, setNotShortlistedFeedback] = useState("");

  const getOrderedIdsForColumn = (columnId: string): string[] =>
    candidates
      .filter(
        (candidate) =>
          getColumnIdForStage(candidate.stage, candidate.stageHistory) ===
          columnId
      )
      .map((candidate) => candidate._id);

  const openNotShortlistedDialog = (
    event: React.MouseEvent,
    candidateId: string
  ) => {
    event.stopPropagation();
    setNotShortlistedCandidateId(candidateId);
    setNotShortlistedFeedback("");
  };

  const handleNotShortlistedConfirm = async () => {
    const actedOnId = notShortlistedCandidateId;
    const actedOnCandidate = actedOnId
      ? candidates.find((candidate) => candidate._id === actedOnId)
      : undefined;
    const actedOnSourceColumnId = actedOnCandidate
      ? getColumnIdForStage(
          actedOnCandidate.stage,
          actedOnCandidate.stageHistory
        )
      : null;
    const sourceColumnOrderedIds = actedOnSourceColumnId
      ? getOrderedIdsForColumn(actedOnSourceColumnId)
      : undefined;

    if (!notShortlistedFeedback.trim()) {
      notify.error("Please enter your feedback.");
      return;
    }

    const saved = await confirmNotShortlisted({
      candidateId: notShortlistedCandidateId,
      feedback: notShortlistedFeedback,
      handleHiringStageChange,
      onSuccess: () => setNotShortlistedCandidateId(null),
      sourceColumnOrderedIds,
      onClientColumnActionComplete,
    });
    if (saved) {
      notify.success("Candidate marked as not shortlisted.", {
        id: "kanban-not-shortlisted",
      });
    } else {
      notify.error("Failed to save feedback.");
    }
  };

  const handleMoveToInterview = async (candidateId: string) => {
    const sourceColumnOrderedIds = getOrderedIdsForColumn(IN_REVIEW_COLUMN_ID);
    await moveCandidateWithToast({
      candidateId,
      stage: HIRING_STAGES.CLIENT_INTERVIEW,
      successMessage: "Candidate moved to Interview Pipeline.",
      toastId: "kanban-move-interview",
      handleHiringStageChange,
      sourceColumnOrderedIds,
      onClientColumnActionComplete,
    });
  };

  const handleMoveToHired = async (candidateId: string) => {
    const sourceColumnOrderedIds = getOrderedIdsForColumn(
      INTERVIEW_PIPELINE_COLUMN_ID
    );
    await moveCandidateWithToast({
      candidateId,
      stage: HIRING_STAGES.HIRED,
      successMessage: "Candidate moved to Hired.",
      toastId: "kanban-move-hired",
      handleHiringStageChange,
      sourceColumnOrderedIds,
      onClientColumnActionComplete,
    });
  };

  const columnIdToStage: Record<string, string> = {
    [IN_REVIEW_COLUMN_ID]: HIRING_STAGES.CLIENT_REVIEW,
    [INTERVIEW_PIPELINE_COLUMN_ID]: HIRING_STAGES.CLIENT_INTERVIEW,
    [HIRING_STAGES.HIRED]: HIRING_STAGES.HIRED,
    [HIRING_STAGES.OFFER_SENT]: HIRING_STAGES.OFFER_SENT,
  };

  const handleMoveToStage = async (candidateId: string, columnId: string) => {
    const stage = columnIdToStage[columnId];
    if (!stage) {
      return;
    }
    const candidate = candidates.find((c) => c._id === candidateId);
    const sourceColumnId = candidate
      ? getColumnIdForStage(candidate.stage, candidate.stageHistory)
      : null;
    const sourceColumnOrderedIds = sourceColumnId
      ? getOrderedIdsForColumn(sourceColumnId)
      : undefined;
    await moveCandidateWithToast({
      candidateId,
      stage,
      successMessage: `Candidate moved to ${columnId}.`,
      toastId: `kanban-move-${columnId}`,
      handleHiringStageChange,
      sourceColumnOrderedIds,
      onClientColumnActionComplete,
    });

    const live = document.getElementById("kanban-move-announcer");
    if (live) {
      const name =
        [candidate?.firstName, candidate?.lastName].filter(Boolean).join(" ") ||
        "Candidate";
      live.textContent = `${name} moved to ${columnId}.`;
    }
  };

  const getCardFooter = (columnId: string, candidateId: string) =>
    buildKanbanCardFooter({
      columnId,
      candidateId,
      onNotShortlisted: openNotShortlistedDialog,
      onMoveToInterview: (id) => {
        handleMoveToInterview(id);
      },
      onMoveToHired: (id) => {
        handleMoveToHired(id);
      },
      onMoveToStage: (id, targetColumnId) => {
        handleMoveToStage(id, targetColumnId);
      },
    });

  return {
    notShortlistedCandidateId,
    notShortlistedFeedback,
    setNotShortlistedFeedback,
    closeNotShortlistedDialog: () => setNotShortlistedCandidateId(null),
    getCardFooter,
    handleNotShortlistedConfirm,
  };
}
