import { useMutation } from "@tanstack/react-query";
import { useCopyToClipboard } from "usehooks-ts";
import { captureError } from "@/services/analytics";
import { createResumeShareLink } from "@/services/candidate-profile/create-resume-share-link";
import { notify } from "@/services/notify";
import { extractApiErrorMessage } from "@/utils/error/extract";

export function useResumeShareLinkMutation() {
  const [, copy] = useCopyToClipboard();
  return useMutation({
    mutationFn: async (applicationId: string) => {
      const url = await createResumeShareLink(applicationId);
      return { url, copied: await copy(url) };
    },
    onSuccess: ({ url, copied }) => {
      if (copied) {
        notify.success("Resume share link copied to clipboard");
        return;
      }
      notify.success(`Resume share link: ${url}`);
    },
    onError: (error) => {
      captureError(error, { message: "Failed to create resume share link" });
      notify.error(
        extractApiErrorMessage(error, "Could not create a resume share link.")
      );
    },
  });
}
