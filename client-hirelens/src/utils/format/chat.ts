import type { ChatConversation } from "@/types/chat";

export function getChatHeaderSubtitle(
  typingUserNames: string[],
  participantEmails: string[]
): string {
  if (typingUserNames.length === 1) {
    return `${typingUserNames[0]} is typing...`;
  }
  if (typingUserNames.length > 1) {
    return "Several people are typing...";
  }
  return participantEmails.join(", ");
}

export function computeOpenConversations(
  floatingWindowIds: string[],
  conversationsWithUnread: ChatConversation[],
  unreadCounts: Record<string, number>,
  currentUserId: string | null
): ChatConversation[] {
  const map = new Map<string, ChatConversation>();
  for (const id of floatingWindowIds) {
    const existing = conversationsWithUnread.find((c) => c._id === id);
    const conv =
      existing ||
      ({
        _id: id,
        familyId: "",
        type: "direct" as const,
        title: null,
        participants: currentUserId ? [currentUserId] : [],
        lastMessage: null,
        unreadCounts: {
          [currentUserId || ""]: unreadCounts[id] || 1,
        },
        isArchived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } satisfies ChatConversation);

    const otherParticipantId =
      conv.participants.find((p) => p !== currentUserId) || id;
    map.set(otherParticipantId, conv);
  }
  return Array.from(map.values());
}

export function findDirectConversation(
  conversations: ChatConversation[],
  otherUserId: string,
  currentUserId: string | null
): ChatConversation | undefined {
  if (!currentUserId) {
    return undefined;
  }
  return conversations.find(
    (c) =>
      c.type === "direct" &&
      c.participants.includes(otherUserId) &&
      c.participants.includes(currentUserId)
  );
}

export function findExistingConversation(
  conversations: ChatConversation[],
  otherUserId: string,
  currentUserId: string | null
): ChatConversation | undefined {
  if (!currentUserId) {
    return undefined;
  }
  return conversations.find(
    (c) =>
      c.type === "direct" &&
      c.participants.includes(otherUserId) &&
      c.participants.includes(currentUserId)
  );
}
