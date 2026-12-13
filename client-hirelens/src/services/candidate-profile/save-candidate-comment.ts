import { apiClient } from "@/api/client/api-client";

export const saveCandidateComment = async (
  candidateId: string,
  comment: string
): Promise<{
  statusCode: number;
  data?: {
    commentId: string;
    candidateId: string;
    comment: string;
    timestamp: string;
    authorType?: "recruiter" | "interviewer";
  };
}> => {
  const response = await apiClient.post<{
    statusCode: number;
    data?: {
      commentId: string;
      candidateId: string;
      comment: string;
      timestamp: string;
      authorType?: "recruiter" | "interviewer";
    };
  }>("/dashboard/save-candidate-comment", {
    candidateId,
    comment,
    timestamp: new Date().toISOString(),
  });
  return response.data;
};
