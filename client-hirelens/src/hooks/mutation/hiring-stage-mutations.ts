import { useAppMutation } from "@hirelens/api-client/app-mutations";
import { HIRING_STAGES } from "@hirelens/contracts/hiring-stages";
import { useRef } from "react";
import { queryKeys } from "@/api/query-keys";
import { updateHiringStage } from "@/services/job-more-details/job-details.service";
import { notify } from "@/services/notify";
import type { Candidate } from "@/types/candidate";
import type { CandidateData } from "@/types/candidate-profile";
import type { JobDataResult } from "@/types/job-more-details";
import { getJobPageCacheEntries } from "@/utils/storage/job-page-cache-entries.util";

export interface UseHiringStageMutationProps {
  job_id?: string | undefined;
  refetchJobData?: () => void;
}

export interface HiringStageMutationVars {
  jobId?: string;
  candidateUserId: string;
  newStage: string;
  reasons: string[];
}

interface HiringStageMutationContext {
  previous: [readonly unknown[], JobDataResult | undefined][];
  previousProfile: CandidateData | undefined;
  profileKey: readonly unknown[];
}

const DASHBOARD_INVALIDATE_QUIET_MS = 1200;

export const useHiringStageMutation = ({
  job_id,
  refetchJobData,
}: UseHiringStageMutationProps = {}) => {
  const pendingCountRef = useRef(0);
  const invalidateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  return useAppMutation({
    mutationKey: ["hiring-stage"],
    mutationFn: ({
      jobId,
      candidateUserId,
      newStage,
      reasons,
    }: HiringStageMutationVars) => {
      const id = jobId ?? job_id;
      if (!id) {
        throw new Error("Job ID is required");
      }
      return updateHiringStage(id, candidateUserId, newStage, reasons);
    },
    onMutate: (variables: HiringStageMutationVars, queryClient) => {
      pendingCountRef.current += 1;
      if (invalidateTimerRef.current) {
        clearTimeout(invalidateTimerRef.current);
        invalidateTimerRef.current = null;
      }
      const id = variables.jobId ?? job_id;
      const profileKey = queryKeys.candidate.profile(variables.candidateUserId);
      const previousProfile =
        queryClient.getQueryData<CandidateData>(profileKey);
      if (previousProfile) {
        queryClient.setQueryData<CandidateData>(
          profileKey,
          applyOptimisticCandidateProfile(previousProfile, variables)
        );
      }

      if (!id) {
        return {
          previous: [],
          previousProfile,
          profileKey,
        } satisfies HiringStageMutationContext;
      }

      const previous = getJobPageCacheEntries(queryClient, id);
      for (const [key, data] of previous) {
        queryClient.setQueryData<JobDataResult>(
          key,
          applyOptimisticHiringStage(data, variables)
        );
      }
      return {
        previous,
        previousProfile,
        profileKey,
      } satisfies HiringStageMutationContext;
    },
    onError: (_error, _variables, context, queryClient) => {
      const typed = context as HiringStageMutationContext | undefined;
      if (typed?.previous) {
        for (const [key, data] of typed.previous) {
          queryClient.setQueryData(key, data);
        }
      }
      if (typed && typed.previousProfile !== undefined) {
        queryClient.setQueryData(typed.profileKey, typed.previousProfile);
      }
      notify.error("Failed to update hiring stage");
      refetchJobData?.();
    },
    onSettled: (_data, _error, variables, _context, queryClient) => {
      pendingCountRef.current = Math.max(0, pendingCountRef.current - 1);
      const settledJobId = variables.jobId ?? job_id;
      if (settledJobId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.job.facetsAll(settledJobId),
        });
      }
      if (pendingCountRef.current > 0) {
        return;
      }
      if (invalidateTimerRef.current) {
        clearTimeout(invalidateTimerRef.current);
      }
      invalidateTimerRef.current = setTimeout(() => {
        invalidateTimerRef.current = null;
        if (pendingCountRef.current > 0) {
          return;
        }
        queryClient.invalidateQueries({
          queryKey: queryKeys.dashboard.data(),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.dashboard.analytics(),
        });
      }, DASHBOARD_INVALIDATE_QUIET_MS);
    },
  });
};

