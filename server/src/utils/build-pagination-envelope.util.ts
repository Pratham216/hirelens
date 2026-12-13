export interface PageEnvelope {
  currentPage: number;
  totalPages: number;
  totalJobs: number;
  hasMore: boolean;
  limit: number;
}

export function buildPaginationEnvelope(
  page: number,
  limit: number,
  total: number
): PageEnvelope {
  const totalPages = Math.ceil(total / limit);
  return {
    currentPage: page,
    totalPages,
    totalJobs: total,
    hasMore: page < totalPages,
    limit,
  };
}
