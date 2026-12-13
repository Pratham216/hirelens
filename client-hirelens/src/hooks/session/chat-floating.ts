import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { useEventListener } from "usehooks-ts";
import { useUserData } from "@/hooks/query/use-user";
import { useConversations } from "@/hooks/session/chat-conversation-queries";
import { registerActiveConversation } from "@/services/chat-socket";
import { useChatStore } from "@/store/stores/chat-store";
import { resolveUserId } from "@/utils/format/names";
import { markConversationRead } from "./chat-messages";

export function useOpenFloatingChat() {
  const userQuery = useUserData();
  const queryClient = useQueryClient();
  const currentUserId = resolveUserId(userQuery.data);
  const { conversations, createConversation } = useConversations();
  const openFloatingWindow = useChatStore((s) => s.openFloatingWindow);
  const closeMessagingPanel = useChatStore((s) => s.closeMessagingPanel);
  const [openingUserId, setOpeningUserId] = useState<string | null>(null);

  const openFloatingChatWithUser = async (otherUserId: string) => {
    if (!otherUserId || otherUserId === currentUserId) {
      return;
    }
    setOpeningUserId(otherUserId);
    const existing = conversations.find(
      (c) =>
        c.type === "direct" &&
        c.participants.includes(otherUserId) &&
        currentUserId &&
        c.participants.includes(currentUserId)
    );
    if (existing) {
      openFloatingWindow(existing._id, { minimized: false });
      closeMessagingPanel();
      markConversationRead(queryClient, existing._id, currentUserId);
      registerActiveConversation(existing._id);
      setOpeningUserId(null);
      return;
    }
    await createConversation({
      participantIds: [otherUserId],
      type: "direct",
    }).then(
      (conv) => {
        openFloatingWindow(conv._id, { minimized: false });
        closeMessagingPanel();
        markConversationRead(queryClient, conv._id, currentUserId);
        registerActiveConversation(conv._id);
        setOpeningUserId(null);
      },
      (error) => {
        setOpeningUserId(null);
        throw error;
      }
    );
  };

  return { openFloatingChatWithUser, openingUserId };
}

export interface UseFloatingDockEffectsOptions {
  isOnChatPage: boolean;
  isAllowedRoute: boolean;
  unreadCounts: Record<string, number>;
  closeMessagingPanel: () => void;
  closeAllFloatingWindows: () => void;
  openFloatingWindow: (id: string, options: { minimized: boolean }) => void;
}

export function useFloatingDockEffects(
  _options: UseFloatingDockEffectsOptions
) {
  if (_options === null) {
    return;
  }
}

function setDockVisible(visible: boolean) {
  const dockEl = document.getElementById("floating-messaging-dock");
  if (!dockEl) {
    return;
  }
  if (visible) {
    dockEl.removeAttribute("data-obscured");
    dockEl.style.transform = "";
    dockEl.style.opacity = "";
  } else {
    dockEl.setAttribute("data-obscured", "true");
    dockEl.style.transform = "translateY(80%)";
    dockEl.style.opacity = "0.25";
  }
}

export function useFocusCollapseOnOverlap() {
  const handleFocusIn = useCallback((e: FocusEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target?.closest) {
      return;
    }
    if (target.closest("#floating-messaging-dock")) {
      setDockVisible(true);
      return;
    }
    const dockEl = document.getElementById("floating-messaging-dock");
    if (!dockEl) {
      return;
    }

    const r = target.getBoundingClientRect();
    const dockRect = dockEl.getBoundingClientRect();
    const overlaps =
      r.bottom > dockRect.top &&
      r.right > dockRect.left &&
      r.left < dockRect.right &&
      r.top < dockRect.bottom;
    setDockVisible(!overlaps);
  }, []);

  const handleFocusOut = useCallback(() => {
    setDockVisible(true);
  }, []);

  useEventListener("focusin", handleFocusIn);
  useEventListener("focusout", handleFocusOut);
}
