import { cn } from "@hirelens/client-utils/cn";

import { Download } from "lucide-react";
import type { ChatAttachment } from "@/types/chat";
import { formatFileSize, getFileTypeVisual } from "@/utils/file/proxy";

export interface AttachmentCardProps {
  attachment: ChatAttachment;
  isOwn: boolean;
}

export interface FileTypeIconProps {
  mimeType: string;
  fileName?: string;
  size?: "sm" | "md";
}

export function FileTypeIcon({
  mimeType,
  fileName,
  size = "sm",
}: FileTypeIconProps) {
  const { badge, tileClass, textClass } = getFileTypeVisual(mimeType, fileName);
  const box = size === "md" ? "h-8 w-8 text-xs" : "h-6 w-6 text-xs";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded font-bold leading-none",
        box,
        tileClass,
        textClass
      )}
      title={badge}
    >
      {badge}
    </div>
  );
}

export function AttachmentCard({ attachment, isOwn }: AttachmentCardProps) {
  const isImage = attachment.mimeType.startsWith("image/");

  return (
    <div
      className={cn(
        "mb-1 max-w-64 overflow-hidden rounded-xl",
        isImage
          ? "bg-transparent"
          : isOwn
            ? "border border-white/15 bg-white/10"
            : "border border-border bg-surface-muted"
      )}
    >
      {isImage ? (
        <img
          alt={attachment.fileName}
          className="h-auto w-full object-cover"
          height={240}
          src={attachment.url}
          width={240}
        />
      ) : (
        <a
          className="flex cursor-pointer items-center gap-2 px-2.5 py-2 no-underline"
          href={attachment.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          <FileTypeIcon
            fileName={attachment.fileName}
            mimeType={attachment.mimeType}
            size="sm"
          />
          <div className="min-w-0 flex-1">
            <div
              className={cn(
                "truncate text-sm leading-tight",
                isOwn ? "text-white" : "text-fg"
              )}
            >
              {attachment.fileName}
            </div>
            <div
              className={cn(
                "text-xs leading-tight",
                isOwn ? "text-brand-200" : "text-fg-muted"
              )}
            >
              {formatFileSize(attachment.fileSize)}
            </div>
          </div>
          <Download
            className={cn(
              "h-3.5 w-3.5 shrink-0",
              isOwn ? "text-brand-200" : "text-fg-muted"
            )}
          />
        </a>
      )}
    </div>
  );
}
