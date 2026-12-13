import { X } from "lucide-react";
import { IconButton } from "@/components/primitives/icon-button";
import { ModalFrame } from "@/components/primitives/modal-frame";
import { ErrorState, Loader } from "@/components/primitives/ui-kit";
import { useProxiedFileIframeSrc } from "@/hooks/media/use-file-preview";
import type { UploadedFile } from "@/types/candidate-profile";

interface FilePreviewModalProps {
  file: UploadedFile;
  onClose: () => void;
}

export function FilePreviewModal({ file, onClose }: FilePreviewModalProps) {
  const { src, isLoading, error, downloadUrl } = useProxiedFileIframeSrc(
    file.url
  );

  return (
    <ModalFrame
      className="max-w-4xl overflow-hidden"
      description={`Preview ${file.name}`}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      open
      title={file.name}
    >
      <div className="flex w-full flex-col overflow-hidden">
        <div className="flex items-center justify-between border-border border-b bg-white px-5 py-3.5">
          <span className="max-w-md truncate font-semibold text-fg text-sm">
            {file.name}
          </span>
          <IconButton label="Close preview" onClick={onClose} size="xs">
            <X className="h-5 w-5" />
          </IconButton>
        </div>
        <div className="h-75vh w-full bg-surface-muted">
          {isLoading ? (
            <Loader fullPage={false} message="Loading preview..." />
          ) : null}
          {error ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-4 py-8">
              <ErrorState error={error} title="Preview failed" variant="bare" />
              {downloadUrl ? (
                <a
                  className="font-medium text-brand-500 text-sm underline"
                  download
                  href={downloadUrl}
                >
                  Download original
                </a>
              ) : null}
            </div>
          ) : null}
          {src ? (
            <iframe
              className="h-full w-full border-none"
              src={src}
              title={file.name}
            />
          ) : null}
        </div>
      </div>
    </ModalFrame>
  );
}
