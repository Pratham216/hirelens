import type { ChangeEvent } from "react";
import { useCallback, useRef, useState } from "react";
import { useInterval } from "usehooks-ts";
import { uploadFileToS3 } from "@/services/s3-upload.service";
import type { ChatAttachment } from "@/types/chat";
import { formatFileSize } from "@/utils/file/proxy";
import { MAX_FILE_SIZE } from "@/utils/file/upload";

export function useFileAttachment(
  onSend: (content: string, attachment?: ChatAttachment | null) => void,
  disabled?: boolean
) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const previewUrlRef = useRef<string | null>(null);

  const revokePreviewUrl = useCallback(() => {
    const prev = previewUrlRef.current;
    previewUrlRef.current = null;
    if (prev) {
      URL.revokeObjectURL(prev);
    }
  }, []);

  const setPreviewUrlTracked = useCallback((next: string | null) => {
    previewUrlRef.current = next;
    setPreviewUrl(next);
  }, []);

  const resetFileState = useCallback(() => {
    revokePreviewUrl();
    setSelectedFile(null);
    setPreviewUrl(null);
    setUploadProgress(0);
    setUploadError(null);
    setIsUploading(false);
  }, [revokePreviewUrl]);

  const handleFileSelect = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) {
        return;
      }

      setUploadError(null);

      if (file.size > MAX_FILE_SIZE) {
        setUploadError(
          `File exceeds 200 MB limit (${formatFileSize(file.size)})`
        );
        e.target.value = "";
        return;
      }

      revokePreviewUrl();
      setSelectedFile(file);
      if (file.type.startsWith("image/")) {
        setPreviewUrlTracked(URL.createObjectURL(file));
      } else {
        setPreviewUrl(null);
      }
    },
    [revokePreviewUrl, setPreviewUrlTracked]
  );

  const handleSendFile = useCallback(
    async (caption = "") => {
      if (!selectedFile || isUploading || disabled) {
        return;
      }

      setIsUploading(true);
      setUploadProgress(0);
      setUploadError(null);

      await uploadFileToS3({
        file: selectedFile,
        maxFileSize: MAX_FILE_SIZE,
        onProgress: setUploadProgress,
      }).then(
        (publicUrl) => {
          const attachment: ChatAttachment = {
            url: publicUrl,
            fileName: selectedFile.name,
            fileSize: selectedFile.size,
            mimeType: selectedFile.type || "application/octet-stream",
          };

          onSend(caption.trim(), attachment);
          resetFileState();
          setIsUploading(false);
        },
        (error) => {
          setUploadError(
            error instanceof Error ? error.message : "Upload failed"
          );
          setIsUploading(false);
        }
      );
    },
    [selectedFile, isUploading, disabled, onSend, resetFileState]
  );

  return {
    selectedFile,
    previewUrl,
    uploadProgress,
    uploadError,
    isUploading,
    resetFileState,
    handleFileSelect,
    handleSendFile,
    revokePreviewUrl,
  };
}

const TYPING_HEARTBEAT_MS = 2000;

export function useTypingHeartbeat(
  content: string,
  onStartTyping: () => void,
  _onStopTyping: () => void
) {
  const hasContent = content.trim().length > 0;

  useInterval(
    () => {
      onStartTyping();
    },
    hasContent ? TYPING_HEARTBEAT_MS : null
  );
}
