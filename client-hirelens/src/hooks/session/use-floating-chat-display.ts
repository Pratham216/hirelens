import { getNameInitials } from "@hirelens/shared-utils/name-initials";
import type { ChatConversation, CoRecruiter } from "@/types/chat";
import { resolveCoRecruiterName } from "@/utils/format/names";

function getDisplayName(
  conversation: ChatConversation,
  currentUserId: string,
  coRecruiters: CoRecruiter[]
): string {
  if (conversation.title) {
    return conversation.title;
  }
  const others = conversation.participants
    .filter((p) => p !== currentUserId)
    .map((p) => {
      const recruiter = coRecruiters.find((r) => r._id === p);
      return resolveCoRecruiterName(recruiter, p);
    });
  if (others.length > 0) {
    return others.join(", ");
  }
  return "New message";
}

export function useFloatingChatDisplay(
  conversation: ChatConversation,
  currentUserId: string,
  coRecruiters: CoRecruiter[]
) {
  const displayName = getDisplayName(conversation, currentUserId, coRecruiters);
  const initials = getNameInitials(displayName);
  return { displayName, initials };
}
