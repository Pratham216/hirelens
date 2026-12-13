import { Loader2, Send, X } from "lucide-react";
import { useCallback } from "react";
import { IconButton } from "@/components/primitives/icon-button";
import { Progress } from "@/components/primitives/ui-kit";
import { formatFileSize } from "@/utils/file/proxy";
import { FileTypeIcon } from "../data-display/attachment-card";

export function FilePreviewPanel({
  file,
  previewUrl,
  uploadProgress,
  isUploading,
  disabled,
  onCancel,
  onSendFile,
}: FilePreviewPanelProps) {
  const isImage = file.type.startsWith("image/");
  const focusSendButton = useCallback(
    (el: HTMLButtonElement | null) => {
      if (el && !isUploading) {
        el.focus();
      }
    },
    [isUploading]
  );

  return (
    <div className="px-2 py-2">
      <div className="inline-flex max-w-full items-center gap-2 rounded-lg border border-border bg-surface-muted px-2 py-1.5">
        {isImage && previewUrl ? (
          <img
            alt={file.name}
            className="h-6 w-6 shrink-0 rounded object-cover"
            height={24}
            src={previewUrl}
            width={24}
          />
        ) : (
          <FileTypeIcon fileName={file.name} mimeType={file.type} size="sm" />
        )}
        <div className="min-w-0 max-w-55">
          <div className="truncate text-fg text-sm leading-tight">
            {file.name}
          </div>
          <div className="text-fg-muted text-xs leading-tight">
            {formatFileSize(file.size)}
            {isUploading && ` — ${uploadProgress}%`}
          </div>
        </div>

        <IconButton
          disabled={isUploading}
          label="Cancel file"
          onClick={onCancel}
          type="button"
        >
          <X className="h-4 w-4" />
        </IconButton>

        <IconButton
          disabled={isUploading || disabled}
          label="Send file"
          onClick={onSendFile}
          ref={focusSendButton}
          tone="brand-tint"
          type="button"
        >
          {isUploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </IconButton>
      </div>

      {isUploading && (
        <Progress
          className="mt-2 max-w-xs"
          max={100}
          size="sm"
          tone="brand"
          value={uploadProgress}
        />
      )}
    </div>
  );
}

export interface FilePreviewPanelProps {
  file: File;
  previewUrl: string | null;
  uploadProgress: number;
  isUploading: boolean;
  disabled?: boolean;
  onCancel: () => void;
  onSendFile: () => void;
}
