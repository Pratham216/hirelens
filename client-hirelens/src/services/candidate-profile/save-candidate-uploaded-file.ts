import { apiClient } from "@/api/client/api-client";

export const saveCandidateUploadedFile = async (
  candidateId: string,
  payload: {
    fileName: string;
    fileUrl: string;
    contentType: string;
  }
): Promise<{
  statusCode: number;
  message?: string;
  data?: {
    _id?: string;
    name: string;
    url: string;
    contentType: string;
    uploadedAt?: string;
    uploadedByName?: string;
  };
}> => {
  const response = await apiClient.post<{
    statusCode: number;
    message?: string;
    data?: {
      _id?: string;
      name: string;
      url: string;
      contentType: string;
      uploadedAt?: string;
      uploadedByName?: string;
    };
  }>(`/onboarding/candidateprofile/${candidateId}/files`, payload);
  return response.data;
};
