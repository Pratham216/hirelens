import { USER_ROLES } from "@/constants/user-roles";
import type { ChatConversation, CoRecruiter } from "@/types/chat";
import { getConversationSortTime } from "@/utils/filter/sort";
import { findDirectConversation } from "@/utils/format/chat";
import { resolveCoRecruiterName } from "@/utils/format/names";

export function buildRecruiterLists(
  coRecruiters: CoRecruiter[],
  conversationsWithUnread: ChatConversation[],
  currentUserId: string
): { recruiters: CoRecruiter[]; sortedRecruiters: CoRecruiter[] } {
  const rosterRecruiters = coRecruiters.filter(
    (r) => r._id !== currentUserId && r.role !== USER_ROLES.CLIENT
  );
  const rosterIds = new Set(rosterRecruiters.map((r) => r._id));
  const pastPartnerIds = conversationsWithUnread
    .filter((c) => c.type === "direct")
    .flatMap((c) => c.participants)
    .filter((id) => id !== currentUserId && !rosterIds.has(id));
  const pastPartners: CoRecruiter[] = Array.from(new Set(pastPartnerIds)).map(
    (id) => ({
      _id: id,
      email: "",
      name: "",
      role: "recruiter",
    })
  );
  const recruiters = [...rosterRecruiters, ...pastPartners];
  const sortedRecruiters = [...recruiters].sort((a, b) => {
    const timeA = getConversationSortTime(
      findDirectConversation(conversationsWithUnread, a._id, currentUserId)
    );
    const timeB = getConversationSortTime(
      findDirectConversation(conversationsWithUnread, b._id, currentUserId)
    );
    if (timeA !== timeB) {
      return timeB - timeA;
    }
    return resolveCoRecruiterName(a, a._id).localeCompare(
      resolveCoRecruiterName(b, b._id)
    );
  });
  return { recruiters, sortedRecruiters };
}
