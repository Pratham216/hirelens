import { cn } from "@hirelens/client-utils/cn";
import { Search, SquarePen } from "lucide-react";
import { useState } from "react";
import { NewChatModal } from "@/components/data-display/new-chat-modal";
import { RecruitersPane } from "@/components/data-display/recruiters-pane";
import { EmptyChatPane } from "@/components/feedback/empty-chat-pane";
import { IconButton } from "@/components/primitives/icon-button";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { ErrorState, SkeletonList } from "@/components/primitives/ui-kit";
import { useChatPageState } from "@/hooks/session/chat-page-state";
import { useLoaderTimeout } from "@/hooks/session/use-loader-timeout";
import { useTypingStore } from "@/store/stores/chat-store";
import { ChatWindow } from "../../components/data-display/chat-window-view";

export default function ChatPage() {
  const {
    selectedConversationId,
    selectConversation,
    currentUserId,
    showNewChatModal,
    setShowNewChatModal,
    search,
    setSearch,
    starting,
    sendMessage,
    startTyping,
    stopTyping,
    selectedConv,
    selectedConvMissing,
    listError,
    isListError,
    retryList,
    recruiters,
    sortedRecruiters,
    findDirectConversation,
    filteredRecruiters,
    isListLoading,
    openInboxSafely,
    coRecruiters,
  } = useChatPageState();
  const typingUserIds =
    useTypingStore((s) =>
      selectedConversationId
        ? s.typingByConversation[selectedConversationId]
        : undefined
    ) || [];
  const [inboxFilter, setInboxFilter] = useState("");
  const visibleRecruiters = inboxFilter.trim()
    ? sortedRecruiters.filter((r) =>
        `${r.name} ${r.email}`
          .toLowerCase()
          .includes(inboxFilter.trim().toLowerCase())
      )
    : sortedRecruiters;
  const listTimedOut = useLoaderTimeout(isListLoading);
  const showListError = isListError || (isListLoading && listTimedOut);

  let listContent: React.ReactNode;
  if (isListLoading) {
    listContent = (
      <div aria-busy="true" className="p-3" role="status">
        <SkeletonList density="table" message="Loading chats" rows={5} />
      </div>
    );
  } else if (recruiters.length === 0) {
    listContent = (
      <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
        <p className="font-semibold text-fg text-sm">No conversations yet</p>
        <p className="text-fg-muted text-sm">
          Start a new chat with a recruiter to get going.
        </p>
        <PrimaryButton onClick={() => setShowNewChatModal(true)} size="sm">
          Start new chat
        </PrimaryButton>
      </div>
    );
  } else {
    listContent = (
      <RecruitersPane
        currentUserId={currentUserId}
        findDirectConversation={findDirectConversation}
        isListLoading={false}
        onOpenInbox={openInboxSafely}
        recruiters={recruiters}
        selectedConversationId={selectedConversationId}
        sortedRecruiters={visibleRecruiters}
        starting={starting}
      />
    );
  }

  let mainContent: React.ReactNode;
  if (selectedConv) {
    mainContent = (
      <ChatWindow
        conversation={selectedConv}
        coRecruiters={coRecruiters}
        currentUserId={currentUserId}
        onBack={() => selectConversation(null)}
        onSendMessage={sendMessage}
        onStartTyping={startTyping}
        onStopTyping={stopTyping}
        typingUserIds={typingUserIds}
      />
    );
  } else if (selectedConvMissing) {
    mainContent = (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="font-semibold text-fg text-sm">Conversation not found</p>
        <p className="text-fg-muted text-sm">
          It may have been deleted. Pick another chat or retry.
        </p>
        <PrimaryButton onClick={retryList} size="sm">
          Retry
        </PrimaryButton>
      </div>
    );
  } else {
    mainContent = (
      <EmptyChatPane onStartChat={() => setShowNewChatModal(true)} />
    );
  }

  if (showListError) {
    return (
      <div className="fixed top-16 right-0 bottom-0 left-33 flex items-center justify-center overflow-hidden bg-surface-muted p-4">
        <ErrorState
          error={
            listError instanceof Error
              ? listError.message
              : "Chat is taking too long to load. Please try again."
          }
          onRetry={retryList}
          title="Could not load chat"
        />
      </div>
    );
  }

  return (
    <div className="fixed top-16 right-0 bottom-0 left-33 flex overflow-hidden bg-surface-muted">
      <aside
        className={cn(
          "flex h-full shrink-0 flex-col border-border border-r bg-white transition-width duration-300",
          selectedConversationId
            ? "hidden w-0 overflow-hidden md:flex md:w-72 lg:w-80"
            : "w-full md:w-72 lg:w-80"
        )}
      >
        <div className="flex flex-col gap-3 border-border border-b px-4 pt-4 pb-3">
          <div className="flex items-center justify-between">
            <h1 className="font-semibold text-fg text-lg tracking-tight">
              Messages
            </h1>
            <IconButton
              label="Start new chat"
              onClick={() => setShowNewChatModal(true)}
              shape="rounded"
              size="sm"
            >
              <SquarePen className="h-4 w-4" />
            </IconButton>
          </div>
          <label className="flex h-9 items-center gap-2 rounded-lg bg-surface-muted px-3 text-fg-muted focus-within:ring-2 focus-within:ring-signal-500/30">
            <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
            <input
              aria-label="Search teammates"
              className="min-w-0 flex-1 bg-transparent text-fg text-sm outline-none placeholder:text-fg-muted"
              onChange={(e) => setInboxFilter(e.target.value)}
              placeholder="Search teammates"
              value={inboxFilter}
            />
          </label>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">{listContent}</div>
      </aside>

      <main
        className={cn(
          "min-w-0 flex-1 flex-col",
          selectedConversationId ? "flex" : "hidden md:flex"
        )}
      >
        {mainContent}
      </main>

      {showNewChatModal && (
        <NewChatModal
          filteredRecruiters={filteredRecruiters}
          onClose={() => setShowNewChatModal(false)}
          onSearchChange={setSearch}
          onSelectRecruiter={openInboxSafely}
          search={search}
          starting={starting}
        />
      )}
    </div>
  );
}
