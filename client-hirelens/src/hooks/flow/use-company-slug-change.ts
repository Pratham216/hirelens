import { useAppMutation } from "@hirelens/api-client/app-mutations";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useDebounceValue } from "usehooks-ts";
import { queryKeys } from "@/api/query-keys";
import {
  changeAdminCompanySlug,
  previewAdminCompanySlug,
} from "@/services/admin-org-company-api";
import { captureError } from "@/services/analytics";
import { notify } from "@/services/notify";

export function useCompanySlugChange(input: {
  token: string | null;
  orgId: string;
  profileId: string;
  currentSlug: string;
  onDone: () => void;
}) {
  const { token, orgId, profileId, currentSlug, onDone } = input;
  const [draft, setDraft] = useState(currentSlug);
  const [debounced] = useDebounceValue(draft.trim().toLowerCase(), 350);
  const requireToken = (): string => {
    if (!token) {
      throw new Error("Missing system admin token");
    }
    return token;
  };

  const preview = useQuery({
    queryKey: queryKeys.orgAdmin.companySlugPreview(
      orgId,
      profileId,
      debounced
    ),
    queryFn: () =>
      previewAdminCompanySlug(requireToken(), orgId, profileId, debounced),
    enabled: Boolean(token && debounced && debounced !== currentSlug),
    staleTime: 0,
  });

  const apply = useAppMutation({
    mutationFn: () =>
      changeAdminCompanySlug(requireToken(), orgId, profileId, {
        slug: debounced,
        expectedCurrentSlug: currentSlug,
      }),
    invalidate: [queryKeys.orgAdmin.all],
    onSuccess: (result) => {
      if (result.changed) {
        notify.success(`Company slug changed to ${result.plan.newSlug}`);
        onDone();
      } else {
        notify.error(result.reason || "Company slug change was not applied");
      }
    },
    onError: (error) =>
      captureError(error, { message: "Failed to change company slug" }),
  });

  const plan =
    preview.data && preview.data.newSlug === debounced ? preview.data : null;

  return {
    draft,
    setDraft,
    plan,
    isPreviewing:
      preview.isFetching || draft.trim().toLowerCase() !== debounced,
    isApplying: apply.isPending,
    confirm: () => apply.mutate(),
  };
}
