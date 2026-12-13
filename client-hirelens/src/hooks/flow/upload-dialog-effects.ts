import type React from "react";
import { useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { notify } from "@/services/notify";
import {
  clearFailedResumes,
  getFailedResumes,
} from "@/store/stores/failed-resumes-store";
import type { UploadCvResponses, UploadProgress } from "@/types/job";
import { buildInitialProgress } from "@/utils/file/upload";
import { restoreFailedResumesForRetry } from "@/utils/validate/checks";
import { useUploadScrollMaintenance } from "./upload-scroll-maintenance";

export interface UseUploadDialogEffectsParams {
  isOpen: boolean;
  initialFiles: File[];
  jobId: string;
  isUploadingCv: boolean;
  isGrading: boolean;
  actionButtonsRef: React.RefObject<HTMLDivElement | null>;
  shouldMaintainScrollPosition: boolean;
  setShouldMaintainScrollPosition: (value: boolean) => void;
  setUploadedResumes: (files: File[]) => void;
  setUploadProgress: React.Dispatch<React.SetStateAction<UploadProgress>>;
  setUploadCvResponses: React.Dispatch<React.SetStateAction<UploadCvResponses>>;
  setIsSuccess: (value: boolean) => void;
}

export function useUploadDialogEffects({
  isOpen,
  initialFiles,
  jobId,
  isUploadingCv,
  isGrading,
  actionButtonsRef,
  shouldMaintainScrollPosition,
  setShouldMaintainScrollPosition,
  setUploadedResumes,
  setUploadProgress,
  setUploadCvResponses,
  setIsSuccess,
}: UseUploadDialogEffectsParams) {
  const location = useLocation();
  const navigate = useNavigate();

  useUploadScrollMaintenance({
    isUploadingCv,
    isGrading,
    actionButtonsRef,
    shouldMaintainScrollPosition,
    setShouldMaintainScrollPosition,
  });

  const prevInitialOpenRef = useRef(isOpen);
  const prevInitialFilesRef = useRef(initialFiles);
  const prevRetryKeyRef = useRef<string | null>(null);
  if (
    isOpen &&
    initialFiles.length > 0 &&
    (isOpen !== prevInitialOpenRef.current ||
      initialFiles !== prevInitialFilesRef.current)
  ) {
    prevInitialOpenRef.current = isOpen;
    prevInitialFilesRef.current = initialFiles;
    setUploadedResumes(initialFiles);
    setUploadProgress(buildInitialProgress(initialFiles));
    setUploadCvResponses({});
  } else {
    if (isOpen !== prevInitialOpenRef.current) {
      prevInitialOpenRef.current = isOpen;
    }
    if (initialFiles !== prevInitialFilesRef.current) {
      prevInitialFilesRef.current = initialFiles;
    }
  }

  const retryKey = `${location.search}|${jobId}`;
  if (prevRetryKeyRef.current !== retryKey) {
    prevRetryKeyRef.current = retryKey;
    const params = new URLSearchParams(location.search);
    if (params.get("retry") === "true") {
      restoreFailedResumesForRetry(
        jobId,
        setUploadedResumes,
        setUploadProgress,
        setUploadCvResponses,
        setIsSuccess,
        () => {
          navigate(
            { pathname: location.pathname, search: "" },
            { replace: true }
          );
        },
        { getFailedResumes, clearFailedResumes }
      ).then((restoreError) => {
        if (restoreError) {
          notify.error(restoreError);
        }
      });
    }
  }
}
