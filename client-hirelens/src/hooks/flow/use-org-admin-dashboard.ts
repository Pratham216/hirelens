import { useState } from "react";
import { useSessionStorage } from "usehooks-ts";
import { STORAGE_KEYS } from "@/constants/storage-keys";
import { useOrgActions } from "@/hooks/flow/use-org-actions";
import { useOrgMove } from "@/hooks/flow/use-org-move";
import {
  useAdminJobRecordQuery,
  useAdminUserRecordQuery,
  useAdminUserSearchQuery,
} from "@/hooks/query/use-org-admin-inspect-queries";
import {
  useAdminClientsWithAccessQuery,
  useAdminDriftQuery,
  useAdminOrgJobsQuery,
  useAdminOrgQuery,
  useAdminOrgsQuery,
  useAdminOrgUsersQuery,
} from "@/hooks/query/use-org-admin-queries";
import { notify } from "@/services/notify";

const ADMIN_TOKEN_KEY = STORAGE_KEYS.SYSTEM_ADMIN_TOKEN;

const readAdminToken = (raw: string): string | null => {
  try {
    return JSON.parse(raw) as string | null;
  } catch {
    return raw;
  }
};

export function useOrgAdminDashboard() {
  const [token] = useSessionStorage<string | null>(ADMIN_TOKEN_KEY, null, {
    deserializer: readAdminToken,
  });
  const [search, setSearch] = useState("");
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [includeClients, setIncludeClients] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [showDrift, setShowDrift] = useState(false);
  const [userSearchQ, setUserSearchQ] = useState("");
  const [recordUserId, setRecordUserId] = useState<string | null>(null);
  const [recordJobId, setRecordJobId] = useState<string | null>(null);

  const orgsQuery = useAdminOrgsQuery(token, search);
  const allOrgsQuery = useAdminOrgsQuery(token, "");
  const orgQuery = useAdminOrgQuery(token, selectedOrgId);
  const usersQuery = useAdminOrgUsersQuery(
    token,
    selectedOrgId,
    includeClients
  );
  const jobsQuery = useAdminOrgJobsQuery(token, selectedOrgId);
  const allUsersQuery = useAdminClientsWithAccessQuery(token, selectedOrgId);
  const userSearchQuery = useAdminUserSearchQuery(token, userSearchQ);
  const userRecordQuery = useAdminUserRecordQuery(token, recordUserId);
  const jobRecordQuery = useAdminJobRecordQuery(token, recordJobId);
  const driftQuery = useAdminDriftQuery(token, showDrift);
  const move = useOrgMove(token);
  const actions = useOrgActions(token, selectedOrgId);

  const movingUser = move.moveUserId
    ? ((usersQuery.data ?? []).find((row) => row.userId === move.moveUserId) ??
      null)
    : null;

  const deleteOrgAndClear = async () => {
    const result = await actions.deleteOrg();
    if (result?.deleted) {
      setSelectedOrgId(null);
    } else if (result) {
      notify.error(result.reason || "Organisation still has linked records.");
    }
  };

  const closeMoveDialog = () => {
    move.setMoveUserId(null);
    move.setTargetOrgId("");
    setSelectedUserId(null);
  };

  return {
    token,
    search,
    setSearch,
    selectedOrgId,
    setSelectedOrgId,
    includeClients,
    toggleClients: () => setIncludeClients((value) => !value),
    selectedUserId,
    setSelectedUserId,
    moveUserId: move.moveUserId,
    setMoveUserId: (id: string | null) => {
      move.setMoveUserId(id);
      if (id === null) {
        setSelectedUserId(null);
      }
    },
    targetOrgId: move.targetOrgId,
    setTargetOrgId: move.setTargetOrgId,
    moveJobs: move.moveJobs,
    setMoveJobs: move.setMoveJobs,
    movingUser,
    showDrift,
    setShowDrift,
    newPassword: actions.newPassword,
    orgsQuery,
    allOrgsQuery,
    allOrgs: allOrgsQuery.data ?? [],
    orgQuery,
    usersQuery,
    allUsersQuery,
    clientsUnavailable: allUsersQuery.isPending || allUsersQuery.isError,
    jobsUnavailable: jobsQuery.isPending || jobsQuery.isError,
    jobsQuery,
    userSearchQ,
    setUserSearchQ,
    userSearchQuery,
    recordUserId,
    setRecordUserId,
    userRecordQuery,
    recordJobId,
    setRecordJobId,
    jobRecordQuery,
    driftQuery,
    previewQuery: move.previewQuery,
    isMutating: actions.isMutating || move.isMoving,
    createOrg: actions.createOrg,
    assignCompany: actions.assignCompany,
    saveOrg: actions.saveOrg,
    deleteOrg: deleteOrgAndClear,
    confirmMove: async () => {
      await move.confirmMove();
      setSelectedUserId(null);
    },
    closeMoveDialog,
    changeRole: actions.changeRole,
    toggleActive: actions.toggleActive,
    detachClient: actions.detachClient,
    resetPassword: actions.resetPassword,
    createUser: actions.createUser,
  };
}
