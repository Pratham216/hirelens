import { apiClient } from "@/api/client/api-client";

export const deleteCandidateUploadedFile = async (
  candidateId: string,
  fileId: string
): Promise<{ statusCode: number; message?: string }> => {
  const response = await apiClient.delete<{
    statusCode: number;
    message?: string;
  }>(`/onboarding/candidateprofile/${candidateId}/files/${fileId}`);
  return response.data;
};
