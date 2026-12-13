import { MessageCircle } from "lucide-react";
import { SkeletonList } from "@/components/primitives/ui-kit";
import type { ChatConversation, CoRecruiter } from "@/types/chat";

import { RecruiterInboxRow } from "./recruiter-inbox-row";

export function RecruitersPane({
  isListLoading,
  recruiters,
  sortedRecruiters,
  findDirectConversation,
  selectedConversationId,
  currentUserId,
  starting,
  onOpenInbox,
}: {
  isListLoading: boolean;
  recruiters: CoRecruiter[];
  sortedRecruiters: CoRecruiter[];
  findDirectConversation: (otherUserId: string) => ChatConversation | undefined;
  selectedConversationId: string | null;
  currentUserId: string;
  starting: string | null;
  onOpenInbox: (otherUserId: string) => void;
}) {
  if (isListLoading) {
    return (
      <div className="p-3">
        <SkeletonList density="table" message="Loading recruiters" rows={5} />
      </div>
    );
  }

  if (recruiters.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50">
          <MessageCircle className="h-7 w-7 text-brand-300" />
        </div>
        <p className="font-medium text-fg-muted text-sm">No recruiters found</p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-0.5 py-2">
      {sortedRecruiters.map((recruiter) => (
        <RecruiterInboxRow
          currentUserId={currentUserId}
          existing={findDirectConversation(recruiter._id)}
          key={recruiter._id}
          onOpenInbox={onOpenInbox}
          recruiter={recruiter}
          selectedConversationId={selectedConversationId}
          starting={starting}
        />
      ))}
    </ul>
  );
}
