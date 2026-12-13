import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";
import { queryKeys } from "@/api/query-keys";
import { chatApi } from "@/services/chat-api";
import type { ChatMessage } from "@/types/chat";

export function useMessages(conversationId: string | null) {
  const queryClient = useQueryClient();
  const [hasMore, setHasMore] = useState(false);
  const nextCursorRef = useRef<string | null>(null);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);

  const {
    data: messages = [],
    isLoading,
    error,
    refetch,
  } = useQuery<ChatMessage[], Error>({
    queryKey: queryKeys.chat.messages(conversationId ?? ""),
    queryFn: async () => {
      if (!conversationId) {
        return [];
      }
      const result = await chatApi.getMessages(conversationId);
      setHasMore(result.hasMore);
      nextCursorRef.current = result.nextCursor;
      return result.messages;
    },
    enabled: !!conversationId,
    staleTime: 10 * 1000,
  });

  const loadOlder = useCallback(async () => {
    const cursor = nextCursorRef.current;
    if (!(conversationId && cursor) || isLoadingOlder) {
      return;
    }
    setIsLoadingOlder(true);
    await chatApi
      .getMessages(conversationId, {
        before: cursor,
      })
      .then(
        (result) => {
          queryClient.setQueryData<ChatMessage[]>(
            queryKeys.chat.messages(conversationId ?? ""),
            (old) => {
              if (!old) {
                return result.messages;
              }
              const seen = new Set(old.map((m) => m._id));
              const fresh = result.messages.filter((m) => !seen.has(m._id));
              return [...fresh, ...old];
            }
          );
          setHasMore(result.hasMore);
          nextCursorRef.current = result.nextCursor;
          setIsLoadingOlder(false);
        },
        (error) => {
          setIsLoadingOlder(false);
          throw error;
        }
      );
  }, [conversationId, isLoadingOlder, queryClient]);

  return {
    messages,
    isLoading,
    error,
    refetch,
    hasMore,
    isLoadingOlder,
    loadOlder,
  };
}
