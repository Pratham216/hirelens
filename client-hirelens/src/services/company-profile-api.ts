import { apiClient } from "@/api/client/api-client";
import type {
  CompanyProfileApiResponse,
  CompanyProfileData,
} from "@/types/company-profile";

export const fetchCompanyProfile = async (
  profileIndex = 0
): Promise<CompanyProfileData> => {
  const response = await apiClient.get<CompanyProfileApiResponse>(
    "/dashboard/get-user-hr-details",
    {
      params: { profileIndex },
    }
  );
  return response.data.data;
};

