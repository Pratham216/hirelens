import { apiClient } from "@/api/client/api-client";
import type {
  JobData,
  JobsApiResponse,
  JobsTableQueryParams,
} from "@/types/job";

function toJobsByHrSearchParams(params?: JobsTableQueryParams): string {
  if (!params) {
    return "";
  }
  const search = new URLSearchParams();
  search.set("page", String(params.page));
  if (params.limit !== undefined) {
    search.set("limit", String(params.limit));
  }
  if (params.excludeDrafts) {
    search.set("excludeDrafts", "true");
  }
  if (params.search) {
    search.set("search", params.search);
  }
  const lists: [string, string[] | undefined][] = [
    ["jobType", params.jobType],
    ["location", params.location],
    ["company", params.company],
    ["aiInterview", params.aiInterview],
    ["status", params.status],
  ];
  for (const [key, values] of lists) {
    if (values && values.length > 0) {
      search.set(key, values.join(","));
    }
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

export const fetchJobsByHR = async (
  params?: JobsTableQueryParams
): Promise<JobsApiResponse> => {
  const response = await apiClient.get<JobsApiResponse>(
    `/dashboard/jobs-by-hr${toJobsByHrSearchParams(params)}`
  );

  return response.data;
};

export const fetchDraftRowById = async (
  jobId: string
): Promise<JobData | null> => {
  const rows = await fetchJobsByHR();
  return rows.data.find((row) => row._id === jobId) ?? null;
};

