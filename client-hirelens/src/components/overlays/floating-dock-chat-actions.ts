import { activateConversation } from "@/hooks/session/chat-conversation-queries";
import type { ChatConversation } from "@/types/chat";
import { findExistingConversation } from "@/utils/format/chat";

async function resolveFloatingChatTarget(options: {
  conversations: ChatConversation[];
  otherUserId: string;
  currentUserId: string | null;
  createConversation: (args: {
    participantIds: string[];
    type: "direct";
  }) => Promise<ChatConversation>;
}): Promise<string> {
  const existing = findExistingConversation(
    options.conversations,
    options.otherUserId,
    options.currentUserId
  );
  if (existing) {
    return existing._id;
  }
  const created = await options.createConversation({
    participantIds: [options.otherUserId],
    type: "direct",
  });
  return created._id;
}

export function createStartChatHandler(options: {
  conversations: ChatConversation[];
  currentUserId: string | null;
  createConversation: (args: {
    participantIds: string[];
    type: "direct";
  }) => Promise<ChatConversation>;
  setStarting: (id: string | null) => void;
  setShowNewChat: (open: boolean) => void;
  setSearch: (value: string) => void;
  openFloatingWindow: (id: string, opts?: { minimized?: boolean }) => void;
  closeMessagingPanel: () => void;
  markRead: (id: string) => void;
}) {
  const handleStartChat = async (otherUserId: string) => {
    options.setStarting(otherUserId);
    await resolveFloatingChatTarget({
      conversations: options.conversations,
      otherUserId,
      currentUserId: options.currentUserId,
      createConversation: options.createConversation,
    }).then(
      (targetId) => {
        options.setShowNewChat(false);
        options.setSearch("");
        options.openFloatingWindow(targetId, { minimized: false });
        options.closeMessagingPanel();
        options.markRead(targetId);
        activateConversation(targetId);
        options.setStarting(null);
      },
      () => {
        options.setStarting(null);
      }
    );
  };

  const handleStartChatSafe = (otherUserId: string) => {
    handleStartChat(otherUserId);
  };

  return { handleStartChatSafe };
}
