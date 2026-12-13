import { cn } from "@hirelens/client-utils/cn";
import { avatarTint } from "@/utils/format/avatar-tint";
import { getNameInitials } from "@hirelens/shared-utils/name-initials";
import { ChevronDown, SquarePen, User } from "lucide-react";
import { CardButton } from "@/components/primitives/card-button";
import { IconButton } from "@/components/primitives/icon-button";
import { MenuItemButton } from "@/components/primitives/menu-item-button";
import type { ChatConversation, CoRecruiter } from "@/types/chat";
import { getChatMessagePreview } from "@/utils/feedback/previews";
import { formatChatExactTime } from "@/utils/format/date-time";
import { resolveCoRecruiterName } from "@/utils/format/names";
import { getUnreadForRecruiter } from "@/utils/storage/unread";

interface RecruitersListContentProps {
  isConversationsLoading: boolean;
  sortedRecruitersList: CoRecruiter[];
  findDirectConversation: (otherUserId: string) => ChatConversation | undefined;
  floatingWindowIds: string[];
  minimizedFloatingIds: string[];
  currentUserId: string | null;
  starting: string | null;
  onStartChat: (otherUserId: string) => void;
}

function RecruitersListContent({
  isConversationsLoading,
  sortedRecruitersList,
  findDirectConversation,
  floatingWindowIds,
  minimizedFloatingIds,
  currentUserId,
  starting,
  onStartChat,
}: RecruitersListContentProps) {
  if (isConversationsLoading) {
    return (
      <div className="bg-white p-6 text-center text-fg-muted text-sm">
        Loading…
      </div>
    );
  }

  if (sortedRecruitersList.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 bg-white px-4 py-10 text-center">
        <User className="h-8 w-8 text-fg-muted" />
        <p className="text-fg-muted text-sm">No recruiters found</p>
      </div>
    );
  }

  return (
    <ul className="bg-white">
      {sortedRecruitersList.map((recruiter) => {
        const name = resolveCoRecruiterName(recruiter, recruiter._id);
        const existing = findDirectConversation(recruiter._id);
        const isOpen =
          !!existing &&
          floatingWindowIds.includes(existing._id) &&
          !minimizedFloatingIds.includes(existing._id);
        const unread = getUnreadForRecruiter(existing, isOpen, currentUserId);
        const preview =
          getChatMessagePreview(existing?.lastMessage) || "start a new chat";

        return (
          <li key={recruiter._id}>
            <MenuItemButton
              onClick={() => {
                onStartChat(recruiter._id);
              }}
              type="button"
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full font-semibold text-sm uppercase",
                    avatarTint(name)
                  )}
                >
                  {getNameInitials(name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate font-medium text-fg text-sm">
                      {name}
                    </span>
                    <div className="flex flex-shrink-0 items-center gap-1.5">
                      {existing?.lastMessage?.createdAt && (
                        <span className="font-normal text-fg-muted/70 text-xs">
                          {formatChatExactTime(existing.lastMessage.createdAt)}
                        </span>
                      )}
                      {unread > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1.5 font-bold text-white text-xs">
                          {unread > 99 ? "99+" : unread}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-0.5 truncate font-normal text-fg-muted/70 text-xs">
                    {starting === recruiter._id ? "Opening…" : preview}
                  </p>
                </div>
              </div>
            </MenuItemButton>
          </li>
        );
      })}
    </ul>
  );
}

export interface MessagingPanelExpandedProps {
  userInitials: string;
  hasUnread: boolean;
  unreadPeopleBadge: number;
  onClose: () => void;
  onNewChat: () => void;
  isConversationsLoading: boolean;
  sortedRecruitersList: CoRecruiter[];
  findDirectConversation: (otherUserId: string) => ChatConversation | undefined;
  floatingWindowIds: string[];
  minimizedFloatingIds: string[];
  currentUserId: string | null;
  starting: string | null;
  onStartChat: (otherUserId: string) => void;
}

export function MessagingPanelExpanded({
  userInitials,
  hasUnread,
  unreadPeopleBadge,
  onClose,
  onNewChat,
  isConversationsLoading,
  sortedRecruitersList,
  findDirectConversation,
  floatingWindowIds,
  minimizedFloatingIds,
  currentUserId,
  starting,
  onStartChat,
}: MessagingPanelExpandedProps) {
  return (
    <div className="isolate flex max-h-520-70vh flex-col overflow-hidden rounded-t-lg border border-brand-200 border-b-0 bg-white shadow-xl">
      <div className="flex min-h-13 shrink-0 items-center gap-2 border-brand-200 border-b bg-brand-100 px-3 py-2.5 text-fg">
        <CardButton
          aria-label="Collapse messaging"
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left transition-colors hover:opacity-90"
          onClick={onClose}
        >
          <div className="relative flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand-500 font-semibold text-sm text-white">
            {userInitials}
            <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-brand-100 bg-success-500" />
          </div>
          <span className="min-w-0 flex-1 font-semibold text-sm">
            Messaging
          </span>
          {hasUnread && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-danger-500 px-1.5 font-bold text-white text-xs">
              {unreadPeopleBadge > 99 ? "99+" : unreadPeopleBadge}
            </span>
          )}
        </CardButton>
        <IconButton
          label="New message"
          onClick={onNewChat}
          shape="rounded"
          size="xs"
        >
          <SquarePen className="h-4 w-4 text-fg-muted" />
        </IconButton>
        <IconButton
          label="Collapse messaging"
          onClick={onClose}
          shape="rounded"
          size="xs"
        >
          <ChevronDown className="h-4 w-4 text-fg-muted" />
        </IconButton>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto bg-white">
        <RecruitersListContent
          currentUserId={currentUserId}
          findDirectConversation={findDirectConversation}
          floatingWindowIds={floatingWindowIds}
          isConversationsLoading={isConversationsLoading}
          minimizedFloatingIds={minimizedFloatingIds}
          onStartChat={onStartChat}
          sortedRecruitersList={sortedRecruitersList}
          starting={starting}
        />
      </div>
    </div>
  );
}
