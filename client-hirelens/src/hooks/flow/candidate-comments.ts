import { useCallback, useMemo, useState } from "react";
import {
  useDeleteCandidateCommentMutation,
  useSaveCandidateCommentMutation,
  useUpdateCandidateCommentMutation,
} from "@/hooks/mutation/comment-mutations-helpers";
import { notify } from "@/services/notify";
import type { Comment } from "@/types/candidate-profile";

export interface CommentView {
  id: string;
  text: string;
  timestamp: string;
  authorLabel: string;
}

function toCommentView(comment: Comment, index: number): CommentView | null {
  const id = comment._id || comment.timestamp || `comment-${index}`;
  const text = (comment.comment ?? comment.text ?? "").trim();
  if (!(id && text)) {
    return null;
  }
  return {
    id,
    text,
    timestamp: comment.timestamp ?? "",
    authorLabel:
      comment.authorType === "interviewer"
        ? "Interviewer's comment"
        : "Recruiter's comment",
  };
}

interface UseCandidateCommentsOptions {
  candidateId: string | null;
  sourceComments: Comment[];
}

export function useCandidateComments({
  candidateId,
  sourceComments,
}: UseCandidateCommentsOptions) {
  const comments = useMemo(
    () =>
      sourceComments
        .map(toCommentView)
        .filter((view): view is CommentView => view !== null),
    [sourceComments]
  );

  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const saveMutation = useSaveCandidateCommentMutation(candidateId);
  const updateMutation = useUpdateCandidateCommentMutation(candidateId);
  const deleteMutation = useDeleteCandidateCommentMutation(candidateId);

  const isWorking =
    saveMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending ||
    deletingId !== null;

  const saveNew = useCallback(async () => {
    const text = draft.trim();
    if (!candidateId) {
      notify.error("No candidate selected");
      return;
    }
    if (!text || isWorking) {
      return;
    }
    setDraft("");
    try {
      await saveMutation.mutateAsync(text);
    } catch {
      setDraft(text);
    }
  }, [candidateId, draft, isWorking, saveMutation]);

  const startEdit = useCallback((view: CommentView) => {
    setEditingId(view.id);
    setEditText(view.text);
  }, []);

  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setEditText("");
  }, []);

  const saveEdit = useCallback(async () => {
    const text = editText.trim();
    const targetId = editingId;
    if (!(targetId && candidateId && text) || isWorking) {
      return;
    }
    setEditingId(null);
    setEditText("");
    try {
      await updateMutation.mutateAsync({
        commentId: targetId,
        commentText: text,
      });
    } catch {
      setEditingId(targetId);
      setEditText(text);
    }
  }, [candidateId, editText, editingId, isWorking, updateMutation]);

  const remove = useCallback(
    async (id: string) => {
      if (!candidateId || isWorking) {
        return;
      }
      setDeletingId(id);
      try {
        await deleteMutation.mutateAsync(id);
      } finally {
        setDeletingId(null);
      }
    },
    [candidateId, deleteMutation, isWorking]
  );

  return {
    comments,
    draft,
    setDraft,
    canSave: draft.trim().length > 0 && !isWorking,
    isWorking,
    deletingId,
    saveNew,
    editingId,
    editText,
    setEditText,
    startEdit,
    cancelEdit,
    saveEdit,
    remove,
  };
}
