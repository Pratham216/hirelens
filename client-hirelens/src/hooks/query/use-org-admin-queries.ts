import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import {
  fetchAdminClientsWithAccess,
  fetchAdminDrift,
  fetchAdminOrg,
  fetchAdminOrgJobs,
  fetchAdminOrgs,
  fetchAdminOrgUsers,
  previewAdminUserMove,
} from "@/services/admin-org-dashboard-org-admin-api";
export function useAdminClientsWithAccessQuery(
  token: string | null,
  orgId: string | null
) {
  return useQuery({
    queryKey: queryKeys.orgAdmin.clientsWithAccess(orgId ?? ""),
    queryFn: () => {
      if (!(token && orgId)) {
        throw new Error("Missing token or org id");
      }
      return fetchAdminClientsWithAccess(token, orgId);
    },
    enabled: Boolean(token && orgId),
  });
}
export function useAdminOrgsQuery(token: string | null, search: string) {
  return useQuery({
    queryKey: queryKeys.orgAdmin.orgs(search),
    queryFn: () => {
      if (!token) {
        throw new Error("Missing system admin token");
      }
      return fetchAdminOrgs(token, search || undefined);
    },
    enabled: Boolean(token),
  });
}

export function useAdminOrgQuery(token: string | null, orgId: string | null) {
  return useQuery({
    queryKey: queryKeys.orgAdmin.org(orgId ?? ""),
    queryFn: () => {
      if (!(token && orgId)) {
        throw new Error("Missing token or org id");
      }
      return fetchAdminOrg(token, orgId);
    },
    enabled: Boolean(token && orgId),
  });
}

export function useAdminOrgUsersQuery(
  token: string | null,
  orgId: string | null,
  includeClients: boolean
) {
  return useQuery({
    queryKey: queryKeys.orgAdmin.users(orgId ?? "", includeClients),
    queryFn: () => {
      if (!(token && orgId)) {
        throw new Error("Missing token or org id");
      }
      return fetchAdminOrgUsers(token, orgId, includeClients);
    },
    enabled: Boolean(token && orgId),
  });
}

export function useAdminOrgJobsQuery(
  token: string | null,
  orgId: string | null
) {
  return useQuery({
    queryKey: queryKeys.orgAdmin.jobs(orgId ?? ""),
    queryFn: () => {
      if (!(token && orgId)) {
        throw new Error("Missing token or org id");
      }
      return fetchAdminOrgJobs(token, orgId);
    },
    enabled: Boolean(token && orgId),
  });
}

export function useMovePreviewQuery(
  token: string | null,
  userId: string | null,
  targetOrganisationId: string,
  moveJobs: boolean
) {
  return useQuery({
    queryKey: queryKeys.orgAdmin.movePreview(
      userId ?? "",
      targetOrganisationId,
      moveJobs
    ),
    queryFn: () => {
      if (!(token && userId && targetOrganisationId)) {
        throw new Error("Missing token, user or target org");
      }
      return previewAdminUserMove(token, {
        userId,
        targetOrganisationId,
        moveJobs,
      });
    },
    enabled: Boolean(token && userId && targetOrganisationId),
    staleTime: 0,
  });
}

export function useAdminDriftQuery(token: string | null, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.orgAdmin.drift(),
    queryFn: () => {
      if (!token) {
        throw new Error("Missing system admin token");
      }
      return fetchAdminDrift(token);
    },
    enabled: Boolean(token && enabled),
  });
}
