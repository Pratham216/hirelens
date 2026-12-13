import { Trash2 } from "lucide-react";
import type React from "react";
import { IconButton } from "@/components/primitives/icon-button";
import { LinkButton } from "@/components/primitives/link-button";
import type { UploadedFile } from "@/types/candidate-profile";

export interface ResumeViewerFileRowProps {
  file: UploadedFile;
  isDeleting: boolean;
  onPreview: (file: UploadedFile) => void;
  onDelete: (file: UploadedFile) => void;
}

export const ResumeViewerFileRow: React.FC<ResumeViewerFileRowProps> = ({
  file,
  isDeleting,
  onPreview,
  onDelete,
}) => (
  <li
    className="group flex min-w-0 items-center justify-between gap-2 rounded-md border border-border px-2 py-2 transition-colors hover:bg-surface-muted"
    key={file._id || file.url}
  >
    <span className="min-w-0 flex-1 truncate text-left">
      <LinkButton
        emphasis="strong"
        onClick={() => onPreview(file)}
        title={file.name}
      >
        {file.name}
      </LinkButton>
    </span>
    <IconButton
      disabled={isDeleting || !file._id}
      label={`Delete ${file.name}`}
      onClick={() => {
        onDelete(file);
      }}
      shape="rounded"
      size="xs"
      tone="danger-soft"
      type="button"
    >
      {isDeleting ? (
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-danger-500 border-t-transparent" />
      ) : (
        <Trash2 className="h-4 w-4" />
      )}
    </IconButton>
  </li>
);
