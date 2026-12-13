import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import { useAuth } from "@/hooks/session/use-auth-session";
import { fetchCompanyProfile } from "@/services/company-profile-api";
import type { CompanyProfileData } from "@/types/company-profile";

export const useCompanyProfileQuery = (profileIndex = 0) => {
  const { isAuthenticated } = useAuth();

  return useQuery<CompanyProfileData>({
    queryKey: queryKeys.company.profile(profileIndex),
    queryFn: () => fetchCompanyProfile(profileIndex),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};
