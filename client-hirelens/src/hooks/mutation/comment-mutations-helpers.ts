import { useAppMutation } from "@hirelens/api-client/app-mutations";
import { deleteCandidateComment } from "@/services/candidate-profile/delete-candidate-comment";
import { saveCandidateComment } from "@/services/candidate-profile/save-candidate-comment";
import { updateCandidateComment } from "@/services/candidate-profile/update-candidate-comment";
import { notify } from "@/services/notify";
import { candidateProfileQueryKey } from "@/utils/storage/cache";

function profileInvalidate(candidateId: string | null) {
  return candidateId ? [candidateProfileQueryKey(candidateId)] : [];
}

export const useSaveCandidateCommentMutation = (candidateId: string | null) => {
  return useAppMutation({
    mutationFn: (comment: string) => {
      if (!candidateId) {
        throw new Error("Candidate ID is required");
      }

      return saveCandidateComment(candidateId, comment);
    },
    invalidate: profileInvalidate(candidateId),

    onError: () => {
      notify.error("Failed to save comment. Please try again.");
    },

    onSuccess: (response) => {
      if (response.statusCode === 200) {
        notify.success("Comment saved successfully!");

        return;
      }

      notify.error("Failed to save comment");
    },
  });
};

export interface UpdateCommentParams {
  commentId: string;
  commentText: string;
}

export const useUpdateCandidateCommentMutation = (
  candidateId: string | null
) => {
  return useAppMutation({
    mutationFn: ({ commentId, commentText }: UpdateCommentParams) => {
      if (!candidateId) {
        throw new Error("Candidate ID is required");
      }
      return updateCandidateComment(candidateId, commentId, commentText);
    },
    invalidate: profileInvalidate(candidateId),

    onError: () => {
      notify.error("Failed to update comment. Please try again.");
    },

    onSuccess: (response) => {
      if (response.statusCode === 200) {
        notify.success("Comment updated successfully!");
        return;
      }

      notify.error("Failed to update comment");
    },
  });
};

export const useDeleteCandidateCommentMutation = (
  candidateId: string | null
) => {
  return useAppMutation({
    mutationFn: (commentId: string) => {
      if (!candidateId) {
        throw new Error("Candidate ID is required");
      }
      return deleteCandidateComment(candidateId, commentId);
    },
    invalidate: profileInvalidate(candidateId),

    onError: (error, _commentId, _context, queryClient) => {
      const errorObj = error as { response?: { status?: number } };
      if (errorObj?.response?.status === 404 && candidateId) {
        queryClient.invalidateQueries({
          queryKey: candidateProfileQueryKey(candidateId),
        });
        return;
      }

      notify.error("Failed to delete comment. Please try again.");
    },

    onSuccess: (response) => {
      if (response.statusCode === 200) {
        notify.success("Comment deleted successfully!");
        return;
      }

      notify.error("Failed to delete comment");
    },
  });
};
