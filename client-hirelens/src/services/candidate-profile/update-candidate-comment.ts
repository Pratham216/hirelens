import { apiClient } from "@/api/client/api-client";

export const updateCandidateComment = async (
  candidateId: string,
  commentId: string,
  comment: string
): Promise<{ statusCode: number }> => {
  const response = await apiClient.put<{ statusCode: number }>(
    "/dashboard/update-candidate-comment",
    {
      candidateId,
      commentId,
      comment,
      timestamp: new Date().toISOString(),
    }
  );
  return response.data;
};
