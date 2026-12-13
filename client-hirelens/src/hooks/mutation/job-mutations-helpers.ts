import { useAppMutation } from "@hirelens/api-client/app-mutations";
import { useMemo, useRef, useState } from "react";
import { queryKeys } from "@/api/query-keys";
import { updateJobSalaryVisibility } from "@/services/dashboard/dashboard-api";
import { takeActionOnJob } from "@/services/job-more-details/job-details.service";
import { notify } from "@/services/notify";
import { useJdStore } from "@/store/stores/jd-store";
import type { Candidate, TableRow as TableRowType } from "@/types/candidate";
import { extractApiErrorMessage } from "@/utils/error/extract";
export const useUpdateSalaryVisibilityMutation = (jobId: string | null) => {
  return useAppMutation({
    mutationFn: (shouldSalaryVisible: boolean) => {
      if (!jobId) {
        throw new Error("Job ID is required");
      }
      return updateJobSalaryVisibility(jobId, shouldSalaryVisible);
    },
    onMutate: (shouldSalaryVisible: boolean) => {
      const { jdState, setJdState } = useJdStore.getState();
      const previous = jdState.shouldSalaryVisible;
      setJdState((prev) => ({
        ...prev,
        shouldSalaryVisible,
      }));
      return { previous };
    },
    onSuccess: async (_data, _variables, _context, queryClient) => {
      if (jobId) {
        await queryClient.invalidateQueries({
          queryKey: queryKeys.job.preview(jobId),
        });
      }
    },
    onError: async (_error, _variables, context, queryClient) => {
      if (context) {
        useJdStore.getState().setJdState((prev) => ({
          ...prev,
          shouldSalaryVisible: context.previous,
        }));
      }
      if (jobId) {
        await queryClient.invalidateQueries({
          queryKey: queryKeys.job.preview(jobId),
        });
      }
    },
  });
};

export interface UseJobStatusMutationProps {
  job_id: string | undefined;
}

export const useJobStatusMutation = ({ job_id }: UseJobStatusMutationProps) => {
  return useAppMutation({
    mutationFn: (newStatus: string) => {
      if (!job_id) {
        throw new Error("Job ID is required");
      }
      return takeActionOnJob(job_id, newStatus);
    },
    onSuccess: (_data, newStatus) => {
      notify.dismiss();
      notify.success(`Job ${newStatus} successfully!`);
    },
    onError: (error) => {
      notify.dismiss();
      notify.error(extractApiErrorMessage(error, "Failed to update job."));
    },
    onSettled: async (_data, _error, _variables, _context, queryClient) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.job.detail(job_id ?? ""),
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.jobs(),
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.data(),
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.job.list });
    },
  });
};

export const useRejectionReasons = (
  allCandidates: Candidate[],
  rows: TableRowType[]
) => {
  const [rejectionReasonsMapping, setRejectionReasonsMapping] = useState<
    Record<string, string[]>
  >({});

  const computedRejectionReasons = useMemo(() => {
    if (!allCandidates || allCandidates.length === 0) {
      return {};
    }
    return allCandidates.reduce((acc: Record<string, string[]>, candidate) => {
      if (candidate.rejectReason && candidate.rejectReason.length > 0) {
        acc[candidate._id] = candidate.rejectReason;
      }
      return acc;
    }, {});
  }, [allCandidates]);

  const computedKey = JSON.stringify(computedRejectionReasons);
  const syncedReasonsKeyRef = useRef<string>("");
  if (syncedReasonsKeyRef.current !== computedKey) {
    syncedReasonsKeyRef.current = computedKey;
    setRejectionReasonsMapping(computedRejectionReasons);
  }

  const hasRejectedReasons = useMemo(() => {
    if (!rows || rows.length === 0) {
      return false;
    }
    return rows.some((row) => {
      const reasons =
        computedRejectionReasons[row.id] ?? rejectionReasonsMapping[row.id];
      return reasons && reasons.length > 0;
    });
  }, [rows, rejectionReasonsMapping, computedRejectionReasons]);

  return {
    rejectionReasonsMapping,
    setRejectionReasonsMapping,
    hasRejectedReasons,
  };
};
