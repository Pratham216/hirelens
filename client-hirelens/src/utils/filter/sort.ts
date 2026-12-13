import type { ChatConversation, CoRecruiter } from "@/types/chat";
import { findDirectConversation } from "@/utils/format/chat";
import { resolveCoRecruiterName } from "@/utils/format/names";

export function getConversationSortTime(
  conv: ChatConversation | undefined
): number {
  if (!conv?.lastMessage?.createdAt) {
    return 0;
  }
  return new Date(conv.lastMessage.createdAt).getTime();
}

export function computeSortedRecruiters(
  recruitersList: CoRecruiter[],
  conversationsWithUnread: ChatConversation[],
  currentUserId: string | null
): CoRecruiter[] {
  return [...recruitersList].sort((a, b) => {
    const convA = findDirectConversation(
      conversationsWithUnread,
      a._id,
      currentUserId
    );
    const convB = findDirectConversation(
      conversationsWithUnread,
      b._id,
      currentUserId
    );
    const timeA = convA?.lastMessage?.createdAt
      ? new Date(convA.lastMessage.createdAt).getTime()
      : 0;
    const timeB = convB?.lastMessage?.createdAt
      ? new Date(convB.lastMessage.createdAt).getTime()
      : 0;
    if (timeA !== timeB) {
      return timeB - timeA;
    }
    return resolveCoRecruiterName(a, a._id).localeCompare(
      resolveCoRecruiterName(b, b._id)
    );
  });
}
