import { useAppMutation } from "@hirelens/api-client/app-mutations";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useDebounceValue } from "usehooks-ts";
import { queryKeys } from "@/api/query-keys";
import {
  changeAdminCompanyWebsite,
  previewAdminCompanyWebsite,
} from "@/services/admin-org-slug-api";
import { captureError } from "@/services/analytics";
import { notify } from "@/services/notify";

export function useCompanyWebsiteChange(input: {
  token: string | null;
  orgId: string;
  profileId: string;
  currentWebsite: string | null;
  onDone: () => void;
}) {
  const { token, orgId, profileId, currentWebsite, onDone } = input;
  const [draft, setDraft] = useState(currentWebsite ?? "");
  const [rewriteEmails, setRewriteEmails] = useState(true);
  const [debounced] = useDebounceValue(draft.trim(), 350);
  const requireToken = (): string => {
    if (!token) {
      throw new Error("Missing system admin token");
    }
    return token;
  };
  const body = { website: debounced, rewriteClientEmails: rewriteEmails };

  const preview = useQuery({
    queryKey: queryKeys.orgAdmin.websitePreview(
      orgId,
      profileId,
      debounced,
      rewriteEmails
    ),
    queryFn: () =>
      previewAdminCompanyWebsite(requireToken(), orgId, profileId, body),
    enabled: Boolean(token && debounced && debounced !== currentWebsite),
    staleTime: 0,
  });

  const apply = useAppMutation({
    mutationFn: () =>
      changeAdminCompanyWebsite(requireToken(), orgId, profileId, {
        ...body,
        expectedCurrentWebsite: currentWebsite,
      }),
    invalidate: [queryKeys.orgAdmin.all],
    onSuccess: (result) => {
      if (result.changed) {
        notify.success(`Website changed to ${result.plan.newWebsite}`);
        onDone();
      } else {
        notify.error(result.reason || "Website change was not applied");
      }
    },
    onError: (error) =>
      captureError(error, { message: "Failed to change company website" }),
  });

  const plan =
    preview.data && preview.data.newWebsite === debounced ? preview.data : null;

  return {
    draft,
    setDraft,
    rewriteEmails,
    setRewriteEmails,
    plan,
    isPreviewing: preview.isFetching || draft.trim() !== debounced,
    isApplying: apply.isPending,
    confirm: () => apply.mutate(),
  };
}
