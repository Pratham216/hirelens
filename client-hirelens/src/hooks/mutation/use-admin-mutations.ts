import { useAppMutation } from "@hirelens/api-client/app-mutations";
import { queryKeys } from "@/api/query-keys";
import {
  patchCronJob,
  triggerCronJob,
} from "@/services/admin-cron-dashboard-cron-dashboard-api";
import { captureError } from "@/services/analytics";

export function useCronJobMutations(token: string | null) {
  const requireToken = (): string => {
    if (!token) {
      throw new Error("Missing system admin token");
    }
    return token;
  };

  const updateStatus = useAppMutation({
    mutationFn: async (input: { jobId: string; status: string }) => {
      await patchCronJob(requireToken(), input.jobId, {
        status: input.status,
      });
    },
    invalidate: [queryKeys.cron.jobs()],
    onError: (error) => {
      captureError(error, { message: "Failed to update cron job status" });
    },
  });

  const updateSchedule = useAppMutation({
    mutationFn: async (input: { jobId: string; schedule: string }) => {
      await patchCronJob(requireToken(), input.jobId, {
        schedule: input.schedule,
      });
    },
    invalidate: [queryKeys.cron.jobs()],
    onError: (error) => {
      captureError(error, { message: "Failed to update cron job schedule" });
    },
  });

  const triggerNow = useAppMutation({
    mutationFn: async (jobId: string) => {
      await triggerCronJob(requireToken(), jobId);
      return jobId;
    },
    invalidate: [queryKeys.cron.jobs()],
    onSuccess: async (jobId, _variables, _context, queryClient) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.cron.logs(jobId),
      });
    },
    onError: (error) => {
      captureError(error, { message: "Failed to trigger cron job" });
    },
  });

  return { updateStatus, updateSchedule, triggerNow };
}
