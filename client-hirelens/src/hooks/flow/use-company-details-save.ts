import { useAppMutation } from "@hirelens/api-client/app-mutations";
import { queryKeys } from "@/api/query-keys";
import { updateAdminCompany } from "@/services/admin-org-company-api";
import { captureError } from "@/services/analytics";
import { notify } from "@/services/notify";

export function useCompanyDetailsSave(input: {
  token: string | null;
  orgId: string;
  profileId: string;
  currentName: string;
}) {
  const { token, orgId, profileId, currentName } = input;
  const save = useAppMutation({
    mutationFn: (patch: Record<string, string | null>) => {
      if (!token) {
        throw new Error("Missing system admin token");
      }
      return updateAdminCompany(token, orgId, profileId, {
        ...patch,
        expectedName: currentName,
      });
    },
    invalidate: [queryKeys.orgAdmin.all],
    onSuccess: (result) => {
      if (result.changed) {
        notify.success("Company updated");
      } else {
        notify.error(result.reason || "Company was not updated");
      }
    },
    onError: (error) =>
      captureError(error, { message: "Failed to update company" }),
  });
  return {
    isSaving: save.isPending,
    saveField: async (patch: Record<string, string | null>) => {
      const result = await save.mutateAsync(patch).catch(() => null);
      return Boolean(result?.changed);
    },
  };
}
