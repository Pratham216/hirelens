import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { useDebounceValue } from "usehooks-ts";
import { queryKeys } from "@/api/query-keys";
import { useUserData } from "@/hooks/query/use-user";
import {
  registerActiveConversation,
  unregisterActiveConversation,
} from "@/services/chat-socket";
import { useChatStore, useUnreadCountsStore } from "@/store/stores/chat-store";
import { findDirectConversation as findSharedDirectConversation } from "@/utils/format/chat";
import { resolveUserId } from "@/utils/format/names";
import {
  computeFilteredRecruiters,
  mergeUnreadOntoConversations,
} from "@/utils/storage/unread";
import { useConversations, useCoRecruiters } from "./chat-conversation-queries";
import { useChatSocket } from "./chat-messages";
import { buildRecruiterLists } from "./chat-recruiter-roster";

export function useChatPageState() {
  const selectedConversationId = useChatStore((s) => s.selectedConversationId);
  const selectConversation = useChatStore((s) => s.selectConversation);
  const unreadCounts = useUnreadCountsStore((s) => s.unreadCounts);
  const userQuery = useUserData();
  const {
    conversations,
    isLoading: isConversationsLoading,
    error: conversationsError,
    refetch: refetchConversations,
    createConversation,
  } = useConversations() as {
    conversations: ReturnType<typeof mergeUnreadOntoConversations>;
    isLoading: boolean;
    error: unknown;
    refetch?: () => void;
    createConversation: (args: {
      participantIds: string[];
      type: "direct" | "group";
    }) => Promise<{ _id: string }>;
  };
  const {
    data: coRecruiters = [],
    isLoading: isRecruitersLoading,
    isError: isRecruitersError,
    error: recruitersError,
    refetch: refetchRecruiters,
  } = useCoRecruiters();

  const currentUserId = resolveUserId(userQuery.data);

  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounceValue(search, 300);
  const [starting, setStarting] = useState<string | null>(null);

  const { sendMessage, startTyping, stopTyping, markRead } = useChatSocket({
    conversationId: selectedConversationId,
    currentUserId,
  });

  const handleSelectConversation = useCallback(
    (id: string | null) => {
      const previous = useChatStore.getState().selectedConversationId;
      if (previous && previous !== id) {
        stopTyping();
        unregisterActiveConversation(previous);
      }
      if (id) {
        selectConversation(id);
        registerActiveConversation(id);
      } else {
        if (previous) {
          unregisterActiveConversation(previous);
        }
        selectConversation(null);
      }
    },
    [selectConversation, stopTyping]
  );

  const conversationsWithUnread = mergeUnreadOntoConversations(
    conversations,
    unreadCounts,
    currentUserId
  );

  const selectedConv = selectedConversationId
    ? conversationsWithUnread.find((c) => c._id === selectedConversationId)
    : undefined;

  const { recruiters, sortedRecruiters } = buildRecruiterLists(
    coRecruiters,
    conversationsWithUnread,
    currentUserId
  );

  const findDirectConversation = (otherUserId: string) =>
    findSharedDirectConversation(
      conversationsWithUnread,
      otherUserId,
      currentUserId
    );

  const handleOpenInbox = async (otherUserId: string) => {
    setStarting(otherUserId);
    const existing = findDirectConversation(otherUserId);
    if (existing) {
      handleSelectConversation(existing._id);
      markRead(existing._id);
      setShowNewChatModal(false);
      setSearch("");
      setStarting(null);
      return;
    }
    await createConversation({
      participantIds: [otherUserId],
      type: "direct",
    }).then(
      (conv) => {
        handleSelectConversation(conv._id);
        markRead(conv._id);
        setShowNewChatModal(false);
        setSearch("");
        setStarting(null);
      },
      (error) => {
        setStarting(null);
        throw error;
      }
    );
  };

  const filteredRecruiters = computeFilteredRecruiters(
    sortedRecruiters,
    debouncedSearch.trim()
  );

  const isListLoading = isConversationsLoading || isRecruitersLoading;
  const listError = conversationsError ?? recruitersError ?? null;
  const isListError = Boolean(listError) || isRecruitersError;
  const selectedConvMissing =
    Boolean(selectedConversationId) && !isListLoading && !selectedConv;

  const openInboxSafely = (otherUserId: string) => {
    handleOpenInbox(otherUserId);
  };

  const queryClient = useQueryClient();
  const retryList = () => {
    if (typeof refetchConversations === "function") {
      refetchConversations();
    } else {
      queryClient.invalidateQueries({
        queryKey: queryKeys.chat.conversations(),
      });
    }
    if (typeof refetchRecruiters === "function") {
      refetchRecruiters();
    } else {
      queryClient.invalidateQueries({
        queryKey: queryKeys.chat.coRecruiters(),
      });
    }
  };

  return {
    selectedConversationId,
    selectConversation: handleSelectConversation,
    currentUserId,
    showNewChatModal,
    setShowNewChatModal,
    search,
    setSearch,
    starting,
    sendMessage,
    startTyping,
    stopTyping,
    markRead,
    selectedConv,
    recruiters,
    sortedRecruiters,
    findDirectConversation,
    filteredRecruiters,
    isListLoading,
    listError,
    isListError,
    selectedConvMissing,
    retryList,
    openInboxSafely,
    coRecruiters,
  };
}
