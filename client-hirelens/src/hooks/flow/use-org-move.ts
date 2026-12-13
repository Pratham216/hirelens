import { useState } from "react";
import { useOrgAdminMutations } from "@/hooks/mutation/use-org-admin-mutations";
import { useMovePreviewQuery } from "@/hooks/query/use-org-admin-queries";

export function useOrgMove(token: string | null) {
  const [moveUserId, setMoveUserId] = useState<string | null>(null);
  const [targetOrgId, setTargetOrgId] = useState("");
  const [moveJobs, setMoveJobs] = useState(true);
  const mutations = useOrgAdminMutations(token);
  const previewQuery = useMovePreviewQuery(
    token,
    moveUserId,
    targetOrgId,
    moveJobs
  );

  const confirmMove = async () => {
    if (!(moveUserId && targetOrgId)) {
      return;
    }
    await mutations.moveUser.mutateAsync({
      userId: moveUserId,
      targetOrganisationId: targetOrgId,
      moveJobs,
    });
    setMoveUserId(null);
    setTargetOrgId("");
  };

  return {
    moveUserId,
    setMoveUserId,
    targetOrgId,
    setTargetOrgId,
    moveJobs,
    setMoveJobs,
    previewQuery,
    confirmMove,
    isMoving: mutations.moveUser.isPending,
  };
}
