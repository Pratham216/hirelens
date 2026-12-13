import { useRef, useState } from "react";
import { USER_ROLES } from "@/constants/user-roles";
import { useIsCandidateFavorite } from "@/hooks/flow/use-favorites";
import { useUserData } from "@/hooks/query/use-user";
import { notify } from "@/services/notify";
import type { CandidateData, UploadedFile } from "@/types/candidate-profile";
import { canFlagCandidate } from "@/utils/validate/guards";
import { useToggleFavoriteMutation } from "./favorites-helpers";

export interface UseCandidateRightPanelStateOptions {
  candidateData: CandidateData;
  candidateId: string | null;
}

export function useCandidateRightPanelState({
  candidateData,
  candidateId,
}: UseCandidateRightPanelStateOptions) {
  const userQuery = useUserData();
  const isClient = userQuery.data?.role === USER_ROLES.CLIENT;
  const userEmailLower = userQuery.data?.email?.toLowerCase().trim();
  const canFlagCandidates = canFlagCandidate(userEmailLower);

  const [isFlagModalOpen, setIsFlagModalOpen] = useState(false);
  const [isNotShortlistedDialogOpen, setIsNotShortlistedDialogOpen] =
    useState(false);
  const [notShortlistedFeedback, setNotShortlistedFeedback] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>(
    candidateData.uploadedFiles || []
  );

  const isCandidateFavorite = useIsCandidateFavorite();
  const isFav = candidateData
    ? isCandidateFavorite({
        _id: candidateId || undefined,
        email: candidateData.email,
      })
    : false;
  const { mutate: toggleFavoriteMutation } = useToggleFavoriteMutation();

  const uploadedFilesSignature = (candidateData.uploadedFiles || [])
    .map((file) => file._id || file.url)
    .join("|");

  const filesSyncKey = `${candidateId}|${uploadedFilesSignature}`;
  const syncedFilesKeyRef = useRef(filesSyncKey);
  if (syncedFilesKeyRef.current !== filesSyncKey) {
    syncedFilesKeyRef.current = filesSyncKey;
    setUploadedFiles(candidateData.uploadedFiles || []);
  }

  const handleFavoriteToggle = () => {
    const email = candidateData?.email;
    const key = isFav ? candidateId || email : email;
    if (!key) {
      notify.error("An email is required to star a candidate.");
      return;
    }

    toggleFavoriteMutation({
      idOrEmail: key,
      email,
      candidateId: candidateId || undefined,
      desiredFavorite: !isFav,
    });
  };

  return {
    isClient,
    canFlagCandidates,
    isFav,
    isFlagModalOpen,
    setIsFlagModalOpen,
    isNotShortlistedDialogOpen,
    setIsNotShortlistedDialogOpen,
    notShortlistedFeedback,
    setNotShortlistedFeedback,
    uploadedFiles,
    setUploadedFiles,
    handleFavoriteToggle,
  };
}
