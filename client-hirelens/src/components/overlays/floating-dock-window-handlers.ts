import {
  activateConversation,
  deactivateConversation,
} from "@/hooks/session/chat-conversation-queries";

export function createFloatingWindowHandlers(options: {
  closeFloatingWindow: (id: string) => void;
  expandFloatingWindow: (id: string) => void;
  minimizeFloatingWindow: (id: string) => void;
  markRead: (id: string) => void;
}) {
  const handleCloseFloating = (id: string) => {
    deactivateConversation(id);
    options.closeFloatingWindow(id);
  };

  const handleExpandFloating = (id: string) => {
    options.expandFloatingWindow(id);
    options.markRead(id);
    activateConversation(id);
  };

  const handleMinimizeFloating = (id: string) => {
    deactivateConversation(id);
    options.minimizeFloatingWindow(id);
  };

  return {
    handleCloseFloating,
    handleExpandFloating,
    handleMinimizeFloating,
  };
}

export function createNewChatHandlers(options: {
  openMessagingPanel: () => void;
  setShowNewChat: (open: boolean) => void;
}) {
  const handleCloseNewChat = () => options.setShowNewChat(false);
  const handleOpenNewChat = () => options.setShowNewChat(true);
  const handleOpenNewChatFromCollapsed = () => {
    options.openMessagingPanel();
    options.setShowNewChat(true);
  };

  return {
    handleCloseNewChat,
    handleOpenNewChat,
    handleOpenNewChatFromCollapsed,
  };
}
