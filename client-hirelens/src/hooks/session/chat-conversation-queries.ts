import { useAppMutation, useAppQuery } from "@hirelens/api-client/app-mutations";
import { queryKeys } from "@/api/query-keys";
import { captureError } from "@/services/analytics";
import { chatApi } from "@/services/chat-api";
import {
  registerActiveConversation,
  unregisterActiveConversation,
} from "@/services/chat-socket";
import type { ChatConversation } from "@/types/chat";

export function activateConversation(conversationId: string) {
  registerActiveConversation(conversationId);
}

export function deactivateConversation(conversationId: string) {
  unregisterActiveConversation(conversationId);
}

export function useConversations() {
  const {
    data: conversations = [],
    isLoading,
    error,
  } = useAppQuery<ChatConversation[]>({
    queryKey: queryKeys.chat.conversations(),
    queryFn: () => chatApi.getConversations(),
  });

  const { mutateAsync: createConversation, isPending: isCreating } =
    useAppMutation({
      mutationFn: ({
        participantIds,
        type,
      }: {
        participantIds: string[];
        type: "direct" | "group";
      }) => chatApi.createOrFetchConversation(participantIds, type),
      onSuccess: (newConv, _variables, _context, queryClient) => {
        queryClient.setQueryData<ChatConversation[]>(
          queryKeys.chat.conversations(),
          (old) => {
            if (!old) {
              return [newConv];
            }
            if (old.some((c) => c._id === newConv._id)) {
              return old;
            }
            return [newConv, ...old];
          }
        );
        queryClient.invalidateQueries({
          queryKey: queryKeys.chat.coRecruiters(),
        });
      },
      onError: (error) => {
        captureError(error, { message: "Failed to create conversation" });
      },
    });

  const { mutateAsync: deleteConversation, isPending: isDeleting } =
    useAppMutation({
      mutationFn: (conversationId: string) =>
        chatApi.deleteConversation(conversationId),
      onSuccess: (_data, conversationId, _context, queryClient) => {
        queryClient.setQueryData<ChatConversation[]>(
          queryKeys.chat.conversations(),
          (old) => (old || []).filter((c) => c._id !== conversationId)
        );
        queryClient.removeQueries({
          queryKey: queryKeys.chat.messages(conversationId),
        });
      },
      onError: (error) => {
        captureError(error, { message: "Failed to delete conversation" });
      },
    });

  return {
    conversations,
    isLoading,
    error,
    createConversation,
    isCreating,
    deleteConversation,
    isDeleting,
  };
}

export function useCoRecruiters() {
  return useAppQuery({
    queryKey: queryKeys.chat.coRecruiters(),
    queryFn: () => chatApi.getCoRecruiters(),
    staleTime: 60 * 1000,
  });
}

export function useHydrateUnreadStore(
  _conversations: ChatConversation[],
  _currentUserId: string | null,
  _floatingWindowIds: string[],
  _minimizedFloatingIds: string[],
  _setUnreadCount: (id: string, count: number) => void
) {
  if (_conversations === null) {
    return;
  }
}
