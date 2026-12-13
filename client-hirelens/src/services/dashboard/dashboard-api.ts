import type { JobDetailReadResponse } from "@hirelens/contracts/rest-applications";
import type {
  DashboardAnalyticsResponse,
  HrDashboardResponse,
} from "@hirelens/contracts/rest-hr-profile";
import { apiClient } from "@/api/client/api-client";
import type { DashboardApiResponse, JobDetailData } from "@/types/dashboard";

export const fetchDashboardData = async (): Promise<DashboardApiResponse> => {
  const response = await apiClient.get<HrDashboardResponse>(
    "/dashboard/getHrData"
  );

  return response.data as DashboardApiResponse;
};

export const fetchJobDetail = async (jobId: string): Promise<JobDetailData> => {
  const response = await apiClient.get<JobDetailReadResponse>(
    `/jobs/${jobId}/detail`
  );

  return response.data?.data as JobDetailData;
};

export const updateJobSalaryVisibility = async (
  jobId: string,
  shouldSalaryVisible: boolean
): Promise<void> => {
  await apiClient.patch(`/jobs/${jobId}/detail`, {
    should_salary_visible: shouldSalaryVisible,
  });
};

export interface DashboardJobProgress {
  jobId: string;
  jobTitle: string;
  jobCode: string;
  total: number;
  unreviewed: number;
  shortlisted: number;
}

export interface DashboardNewCandidate {
  candidateId: string;
  jobId: string;
  name: string;
  jobTitle: string;
  score: number | null;
  appliedAt: string;
}

export interface DashboardAnalyticsData {
  jobProgress: DashboardJobProgress[];
  newCandidates: DashboardNewCandidate[];
  unreviewedTotal: number;
}

export const fetchDashboardAnalytics =
  async (): Promise<DashboardAnalyticsData> => {
    const response = await apiClient.get<DashboardAnalyticsResponse>(
      "/dashboard/analytics"
    );

    return response.data.data;
  };
