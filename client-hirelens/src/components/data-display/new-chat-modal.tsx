import { cn } from "@hirelens/client-utils/cn";
import { avatarTint } from "@/utils/format/avatar-tint";
import { getNameInitials } from "@hirelens/shared-utils/name-initials";
import { Plus, X } from "lucide-react";
import { SearchField } from "@/components/forms/search-field";
import { CardButton } from "@/components/primitives/card-button";
import { IconButton } from "@/components/primitives/icon-button";
import { ModalFrame } from "@/components/primitives/modal-frame";

import type { CoRecruiter } from "@/types/chat";
import { resolveCoRecruiterName } from "@/utils/format/names";

export interface NewChatModalProps {
  search: string;
  onSearchChange: (value: string) => void;
  onClose: () => void;
  filteredRecruiters: CoRecruiter[];
  starting: string | null;
  onSelectRecruiter: (otherUserId: string) => void;
}

export function NewChatModal({
  search,
  onSearchChange,
  onClose,
  filteredRecruiters,
  starting,
  onSelectRecruiter,
}: NewChatModalProps) {
  return (
    <ModalFrame
      className="max-w-md overflow-hidden"
      description="Search recruiters to start a conversation"
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      open
      title="Start a new chat"
    >
      <div className="flex w-full flex-col overflow-hidden">
        <div className="flex items-center justify-between border-border border-b px-5 py-4">
          <h3 className="mb-2 font-semibold text-fg text-lg">
            Start a new chat
          </h3>
          <IconButton label="Close new chat" onClick={onClose}>
            <X className="h-4 w-4" />
          </IconButton>
        </div>
        <div className="px-5 py-3">
          <SearchField
            autoFocus
            icon="lucide"
            onChange={onSearchChange}
            placeholder="Search recruiters…"
            shape="rounded"
            value={search}
          />
        </div>
        <ul className="max-h-72 overflow-y-auto px-3 pb-4">
          {filteredRecruiters.length === 0 ? (
            <li className="py-6 text-center text-fg-muted text-sm">
              No recruiters found
            </li>
          ) : (
            filteredRecruiters.map((recruiter) => (
              <li key={recruiter._id}>
                <CardButton
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={starting === recruiter._id}
                  onClick={() => {
                    onSelectRecruiter(recruiter._id);
                  }}
                >
                  <div
                    className={cn(
                      "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full font-semibold text-sm uppercase",
                      avatarTint(resolveCoRecruiterName(recruiter, recruiter._id))
                    )}
                  >
                    {getNameInitials(
                      resolveCoRecruiterName(recruiter, recruiter._id)
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-fg text-sm">
                      {resolveCoRecruiterName(recruiter, recruiter._id)}
                    </p>
                    <p className="truncate text-fg-muted text-xs">
                      {recruiter.email}
                    </p>
                  </div>
                  {starting === recruiter._id ? (
                    <span className="text-brand-400 text-xs">Opening…</span>
                  ) : (
                    <Plus className="h-4 w-4 flex-shrink-0 text-brand-400" />
                  )}
                </CardButton>
              </li>
            ))
          )}
        </ul>
      </div>
    </ModalFrame>
  );
}
