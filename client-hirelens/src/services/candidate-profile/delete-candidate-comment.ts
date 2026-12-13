import { apiClient } from "@/api/client/api-client";

export const deleteCandidateComment = async (
  candidateId: string,
  commentId: string
): Promise<{ statusCode: number }> => {
  const response = await apiClient.delete<{ statusCode: number }>(
    "/dashboard/delete-candidate-comment",
    {
      data: {
        candidateId,
        commentId,
      },
    }
  );
  return response.data;
};
