import { useAppMutation } from "@hirelens/api-client/app-mutations";
import { queryKeys } from "@/api/query-keys";
import {
  applyAdminUserMove,
  assignAdminCompany,
  createAdminOrg,
  createAdminUser,
  deleteAdminOrg,
  detachAdminClientUser,
  patchAdminOrg,
  patchAdminUserActive,
  patchAdminUserRole,
  resetAdminClientPassword,
} from "@/services/admin-org-dashboard-org-admin-api";
import { captureError } from "@/services/analytics";

export function useOrgAdminMutations(token: string | null) {
  const requireToken = (): string => {
    if (!token) {
      throw new Error("Missing system admin token");
    }
    return token;
  };

  const invalidateOrgs = [queryKeys.orgAdmin.all];

  const assignCompany = useAppMutation({
    mutationFn: (input: {
      orgId: string;
      kind: "job" | "client";
      recordId: string;
      profileId: string;
      expectedProfileId: string | null;
    }) => {
      const { orgId, ...body } = input;
      return assignAdminCompany(requireToken(), orgId, body);
    },
    invalidate: invalidateOrgs,
    onError: (error) =>
      captureError(error, { message: "Failed to assign company" }),
  });

  const createOrg = useAppMutation({
    mutationFn: (input: { organization_name: string; website?: string }) =>
      createAdminOrg(requireToken(), input),
    invalidate: invalidateOrgs,
    onError: (error) => {
      captureError(error, { message: "Failed to create organisation" });
    },
  });

  const updateOrg = useAppMutation({
    mutationFn: (input: { orgId: string; body: Record<string, unknown> }) =>
      patchAdminOrg(requireToken(), input.orgId, input.body).then(
        () => input.orgId
      ),
    invalidate: invalidateOrgs,
    onError: (error) => {
      captureError(error, { message: "Failed to update organisation" });
    },
  });

  const deleteOrg = useAppMutation({
    mutationFn: (orgId: string) => deleteAdminOrg(requireToken(), orgId),
    invalidate: invalidateOrgs,
    onError: (error) => {
      captureError(error, { message: "Failed to delete organisation" });
    },
  });

  const moveUser = useAppMutation({
    mutationFn: (input: {
      userId: string;
      targetOrganisationId: string;
      moveJobs?: boolean;
    }) => applyAdminUserMove(requireToken(), input),
    invalidate: invalidateOrgs,
    onError: (error) => {
      captureError(error, { message: "Failed to move user" });
    },
  });

  const createUser = useAppMutation({
    mutationFn: (input: {
      email: string;
      password: string;
      firstName: string;
      lastName?: string;
      organisationId: string;
      role?: string;
    }) => createAdminUser(requireToken(), input),
    invalidate: invalidateOrgs,
    onError: (error) => {
      captureError(error, { message: "Failed to create user" });
    },
  });

  const changeRole = useAppMutation({
    mutationFn: (input: { userId: string; role: string }) =>
      patchAdminUserRole(requireToken(), input.userId, input.role),
    invalidate: invalidateOrgs,
    onError: (error) => {
      captureError(error, { message: "Failed to update role" });
    },
  });

  const setActive = useAppMutation({
    mutationFn: (input: { userId: string; isActive: boolean }) =>
      patchAdminUserActive(requireToken(), input.userId, input.isActive),
    invalidate: invalidateOrgs,
    onError: (error) => {
      captureError(error, { message: "Failed to update user status" });
    },
  });

  const detachClient = useAppMutation({
    mutationFn: (userId: string) =>
      detachAdminClientUser(requireToken(), userId),
    invalidate: invalidateOrgs,
    onError: (error) => {
      captureError(error, { message: "Failed to detach client user" });
    },
  });

  const resetClientPassword = useAppMutation({
    mutationFn: (userId: string) =>
      resetAdminClientPassword(requireToken(), userId),
    invalidate: invalidateOrgs,
    onError: (error) => {
      captureError(error, { message: "Failed to reset client password" });
    },
  });

  return {
    assignCompany,
    createOrg,
    updateOrg,
    deleteOrg,
    moveUser,
    createUser,
    changeRole,
    setActive,
    detachClient,
    resetClientPassword,
  };
}
