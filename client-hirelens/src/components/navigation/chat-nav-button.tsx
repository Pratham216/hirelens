import { IconButton } from "@/components/primitives/icon-button";
import { useChatNavBadge } from "@/hooks/nav/use-chat-nav-badge";
import { useUserData } from "@/hooks/query/use-user";
import { useConversations } from "@/hooks/session/chat-conversation-queries";
import { paths } from "@/routes/route-paths";
import { resolveUserId } from "@/utils/format/names";
import { useChatSocket } from "../../hooks/session/chat-messages";

interface ChatNavButtonProps {
  isOnChatPage: boolean;
  onNavigate: (to: string) => void;
}

export function ChatNavButton({
  isOnChatPage,
  onNavigate,
}: ChatNavButtonProps) {
  const userQuery = useUserData();
  const currentUserId = resolveUserId(userQuery.data);
  const { conversations } = useConversations();

  useChatSocket({
    conversationId: null,
    currentUserId: currentUserId || null,
  });

  const { unreadCounts, selectedConversationId } = useChatNavBadge({
    conversations,
    currentUserId,
    isOnChatPage,
  });

  const conversationIds = new Set(conversations.map((c) => c._id));

  const unreadPeopleFromList = conversations.filter((conv) => {
    if (isOnChatPage && conv._id === selectedConversationId) {
      return false;
    }
    const count =
      unreadCounts[conv._id] === undefined
        ? conv.unreadCounts[currentUserId] || 0
        : unreadCounts[conv._id];
    return count > 0;
  }).length;

  const unreadPeopleFromSocketOnly = Object.entries(unreadCounts).filter(
    ([id, count]) =>
      count > 0 &&
      !conversationIds.has(id) &&
      (!isOnChatPage || id !== selectedConversationId)
  ).length;

  const unread = unreadPeopleFromList + unreadPeopleFromSocketOnly;

  const handleClick = () => {
    if (isOnChatPage) {
      onNavigate(paths.dashboard());
    } else {
      onNavigate(paths.chat());
    }
  };

  return (
    <IconButton
      label={
        unread > 0
          ? `Toggle recruiter chat, ${unread} unread ${unread === 1 ? "person" : "people"}`
          : "Toggle recruiter chat"
      }
      onClick={handleClick}
      type="button"
    >
      <span aria-hidden="true" className="block h-5 w-5 shrink-0">
        <svg
          fill="none"
          height={20}
          stroke="currentColor"
          viewBox="0 0 24 24"
          width={20}
          xmlns="http://www.w3.org/2000/svg"
        >
          <title>Recruiter chat icon</title>
          <path
            d="M21 11.5C21 16.19 16.97 20 12 20C10.61 20 9.28 19.73 8.05 19.24L3 20L4.16 16.73C2.8 15.23 2 13.44 2 11.5C2 6.81 6.03 3 11 3H13C17.97 3 21 6.81 21 11.5Z"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
          />
        </svg>
      </span>
      {unread > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger-500 px-1 font-bold text-white text-xs">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </IconButton>
  );
}
