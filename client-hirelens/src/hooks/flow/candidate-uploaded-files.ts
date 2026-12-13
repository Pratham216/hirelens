import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { deleteCandidateUploadedFile } from "@/services/candidate-profile/delete-candidate-uploaded-file";
import { notify } from "@/services/notify";
import type { ApiResponse, UploadedFile } from "@/types/candidate-profile";
import {
  toastRejectedFileTypes,
  toastUploadResults,
} from "@/utils/error/processing-toasts";
import {
  filterValidSizedFiles,
  getOversizedFilesError,
  isAllowedFile,
  uploadCandidateFiles,
} from "@/utils/file/upload";
import { candidateProfileQueryKey } from "@/utils/storage/cache";

export interface UseCandidateUploadedFilesParams {
  candidateId: string | null;
  files: UploadedFile[];
  onFilesChange: (files: UploadedFile[]) => void;
}

export function useCandidateUploadedFiles({
  candidateId,
  files,
  onFilesChange,
}: UseCandidateUploadedFilesParams) {
  const queryClient = useQueryClient();
  const [isUploading, setIsUploading] = useState(false);
  const [deletingFileId, setDeletingFileId] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const applyFilesChange = (nextFiles: UploadedFile[]) => {
    onFilesChange(nextFiles);
    if (candidateId) {
      queryClient.setQueryData<ApiResponse>(
        candidateProfileQueryKey(candidateId),
        (old) => {
          if (!old?.data) {
            return old;
          }
          return {
            ...old,
            data: {
              ...old.data,
              uploadedFiles: nextFiles,
            },
          };
        }
      );
    }
  };

  const handleFilesSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setUploadError(null);
    const selected = Array.from(event.target.files || []);
    event.target.value = "";

    if (selected.length === 0) {
      return;
    }
    if (!candidateId) {
      notify.error("Candidate not found");
      return;
    }

    const allowed = selected.filter(isAllowedFile);
    toastRejectedFileTypes(selected.length, allowed.length);

    const oversizedError = getOversizedFilesError(allowed);
    if (oversizedError) {
      setUploadError(oversizedError);
    }

    const validFiles = filterValidSizedFiles(allowed);
    if (validFiles.length === 0) {
      return;
    }

    setIsUploading(true);
    await uploadCandidateFiles(candidateId, validFiles).then(
      ({ uploadedList: uploaded, failedCount: failed }) => {
        setUploadError(null);
        if (uploaded.length > 0) {
          applyFilesChange([...files, ...uploaded]);
        }
        toastUploadResults(uploaded.length, failed);
        setIsUploading(false);
      },
      (error) => {
        setIsUploading(false);
        throw error;
      }
    );
  };

  const handleDeleteFile = async (file: UploadedFile) => {
    if (!(candidateId && file._id)) {
      notify.error("Unable to delete this file");
      return;
    }

    setDeletingFileId(file._id);
    await deleteCandidateUploadedFile(candidateId, file._id).then(
      (response) => {
        if (response.statusCode !== 200) {
          notify.error(response.message || "Failed to delete file");
          setDeletingFileId(null);
          return;
        }
        applyFilesChange(files.filter((item) => item._id !== file._id));
        if (previewFile?._id === file._id) {
          setPreviewFile(null);
        }
        notify.success("File deleted successfully");
        setDeletingFileId(null);
      },
      (error) => {
        notify.error(
          error instanceof Error ? error.message : "Failed to delete file"
        );
        setDeletingFileId(null);
      }
    );
  };

  return {
    deletingFileId,
    handleDeleteFile,
    handleFilesSelected,
    isUploading,
    previewFile,
    setPreviewFile,
    uploadError,
  };
}
