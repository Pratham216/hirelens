import type { QueryClient } from "@tanstack/react-query";
import type { JobDataResult } from "@/types/job-more-details";
import { getJobPageCacheEntries } from "@/utils/storage/job-page-cache-entries.util";

function decrementNewFacet(
  facets: { _id: string; count: number }[] | undefined
): { _id: string; count: number }[] | undefined {
  if (!facets) {
    return facets;
  }
  return facets.map((facet) => {
    if (facet._id !== "New") {
      return facet;
    }
    return { ...facet, count: Math.max(0, facet.count - 1) };
  });
}

function applyOpenedToJobData(
  data: JobDataResult,
  candidateId: string
): JobDataResult {
  const target = data.candidates.find((c) => c._id === candidateId);
  if (!target || target.isOpened === true) {
    return data;
  }

  const candidates = data.candidates.map((candidate) =>
    candidate._id === candidateId ? { ...candidate, isOpened: true } : candidate
  );

  return {
    ...data,
    candidates,
    facets: data.facets
      ? {
          ...data.facets,
          types: decrementNewFacet(data.facets.types) ?? data.facets.types,
        }
      : data.facets,
    filteredFacets: data.filteredFacets
      ? {
          ...data.filteredFacets,
          types:
            decrementNewFacet(data.filteredFacets.types) ??
            data.filteredFacets.types,
        }
      : data.filteredFacets,
  };
}

export function markCandidateOpenedInJobCache(
  queryClient: QueryClient,
  jobId: string | undefined,
  candidateId: string
): void {
  if (!(jobId && candidateId)) {
    return;
  }
  for (const [key, data] of getJobPageCacheEntries(queryClient, jobId)) {
    queryClient.setQueryData<JobDataResult>(
      key,
      applyOpenedToJobData(data, candidateId)
    );
  }
}
