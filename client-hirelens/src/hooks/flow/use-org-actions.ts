import { useState } from "react";
import { useOrgAdminMutations } from "@/hooks/mutation/use-org-admin-mutations";
import { resetAdminClientPassword } from "@/services/admin-org-dashboard-org-admin-api";

export function useOrgActions(
  token: string | null,
  selectedOrgId: string | null
) {
  const mutations = useOrgAdminMutations(token);
  const [newPassword, setNewPassword] = useState<string | null>(null);

  return {
    assignCompany: mutations.assignCompany.mutateAsync,
    newPassword,
    isMutating:
      mutations.createOrg.isPending ||
      mutations.updateOrg.isPending ||
      mutations.deleteOrg.isPending,
    createOrg: (name: string) =>
      mutations.createOrg.mutateAsync({ organization_name: name }),
    saveOrg: (body: Record<string, unknown>) => {
      if (!selectedOrgId) {
        return undefined;
      }
      return mutations.updateOrg.mutateAsync({ orgId: selectedOrgId, body });
    },
    deleteOrg: () => {
      if (!selectedOrgId) {
        return null;
      }
      return mutations.deleteOrg.mutateAsync(selectedOrgId);
    },
    changeRole: (userId: string, role: string) =>
      mutations.changeRole.mutateAsync({ userId, role }),
    toggleActive: (userId: string, deactivate: boolean) =>
      mutations.setActive.mutateAsync({ userId, isActive: !deactivate }),
    detachClient: (userId: string) =>
      mutations.detachClient.mutateAsync(userId),
    resetPassword: async (userId: string) => {
      if (!token) {
        return;
      }
      const result = await resetAdminClientPassword(token, userId);
      setNewPassword(result.password);
    },
    createUser: (input: {
      email: string;
      password: string;
      firstName: string;
      organisationId: string;
    }) => mutations.createUser.mutateAsync(input),
  };
}
