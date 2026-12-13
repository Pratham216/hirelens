import { NewChatModal } from "@/components/data-display/new-chat-modal";
import type { ChatConversation, CoRecruiter } from "@/types/chat";
import { FloatingChatWindow } from "./floating-dock-chat-window";
import type { FloatingDockViewModel } from "./floating-dock-helpers";
import { MessagingPanelCollapsed } from "./floating-dock-messaging-panel-collapsed";
import { MessagingPanelExpanded } from "./floating-dock-messaging-panel-expanded";

interface FloatingChatWindowsProps {
  openConversations: ChatConversation[];
  coRecruiters: CoRecruiter[];
  currentUserId: string;
  minimizedFloatingIds: string[];
  unreadCounts: Record<string, number>;
  typingByConversation: Record<string, string[]>;
  onClose: (id: string) => void;
  onExpand: (id: string) => void;
  onMinimize: (id: string) => void;
}

function FloatingChatWindows({
  openConversations,
  coRecruiters,
  currentUserId,
  minimizedFloatingIds,
  unreadCounts,
  typingByConversation,
  onClose,
  onExpand,
  onMinimize,
}: FloatingChatWindowsProps) {
  return (
    <>
      {openConversations.map((conv) => (
        <div className="pointer-events-auto" key={conv._id}>
          <FloatingChatWindow
            conversation={conv}
            coRecruiters={coRecruiters}
            currentUserId={currentUserId}
            minimized={minimizedFloatingIds.includes(conv._id)}
            onClose={() => onClose(conv._id)}
            onExpand={() => onExpand(conv._id)}
            onMinimize={() => onMinimize(conv._id)}
            typingUserIds={typingByConversation[conv._id] || []}
            unreadCount={unreadCounts[conv._id] || 0}
          />
        </div>
      ))}
    </>
  );
}

export interface FloatingDockViewProps {
  model: FloatingDockViewModel;
}

export function FloatingDockView({ model }: FloatingDockViewProps) {
  return (
    <aside
      aria-label="Pinned messaging dock"
      className="pointer-events-none fixed right-4 bottom-0 z-50 hidden items-end gap-2 md:flex"
      id="floating-messaging-dock"
    >
      <FloatingChatWindows
        coRecruiters={model.coRecruiters}
        currentUserId={model.currentUserId || ""}
        minimizedFloatingIds={model.minimizedFloatingIds}
        onClose={model.onCloseFloating}
        onExpand={model.onExpandFloating}
        onMinimize={model.onMinimizeFloating}
        openConversations={model.openConversations}
        typingByConversation={model.typingByConversation}
        unreadCounts={model.unreadCounts}
      />

      {model.isAllowedRoute && (
        <div className="pointer-events-auto flex w-75 flex-col">
          {model.isMessagingPanelOpen ? (
            <MessagingPanelExpanded
              currentUserId={model.currentUserId}
              findDirectConversation={model.findDirectConversation}
              floatingWindowIds={model.floatingWindowIds}
              hasUnread={model.hasUnread}
              isConversationsLoading={model.isConversationsLoading}
              minimizedFloatingIds={model.minimizedFloatingIds}
              onClose={model.onCloseMessaging}
              onNewChat={model.onNewChat}
              onStartChat={model.onStartChat}
              sortedRecruitersList={model.sortedRecruitersList}
              starting={model.starting}
              unreadPeopleBadge={model.unreadPeopleBadge}
              userInitials={model.userInitials}
            />
          ) : (
            <MessagingPanelCollapsed
              hasUnread={model.hasUnread}
              onNewChat={model.onNewChatFromCollapsed}
              onToggle={model.onToggleMessaging}
              unreadPeopleBadge={model.unreadPeopleBadge}
              userInitials={model.userInitials}
            />
          )}
        </div>
      )}

      {model.showNewChat && (
        <NewChatModal
          filteredRecruiters={model.filteredRecruiters}
          onClose={model.onCloseNewChat}
          onSearchChange={model.onSearchChange}
          onSelectRecruiter={model.onSelectRecruiter}
          search={model.search}
          starting={model.starting}
        />
      )}
    </aside>
  );
}
