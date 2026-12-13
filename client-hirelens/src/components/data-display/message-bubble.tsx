import { cn } from "@hirelens/client-utils/cn";
import { Ban, Check, CheckCheck, ChevronDown, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ChatMessage } from "@/types/chat";
import { formatChatExactTime } from "@/utils/format/date-time";
import { AttachmentCard } from "./attachment-card";
import { DeleteMessageDialog } from "./delete-message-dialog";

function MessageTicks({
  message,
  recipients,
}: {
  message: ChatMessage;
  recipients: string[];
}) {
  const othersRead =
    recipients.length > 0 &&
    recipients.every((r) => message.readBy.includes(r));
  return othersRead ? (
    <CheckCheck aria-label="Read" className="h-3.5 w-3.5 text-signal-300" />
  ) : (
    <Check aria-label="Sent" className="h-3.5 w-3.5 text-white/60" />
  );
}

export interface MessageBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
  senderName?: string;
  recipients?: string[];
  /** True when the previous message came from the same sender. */
  isContinuation?: boolean;
  onDelete?: (message: ChatMessage) => Promise<void> | void;
  onDeleteForMe?: (message: ChatMessage) => void;
}

export function MessageBubble({
  message,
  isOwn,
  senderName = "",
  recipients = [],
  isContinuation = false,
  onDelete,
  onDeleteForMe,
}: MessageBubbleProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [menuOpen]);
  const [deleting, setDeleting] = useState(false);
  const isDeleted = Boolean(message.deletedAt);
  const time = formatChatExactTime(message.createdAt);
  const isImageOnly =
    !isDeleted &&
    Boolean(message.attachment?.mimeType.startsWith("image/")) &&
    !message.content;
  const canDeleteForEveryone = isOwn && !isDeleted && Boolean(onDelete);
  const hasMenu = canDeleteForEveryone || Boolean(onDeleteForMe);

  const handleDelete = async () => {
    if (!onDelete) {
      return;
    }
    setDeleting(true);
    try {
      await onDelete(message);
    } finally {
      setDeleting(false);
      setConfirming(false);
    }
  };

  return (
    <div
      className={cn(
        "group flex w-full flex-col",
        isOwn ? "items-end" : "items-start",
        isContinuation ? "mt-1" : "mt-4"
      )}
    >
      <div
        className={cn(
          "flex max-w-[72%] items-center gap-1.5",
          isOwn ? "flex-row-reverse" : "flex-row"
        )}
      >
        <div
          className={cn(
            "relative min-w-0 rounded-2xl text-sm leading-relaxed",
            isImageOnly ? "p-1" : "px-3.5 py-2",
            isDeleted
              ? "border border-border border-dashed bg-transparent text-fg-muted"
              : isOwn
                ? "bg-brand-700 text-white"
                : "border border-border bg-white text-fg shadow-2xs",
            !isContinuation && (isOwn ? "rounded-br-md" : "rounded-bl-md")
          )}
        >
          {hasMenu ? (
            <div className="absolute top-1 right-1 z-10" ref={menuRef}>
              <button
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Message options"
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full outline-none transition-opacity focus-visible:opacity-100 group-hover:opacity-100",
                  menuOpen ? "opacity-100" : "opacity-0",
                  isImageOnly
                    ? "bg-black/45 text-white hover:bg-black/60"
                    : isOwn && !isDeleted
                      ? "bg-brand-700 text-white/80 hover:text-white"
                      : "bg-white text-fg-muted hover:text-fg"
                )}
                onClick={() => setMenuOpen((open) => !open)}
                type="button"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
              {menuOpen ? (
                <div
                  className={cn(
                    "absolute top-7 min-w-40 overflow-hidden rounded-xl border border-border bg-white p-1 text-fg shadow-lg",
                    isOwn ? "right-0" : "left-0"
                  )}
                  role="menu"
                >
                  <button
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm outline-none hover:bg-surface-muted focus-visible:bg-surface-muted"
                    onClick={() => {
                      setMenuOpen(false);
                      setConfirming(true);
                    }}
                    role="menuitem"
                    type="button"
                  >
                    <Trash2 className="h-4 w-4 text-fg-muted" />
                    Delete
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          {!(isOwn || isDeleted) && senderName && !isContinuation ? (
            <div className="mb-0.5 font-semibold text-xs opacity-70">
              {senderName}
            </div>
          ) : null}

          {isDeleted ? (
            <span className="flex items-center gap-1.5 italic">
              <Ban aria-hidden="true" className="h-3.5 w-3.5" />
              {isOwn ? "You deleted this message" : "This message was deleted"}
            </span>
          ) : (
            <>
              {message.attachment ? (
                <AttachmentCard attachment={message.attachment} isOwn={isOwn} />
              ) : null}
              {message.content ? (
                <div className="whitespace-pre-wrap break-words">
                  {message.content}
                </div>
              ) : null}
            </>
          )}

          <div
            className={cn(
              "flex items-center justify-end gap-1 text-[11px] tabular-nums",
              isImageOnly ? "px-2 pt-1 pb-0.5" : "mt-0.5",
              isOwn && !isDeleted ? "text-white/60" : "text-fg-muted"
            )}
          >
            <span>{time}</span>
            {isOwn && !isDeleted ? (
              <MessageTicks message={message} recipients={recipients} />
            ) : null}
          </div>
        </div>

      </div>

      {confirming ? (
        <DeleteMessageDialog
          busy={deleting}
          canDeleteForEveryone={canDeleteForEveryone}
          onCancel={() => setConfirming(false)}
          onDeleteForEveryone={() => {
            handleDelete();
          }}
          onDeleteForMe={() => {
            setConfirming(false);
            onDeleteForMe?.(message);
          }}
        />
      ) : null}
    </div>
  );
}
