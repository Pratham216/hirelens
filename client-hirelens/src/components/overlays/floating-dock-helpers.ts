import { getUserInitials } from "@hirelens/shared-utils/name-initials";
import { USER_ROLES } from "@/constants/user-roles";
import type { ChatConversation, CoRecruiter } from "@/types/chat";
import { computeSortedRecruiters } from "@/utils/filter/sort";
import {
  computeOpenConversations,
  findDirectConversation,
} from "@/utils/format/chat";
import {
  computeFilteredRecruiters,
  computeUnreadBadge,
  mergeUnreadOntoConversations,
} from "@/utils/storage/unread";

export interface FloatingDockModelInput {
  conversations: ChatConversation[];
  unreadCounts: Record<string, number>;
  currentUserId: string | null;
  coRecruiters: CoRecruiter[];
  search: string;
  floatingWindowIds: string[];
  minimizedFloatingIds: string[];
  userName: string | undefined;
}

export function computeFloatingDockModel({
  conversations,
  unreadCounts,
  currentUserId,
  coRecruiters,
  search,
  floatingWindowIds,
  minimizedFloatingIds,
  userName,
}: FloatingDockModelInput) {
  const conversationsWithUnread = mergeUnreadOntoConversations(
    conversations,
    unreadCounts,
    currentUserId
  );

  const unreadPeopleBadge = computeUnreadBadge(
    conversations,
    conversationsWithUnread,
    unreadCounts,
    floatingWindowIds,
    minimizedFloatingIds,
    currentUserId
  );

  const hasUnread = unreadPeopleBadge > 0;
  const userInitials = getUserInitials(userName);

  const recruitersList = coRecruiters.filter(
    (r) => r._id !== currentUserId && r.role !== USER_ROLES.CLIENT
  );

  const findDirectConv = (otherUserId: string) =>
    findDirectConversation(conversationsWithUnread, otherUserId, currentUserId);

  const sortedRecruitersList = computeSortedRecruiters(
    recruitersList,
    conversationsWithUnread,
    currentUserId
  );

  const filteredRecruiters = computeFilteredRecruiters(recruitersList, search);

  const openConversations = computeOpenConversations(
    floatingWindowIds,
    conversationsWithUnread,
    unreadCounts,
    currentUserId
  );

  return {
    hasUnread,
    userInitials,
    unreadPeopleBadge,
    findDirectConv,
    sortedRecruitersList,
    filteredRecruiters,
    openConversations,
  };
}

export interface FloatingDockViewModel {
  openConversations: ChatConversation[];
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
  findDirectConversation: (otherUserId: string) => ChatConversation | undefined;
  floatingWindowIds: string[];
  hasUnread: boolean;
  isConversationsLoading: boolean;
  onCloseMessaging: () => void;
  onNewChat: () => void;
  onNewChatFromCollapsed: () => void;
  onToggleMessaging: () => void;
  onStartChat: (otherUserId: string) => void;
  sortedRecruitersList: CoRecruiter[];
  starting: string | null;
  unreadPeopleBadge: number;
  userInitials: string;
  showNewChat: boolean;
  filteredRecruiters: CoRecruiter[];
  search: string;
  onCloseNewChat: () => void;
  onSearchChange: (value: string) => void;
  onSelectRecruiter: (id: string) => void;
}
