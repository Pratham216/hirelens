import { useState } from "react";
import { ALLOWED_FLOATING_ROUTES } from "@/constants/allowed-floating-routes.constant";
import { useUserData } from "@/hooks/query/use-user";
import {
  useConversations,
  useCoRecruiters,
  useHydrateUnreadStore,
} from "@/hooks/session/chat-conversation-queries";
import type { CoRecruiter } from "@/types/chat";
import { resolveUserId } from "@/utils/format/names";
import { shouldHideFloatingDock } from "@/utils/storage/unread";
import {
  useFloatingDockEffects,
  useFocusCollapseOnOverlap,
} from "../../hooks/session/chat-floating";
import { useChatSocket } from "../../hooks/session/chat-messages";
import { createStartChatHandler } from "./floating-dock-chat-actions";
import {
  computeFloatingDockModel,
  type FloatingDockViewModel,
} from "./floating-dock-helpers";
import { FloatingDockView } from "./floating-dock-view";
import { buildFloatingDockViewModel } from "./floating-dock-view-model";
import {
  createFloatingWindowHandlers,
  createNewChatHandlers,
} from "./floating-dock-window-handlers";

interface FloatingMessagingDockProps {
  isMessagingPanelOpen: boolean;
  floatingWindowIds: string[];
  minimizedFloatingIds: string[];
  toggleMessagingPanel: () => void;
  openMessagingPanel: () => void;
  closeMessagingPanel: () => void;
  openFloatingWindow: (id: string, options?: { minimized?: boolean }) => void;
  closeFloatingWindow: (id: string) => void;
  expandFloatingWindow: (id: string) => void;
  minimizeFloatingWindow: (id: string) => void;
  closeAllFloatingWindows: () => void;
  unreadCounts: Record<string, number>;
  setUnreadCount: (conversationId: string, count: number) => void;
  typingByConversation: Record<string, string[]>;
  currentPath: string;
}

export function FloatingMessagingDock({
  isMessagingPanelOpen,
  floatingWindowIds,
  minimizedFloatingIds,
  toggleMessagingPanel,
  openMessagingPanel,
  closeMessagingPanel,
  openFloatingWindow,
  closeFloatingWindow,
  expandFloatingWindow,
  minimizeFloatingWindow,
  closeAllFloatingWindows,
  unreadCounts,
  setUnreadCount,
  typingByConversation,
  currentPath,
}: FloatingMessagingDockProps) {
  const isAllowedRoute = ALLOWED_FLOATING_ROUTES.includes(currentPath);
  const isOnChatPage = currentPath.startsWith("/chat");

  const userQuery = useUserData();
  const {
    conversations,
    isLoading: isConversationsLoading,
    createConversation,
  } = useConversations();
  const { data: coRecruiters = [] } = useCoRecruiters();

  const currentUserId = resolveUserId(userQuery.data) || null;
  const [showNewChat, setShowNewChat] = useState(false);
  const [search, setSearch] = useState("");
  const [starting, setStarting] = useState<string | null>(null);

  const { markRead } = useChatSocket({
    conversationId: null,
    currentUserId,
  });

  useFloatingDockEffects({
    isOnChatPage,
    isAllowedRoute,
    unreadCounts,
    closeMessagingPanel,
    closeAllFloatingWindows,
    openFloatingWindow,
  });

  useHydrateUnreadStore(
    conversations,
    currentUserId,
    floatingWindowIds,
    minimizedFloatingIds,
    setUnreadCount
  );

  useFocusCollapseOnOverlap();

  if (
    userQuery.isPending ||
    userQuery.isError ||
    !userQuery.data ||
    shouldHideFloatingDock(isOnChatPage, userQuery.isPending, userQuery.data)
  ) {
    return null;
  }

  const user = userQuery.data;

  const {
    filteredRecruiters,
    findDirectConv,
    hasUnread,
    openConversations,
    sortedRecruitersList,
    unreadPeopleBadge,
    userInitials,
  } = computeFloatingDockModel({
    conversations,
    unreadCounts,
    currentUserId,
    coRecruiters: coRecruiters as CoRecruiter[],
    search,
    floatingWindowIds,
    minimizedFloatingIds,
    userName: user.name,
  });

  const { handleStartChatSafe } = createStartChatHandler({
    conversations,
    currentUserId,
    createConversation,
    setStarting,
    setShowNewChat,
    setSearch,
    openFloatingWindow,
    closeMessagingPanel,
    markRead,
  });

  const {
    handleCloseNewChat,
    handleOpenNewChat,
    handleOpenNewChatFromCollapsed,
  } = createNewChatHandlers({ openMessagingPanel, setShowNewChat });

  const { handleCloseFloating, handleExpandFloating, handleMinimizeFloating } =
    createFloatingWindowHandlers({
      closeFloatingWindow,
      expandFloatingWindow,
      minimizeFloatingWindow,
      markRead,
    });

  const model: FloatingDockViewModel = buildFloatingDockViewModel({
    openConversations,
    coRecruiters: coRecruiters as CoRecruiter[],
    currentUserId,
    minimizedFloatingIds,
    unreadCounts,
    typingByConversation,
    onCloseFloating: handleCloseFloating,
    onExpandFloating: handleExpandFloating,
    onMinimizeFloating: handleMinimizeFloating,
    isAllowedRoute,
    isMessagingPanelOpen,
    findDirectConversation: findDirectConv,
    floatingWindowIds,
    hasUnread,
    isConversationsLoading,
    onCloseMessaging: closeMessagingPanel,
    onNewChat: handleOpenNewChat,
    onNewChatFromCollapsed: handleOpenNewChatFromCollapsed,
    onToggleMessaging: toggleMessagingPanel,
    onStartChat: handleStartChatSafe,
    sortedRecruitersList,
    starting,
    unreadPeopleBadge,
    userInitials,
    showNewChat,
    filteredRecruiters,
    search,
    onCloseNewChat: handleCloseNewChat,
    onSearchChange: setSearch,
    onSelectRecruiter: handleStartChatSafe,
  });

  return <FloatingDockView model={model} />;
}
