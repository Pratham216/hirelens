import type { CoRecruiter } from "@/types/chat";
import type { FloatingDockViewModel } from "./floating-dock-helpers";

export function buildFloatingDockViewModel(options: {
  openConversations: FloatingDockViewModel["openConversations"];
  coRecruiters: CoRecruiter[];
  currentUserId: string | null;
  minimizedFloatingIds: string[];
  unreadCounts: Record<string, number>;
  typingByConversation: Record<string, string[]>;
  onCloseFloating: (id: string) => void;
  onExpandFloating: (id: string) => void;
  onMinimizeFloating: (id: string) => void;
  isAllowedRoute: boolean;
  isMessagingPanelOpen: boolean;
  findDirectConversation: FloatingDockViewModel["findDirectConversation"];
  floatingWindowIds: string[];
  hasUnread: boolean;
  isConversationsLoading: boolean;
  onCloseMessaging: () => void;
  onNewChat: () => void;
  onNewChatFromCollapsed: () => void;
  onToggleMessaging: () => void;
  onStartChat: (otherUserId: string) => void;
  sortedRecruitersList: FloatingDockViewModel["sortedRecruitersList"];
  starting: string | null;
  unreadPeopleBadge: number;
  userInitials: string;
  showNewChat: boolean;
  filteredRecruiters: FloatingDockViewModel["filteredRecruiters"];
  search: string;
  onCloseNewChat: () => void;
  onSearchChange: (value: string) => void;
  onSelectRecruiter: (otherUserId: string) => void;
}): FloatingDockViewModel {
  return { ...options };
}
