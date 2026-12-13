import { USER_ROLES } from "@/constants/user-roles";
import type { ChatConversation, CoRecruiter } from "@/types/chat";
import { resolveCoRecruiterName } from "@/utils/format/names";

export function mergeUnreadOntoConversations(
  conversations: ChatConversation[],
  unreadCounts: Record<string, number>,
  currentUserId: string | null
): ChatConversation[] {
  return conversations.map((conv) => {
    const socketCount = unreadCounts[conv._id];
    const serverCount = conv.unreadCounts[currentUserId || ""] || 0;
    return {
      ...conv,
      unreadCounts: {
        ...conv.unreadCounts,
        [currentUserId || ""]:
          socketCount === undefined ? serverCount : socketCount,
      },
    };
  }) as ChatConversation[];
}

export function computeFilteredRecruiters(
  recruitersList: CoRecruiter[],
  search: string
): CoRecruiter[] {
  if (!search) {
    return recruitersList;
  }
  const query = search.toLowerCase();
  return recruitersList.filter(
    (r) =>
      r.email.toLowerCase().includes(query) ||
      resolveCoRecruiterName(r, r._id).toLowerCase().includes(query)
  );
}

export function computeUnreadBadge(
  conversations: ChatConversation[],
  conversationsWithUnread: ChatConversation[],
  unreadCounts: Record<string, number>,
  floatingWindowIds: string[],
  minimizedFloatingIds: string[],
  currentUserId: string | null
): number {
  const conversationIds = new Set(conversations.map((c) => c._id));

  const unreadPeopleFromList = conversationsWithUnread.filter((conv) => {
    const isExpanded =
      floatingWindowIds.includes(conv._id) &&
      !minimizedFloatingIds.includes(conv._id);
    if (isExpanded) {
      return false;
    }
    const count = conv.unreadCounts[currentUserId || ""] || 0;
    return count > 0;
  }).length;

  const unreadPeopleFromSocketOnly = Object.entries(unreadCounts).filter(
    ([id, count]) => {
      if (count <= 0 || conversationIds.has(id)) {
        return false;
      }
      const isExpanded =
        floatingWindowIds.includes(id) && !minimizedFloatingIds.includes(id);
      return !isExpanded;
    }
  ).length;

  return unreadPeopleFromList + unreadPeopleFromSocketOnly;
}

export function getUnreadForRecruiter(
  existing: ChatConversation | undefined,
  isOpen: boolean,
  currentUserId: string | null
): number {
  if (!existing || isOpen) {
    return 0;
  }
  return existing.unreadCounts[currentUserId || ""] || 0;
}

export function shouldHideFloatingDock(
  isOnChatPage: boolean,
  isUserLoading: boolean,
  user: Record<string, unknown> | null | undefined
): boolean {
  if (isOnChatPage || isUserLoading || !user) {
    return true;
  }
  return ((user.role as string | undefined) ?? "") === USER_ROLES.CLIENT;
}