const isRejectOrQuitStage = (stage: string): boolean =>
  stage === HIRING_STAGES.REJECTED ||
  stage === HIRING_STAGES.RESUME_REJECT ||
  stage === HIRING_STAGES.CALL_REJECT ||
  stage === HIRING_STAGES.QUIT;

function resolveOptimisticRejectReason(
  candidate: { stage?: string; rejectReason?: string[] },
  newStage: string,
  reasons: string[]
): string[] {
  const oldStage = candidate.stage || "";
  const shouldClearReasons =
    isRejectOrQuitStage(oldStage) && !isRejectOrQuitStage(newStage);
  if (shouldClearReasons) {
    return [];
  }
  if (
    reasons.length > 0 &&
    (newStage === HIRING_STAGES.REJECTED || isRejectOrQuitStage(newStage))
  ) {
    return reasons;
  }
  return candidate.rejectReason ?? [];
}

function applyOptimisticCandidateProfile(
  data: CandidateData,
  variables: HiringStageMutationVars
): CandidateData {
  const { newStage, reasons } = variables;
  if (data.stage === newStage) {
    return data;
  }
  const history = data.stageHistory ?? [];
  const stageHistory =
    history.at(-1) === newStage ? history : [...history, newStage];
  return {
    ...data,
    stage: newStage,
    stageHistory,
    rejectReason: resolveOptimisticRejectReason(data, newStage, reasons),
  };
}

function applyOptimisticHiringStage(
  data: JobDataResult,
  variables: HiringStageMutationVars
): JobDataResult {
  const { candidateUserId, newStage, reasons } = variables;
  const target = data.candidates.find((c) => c._id === candidateUserId);
  if (!target || target.stage === newStage) {
    return data;
  }
  const oldStage = target.stage;

  const candidates = data.candidates.map((candidate) => {
    if (candidate._id !== candidateUserId) {
      return candidate;
    }
    const history = candidate.stageHistory ?? [];
    const stageHistory =
      history.at(-1) === newStage ? history : [...history, newStage];
    return {
      ...candidate,
      stage: newStage,
      stageHistory,
      rejectReason: resolveOptimisticRejectReason(
        candidate,
        newStage,
        reasons
      ) as Candidate["rejectReason"],
    };
  });

  const adjustCounts = (
    counts: Record<string, number> | undefined
  ): Record<string, number> | undefined => {
    if (!(counts && oldStage in counts) || oldStage === newStage) {
      if (!counts) {
        return counts;
      }
      if (!(newStage in counts)) {
        return { ...counts, [newStage]: (counts[newStage] ?? 0) + 1 };
      }
    }
    return {
      ...counts,
      [oldStage]: Math.max(0, (counts[oldStage] ?? 1) - 1),
      [newStage]: (counts[newStage] ?? 0) + 1,
    };
  };

  const adjustFacets = (
    facets: { _id: string; count: number }[] | undefined
  ): { _id: string; count: number }[] | undefined => {
    if (!facets) {
      return facets;
    }
    if (oldStage === newStage) {
      return facets;
    }
    let sawOld = false;
    let sawNew = false;
    const next = facets.map((facet) => {
      if (facet._id === oldStage) {
        sawOld = true;
        return { ...facet, count: Math.max(0, facet.count - 1) };
      }
      if (facet._id === newStage) {
        sawNew = true;
        return { ...facet, count: facet.count + 1 };
      }
      return facet;
    });
    if (!sawNew) {
      next.push({ _id: newStage, count: 1 });
    }
    return sawOld || sawNew || !sawOld ? next : facets;
  };

  return {
    ...data,
    candidates,
    candidateCounts: adjustCounts(data.candidateCounts) ?? data.candidateCounts,
    facets: data.facets
      ? {
          ...data.facets,
          hiringStages: adjustFacets(data.facets.hiringStages) ?? [],
          types: data.facets.types,
          locations: data.facets.locations,
        }
      : data.facets,
    filteredFacets: data.filteredFacets
      ? {
          ...data.filteredFacets,
          hiringStages:
            adjustFacets(data.filteredFacets.hiringStages) ??
            data.filteredFacets.hiringStages,
        }
      : data.filteredFacets,
  };
}
