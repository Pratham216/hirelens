import type React from "react";
import { useCallback, useMemo } from "react";
import type { UploadCvResponses } from "@/types/job";

export function useSortedResumes(
  uploadedResumes: File[],
  uploadCvResponses: UploadCvResponses
) {
  return useMemo(() => {
    const getPriority = (file: File) => {
      const resp = uploadCvResponses[file.name];
      if (resp?.success === false) {
        return 2;
      }
      if (resp?.success === true) {
        return 0;
      }
      return 1;
    };
    return [...uploadedResumes].sort((a, b) => {
      const diff = getPriority(a) - getPriority(b);
      if (diff !== 0) {
        return diff;
      }
      return uploadedResumes.indexOf(a) - uploadedResumes.indexOf(b);
    });
  }, [uploadedResumes, uploadCvResponses]);
}

export function useFailedAndDuplicateCounts(
  uploadedResumes: File[],
  uploadCvResponses: UploadCvResponses
) {
  const failedResumes = useMemo(() => {
    return uploadedResumes.filter((file) => {
      const response = uploadCvResponses[file.name];
      return response?.success === false && !response?.isDuplicate;
    });
  }, [uploadedResumes, uploadCvResponses]);

  const duplicateCount = useMemo(() => {
    return uploadedResumes.filter((file) => {
      const response = uploadCvResponses[file.name];
      return response?.success === false && response?.isDuplicate === true;
    }).length;
  }, [uploadedResumes, uploadCvResponses]);

  return { failedResumes, duplicateCount };
}

export function useGradedCount(
  uploadedResumes: File[],
  gradingProgressMap: Record<
    string,
    { done?: boolean; progress?: number }
  > | null
) {
  return useMemo(() => {
    if (!gradingProgressMap) {
      return 0;
    }
    return uploadedResumes.reduce((acc, file) => {
      const entry = gradingProgressMap[file.name];
      if (entry?.done || entry?.progress === 100) {
        return acc + 1;
      }
      return acc;
    }, 0);
  }, [uploadedResumes, gradingProgressMap]);
}

export function useEnsureSourcedFromSelected(params: {
  sourcedFrom: string;
  setSourcedFromError: (value: string) => void;
  actionButtonsRef: React.RefObject<HTMLDivElement | null>;
  isSourcingOptionSelected: (source: string) => boolean;
  errorMessage: string;
}) {
  const {
    sourcedFrom,
    setSourcedFromError,
    actionButtonsRef,
    isSourcingOptionSelected,
    errorMessage,
  } = params;

  return useCallback(() => {
    if (isSourcingOptionSelected(sourcedFrom)) {
      setSourcedFromError("");
      return true;
    }

    setSourcedFromError(errorMessage);
    actionButtonsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
    return false;
  }, [
    sourcedFrom,
    setSourcedFromError,
    actionButtonsRef,
    isSourcingOptionSelected,
    errorMessage,
  ]);
}
