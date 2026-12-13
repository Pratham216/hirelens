import {
  addMessage,
  type ChatAttachmentInput,
  type ChatConversation,
  type ConversationMessagePage,
  createConversation,
  deleteConversation as deleteConversationRow,
  findConversationForParticipant,
  findConversationForParticipantNullable,
  findOrCreateDirect,
  getConversationsForUser,
  getMessages as getMessagesPage,
  markAllRead,
} from "@queries/chat.queries";
import { findUserHrOrgId } from "@queries/user-hr.queries";

function requireParticipantConversation(
  conversationId: string,
  userId: string
): Promise<ChatConversation> {
  return findConversationForParticipant(conversationId, userId);
}

export function findParticipantConversation(
  conversationId: string,
  userId: string
): Promise<ChatConversation | null> {
  return findConversationForParticipantNullable(conversationId, userId);
}

function resolveConversationForParticipants(args: {
  familyId: string;
  userId: string;
  participantIds: string[];
  type: "direct" | "group";
  title: string | null;
}): Promise<ChatConversation> {
  if (args.type === "direct" && args.participantIds.length === 1) {
    const other = args.participantIds[0] as string;
    return findOrCreateDirect(args.familyId, args.userId, other);
  }
  const allParticipants = [args.userId, ...args.participantIds];
  return createConversation(
    args.familyId,
    allParticipants,
    args.type,
    args.title
  );
}

async function resolveTenantFamilyId(userId: string): Promise<string> {
  const tenantOrgId = await findUserHrOrgId(userId);
  return String(tenantOrgId);
}

export async function listConversationsForUser(
  userId: string
): Promise<Awaited<ReturnType<typeof getConversationsForUser>>> {
  const familyId = await resolveTenantFamilyId(userId);
  return getConversationsForUser(userId, familyId);
}

export async function createConversationForUser(
  userId: string,
  input: { participantIds: string[]; type?: string; title?: string | null }
): Promise<ChatConversation> {
  const familyId = await resolveTenantFamilyId(userId);
  return resolveConversationForParticipants({
    familyId,
    userId,
    participantIds: input.participantIds,
    type: input.type === "group" ? "group" : "direct",
    title: input.title ?? null,
  });
}

export async function deleteConversationForUser(
  conversationId: string,
  userId: string
): Promise<void> {
  await findConversationForParticipant(conversationId, userId);
  await deleteConversationRow(conversationId, userId);
}

export async function sendMessageForUser(
  conversationId: string,
  userId: string,
  input: { content?: string; attachment?: unknown }
): Promise<Awaited<ReturnType<typeof addMessage>>> {
  await findConversationForParticipant(conversationId, userId);
  return addMessage({
    conversationId,
    senderId: userId,
    content: input.content?.trim() ?? "",
    attachment: (input.attachment ?? null) as ChatAttachmentInput | null,
  });
}

export async function getMessagesForUser(
  conversationId: string,
  userId: string,
  input: { before?: string; limit?: number }
): Promise<ConversationMessagePage> {
  await requireParticipantConversation(conversationId, userId);
  return getMessagesPage(conversationId, {
    before: input.before,
    limit: input.limit,
    viewerId: userId,
  });
}

export async function markMessagesReadForUser(
  conversationId: string,
  userId: string
): Promise<number> {
  await requireParticipantConversation(conversationId, userId);
  return markAllRead(conversationId, userId);
}
