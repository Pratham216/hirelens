import { useMutation } from "@tanstack/react-query";
import { captureError } from "@/services/analytics";
import {
  type FlagCandidateParams,
  flagCandidate,
} from "@/services/candidate-profile/flag-candidate.service";
import { notify } from "@/services/notify";
import { extractApiErrorMessage } from "@/utils/error/extract";

export function useFlagCandidateMutation() {
  return useMutation({
    mutationFn: async (params: FlagCandidateParams): Promise<void> =>
      flagCandidate(params),
    onSuccess: () => {
      notify.success("Candidate flagged and details emailed successfully!");
    },
    onError: (error) => {
      captureError(error, { message: "Failed to flag candidate" });
      notify.error(extractApiErrorMessage(error, "Failed to flag candidate."));
    },
  });
}
