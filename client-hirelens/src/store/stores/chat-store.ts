import { create } from "zustand";

const MAX_FLOATING_WINDOWS = 3;

interface ChatState {
  isDrawerOpen: boolean;
  selectedConversationId: string | null;
  isMessagingPanelOpen: boolean;

  floatingWindowIds: string[];

  minimizedFloatingIds: string[];

  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  selectConversation: (id: string | null) => void;
  closeChat: () => void;

  toggleMessagingPanel: () => void;
  openMessagingPanel: () => void;
  closeMessagingPanel: () => void;
  openFloatingWindow: (id: string, options?: { minimized?: boolean }) => void;
  closeFloatingWindow: (id: string) => void;
  expandFloatingWindow: (id: string) => void;
  minimizeFloatingWindow: (id: string) => void;
  closeAllFloatingWindows: () => void;
}

function pushFloatingId(ids: string[], id: string): string[] {
  const without = ids.filter((w) => w !== id);
  const next = [...without, id];
  return next.length > MAX_FLOATING_WINDOWS
    ? next.slice(next.length - MAX_FLOATING_WINDOWS)
    : next;
}

export const useChatStore = create<ChatState>((set, get) => ({
  isDrawerOpen: false,
  selectedConversationId: null,
  isMessagingPanelOpen: false,
  floatingWindowIds: [],
  minimizedFloatingIds: [],

  openDrawer: () => set({ isDrawerOpen: true }),
  closeDrawer: () => set({ isDrawerOpen: false }),
  toggleDrawer: () => set((s) => ({ isDrawerOpen: !s.isDrawerOpen })),
  selectConversation: (id) =>
    set({ selectedConversationId: id, isDrawerOpen: true }),
  closeChat: () => set({ selectedConversationId: null, isDrawerOpen: false }),

  toggleMessagingPanel: () =>
    set((s) => ({ isMessagingPanelOpen: !s.isMessagingPanelOpen })),
  openMessagingPanel: () => set({ isMessagingPanelOpen: true }),
  closeMessagingPanel: () => set({ isMessagingPanelOpen: false }),

  openFloatingWindow: (id, options) => {
    const minimized = options?.minimized === true;
    const { floatingWindowIds, minimizedFloatingIds } = get();

    const nextIds = pushFloatingId(floatingWindowIds, id);
    let nextMinimized = minimizedFloatingIds.filter((w) => nextIds.includes(w));

    if (minimized) {
      if (!nextMinimized.includes(id)) {
        nextMinimized = [...nextMinimized, id];
      }
    } else {
      nextMinimized = nextMinimized.filter((w) => w !== id);
    }

    set({
      floatingWindowIds: nextIds,
      minimizedFloatingIds: nextMinimized,
    });
  },

  closeFloatingWindow: (id) =>
    set((s) => ({
      floatingWindowIds: s.floatingWindowIds.filter((w) => w !== id),
      minimizedFloatingIds: s.minimizedFloatingIds.filter((w) => w !== id),
    })),

  expandFloatingWindow: (id) =>
    set((s) => ({
      floatingWindowIds: s.floatingWindowIds.includes(id)
        ? s.floatingWindowIds
        : pushFloatingId(s.floatingWindowIds, id),
      minimizedFloatingIds: s.minimizedFloatingIds.filter((w) => w !== id),
    })),

  minimizeFloatingWindow: (id) => {
    const { floatingWindowIds, minimizedFloatingIds } = get();
    const nextIds = floatingWindowIds.includes(id)
      ? floatingWindowIds
      : pushFloatingId(floatingWindowIds, id);
    set({
      floatingWindowIds: nextIds,
      minimizedFloatingIds: minimizedFloatingIds.includes(id)
        ? minimizedFloatingIds
        : [...minimizedFloatingIds, id],
    });
  },

  closeAllFloatingWindows: () =>
    set({ floatingWindowIds: [], minimizedFloatingIds: [] }),
}));

interface UnreadCountsState {
  unreadCounts: Record<string, number>;
  setUnreadCount: (conversationId: string, count: number) => void;
  incrementUnread: (conversationId: string) => void;
  decrementUnread: (conversationId: string) => void;
  clearUnread: (conversationId: string) => void;
  clearAll: () => void;

  unreadPeopleCount: () => number;

  totalUnreadMessages: () => number;
}

export const useUnreadCountsStore = create<UnreadCountsState>((set, get) => ({
  unreadCounts: {},

  setUnreadCount: (conversationId, count) =>
    set((s) => ({
      unreadCounts: { ...s.unreadCounts, [conversationId]: count },
    })),

  incrementUnread: (conversationId) =>
    set((s) => ({
      unreadCounts: {
        ...s.unreadCounts,
        [conversationId]: (s.unreadCounts[conversationId] || 0) + 1,
      },
    })),

  decrementUnread: (conversationId) =>
    set((s) => {
      const current = s.unreadCounts[conversationId] || 0;
      const next = Math.max(0, current - 1);
      return {
        unreadCounts: { ...s.unreadCounts, [conversationId]: next },
      };
    }),

  clearUnread: (conversationId) =>
    set((s) => ({
      unreadCounts: { ...s.unreadCounts, [conversationId]: 0 },
    })),

  clearAll: () => set({ unreadCounts: {} }),

  unreadPeopleCount: () =>
    Object.values(get().unreadCounts).filter((n) => n > 0).length,

  totalUnreadMessages: () => {
    const counts = get().unreadCounts;
    return Object.values(counts).reduce((sum, n) => sum + n, 0);
  },
}));

interface TypingState {
  typingByConversation: Record<string, string[]>;
  addTypingUser: (conversationId: string, userId: string) => void;
  removeTypingUser: (conversationId: string, userId: string) => void;
  clearTyping: (conversationId: string) => void;
}

export const useTypingStore = create<TypingState>((set) => ({
  typingByConversation: {},

  addTypingUser: (conversationId, userId) =>
    set((s) => {
      const existing = s.typingByConversation[conversationId] || [];
      if (existing.includes(userId)) {
        return s;
      }
      return {
        typingByConversation: {
          ...s.typingByConversation,
          [conversationId]: [...existing, userId],
        },
      };
    }),

  removeTypingUser: (conversationId, userId) =>
    set((s) => ({
      typingByConversation: {
        ...s.typingByConversation,
        [conversationId]: (s.typingByConversation[conversationId] || []).filter(
          (id) => id !== userId
        ),
      },
    })),

  clearTyping: (conversationId) =>
    set((s) => ({
      typingByConversation: {
        ...s.typingByConversation,
        [conversationId]: [],
      },
    })),
}));
