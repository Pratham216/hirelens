export interface ApiResponse {
  message: string;
  data?: unknown;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalJobs: number;
    hasMore: boolean;
    limit: number;
  };
  statusCode: number;
}
