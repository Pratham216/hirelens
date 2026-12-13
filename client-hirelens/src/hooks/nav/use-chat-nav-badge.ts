import { useChatStore, useUnreadCountsStore } from "@/store/stores/chat-store";
import type { ChatConversation } from "@/types/chat";

interface UseChatNavBadgeOptions {
  conversations: ChatConversation[];
  currentUserId: string;
  isOnChatPage: boolean;
}

export function useChatNavBadge(_options: UseChatNavBadgeOptions) {
  const unreadCounts = useUnreadCountsStore((s) => s.unreadCounts);
  const setUnreadCount = useUnreadCountsStore((s) => s.setUnreadCount);
  const selectedConversationId = useChatStore((s) => s.selectedConversationId);

  return { unreadCounts, setUnreadCount, selectedConversationId };
}
