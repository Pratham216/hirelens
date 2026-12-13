import { useAppMutation } from "@hirelens/api-client/app-mutations";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useDebounceValue } from "usehooks-ts";
import { queryKeys } from "@/api/query-keys";
import {
  changeAdminOrgSlug,
  previewAdminOrgSlug,
} from "@/services/admin-org-slug-api";
import { captureError } from "@/services/analytics";
import { notify } from "@/services/notify";
import type { AdminOrgDetail } from "@/types/admin";

export function useOrgSlugChange(
  token: string | null,
  org: AdminOrgDetail | null,
  onDone: () => void
) {
  const [draft, setDraft] = useState("");
  const [rewriteEmails, setRewriteEmails] = useState(true);
  const [debounced] = useDebounceValue(draft.trim().toLowerCase(), 350);
  const orgId = org?._id ?? "";

  const preview = useQuery({
    queryKey: queryKeys.orgAdmin.slugPreview(orgId, debounced, rewriteEmails),
    queryFn: () => {
      if (!token) {
        throw new Error("Missing system admin token");
      }
      return previewAdminOrgSlug(token, orgId, {
        slug: debounced,
        rewriteClientEmails: rewriteEmails,
      });
    },
    enabled: Boolean(token && orgId && debounced),
    staleTime: 0,
  });

  const apply = useAppMutation({
    mutationFn: () => {
      if (!token) {
        throw new Error("Missing system admin token");
      }
      return changeAdminOrgSlug(token, orgId, {
        slug: debounced,
        rewriteClientEmails: rewriteEmails,
        expectedCurrentSlug: org?.slug ?? null,
      });
    },
    invalidate: [queryKeys.orgAdmin.all],
    onSuccess: (result) => {
      if (result.changed) {
        notify.success(`Slug changed to ${result.plan.newSlug}`);
        setDraft("");
        onDone();
      } else {
        notify.error(result.reason || "Slug change was not applied");
      }
    },
    onError: (error) =>
      captureError(error, { message: "Failed to change organisation slug" }),
  });

  const plan =
    preview.data && preview.data.newSlug === debounced ? preview.data : null;

  return {
    draft,
    setDraft,
    rewriteEmails,
    setRewriteEmails,
    plan,
    isPreviewing:
      preview.isFetching || draft.trim().toLowerCase() !== debounced,
    isApplying: apply.isPending,
    confirm: () => apply.mutate(),
  };
}
