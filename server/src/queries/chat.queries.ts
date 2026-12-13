import mongoose, { type FilterQuery } from "mongoose";
import {
  type ChatConversationDoc,
  ChatConversationModel,
} from "../model/chat-conversation.model";
import {
  type ChatMessageDoc,
  ChatMessageModel,
} from "../model/chat-message.model";
import { toObjectIdOrNull } from "../utils/object-id.util";

export interface ChatConversation {
  _id: string;
  familyId: string;
  type: "direct" | "group";
  title: string | null;
  participants: string[];
  lastMessage: {
    content: string;
    senderId: string;
    createdAt: Date;
    attachment: {
      url: string;
      fileName: string;
      fileSize: number;
      mimeType: string;
    } | null;
  } | null;
  unreadCounts: Record<string, number>;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatMessage {
  _id: string;
  conversationId: string;
  senderId: string;
  content: string;
  readBy: string[];
  deliveredBy: string[];
  attachment: {
    url: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
  } | null;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatAttachmentInput {
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}

export interface AddMessageInput {
  conversationId: string;
  senderId: string;
  content: string;
  attachment?: ChatAttachmentInput | null;
}

interface GetMessagesOptions {
  before?: string;
  limit?: number;
  /** Leave out messages this user hid with "Delete for me". */
  viewerId?: string;
}

export interface ConversationMessagePage {
  messages: ChatMessage[];
  hasMore: boolean;
  nextCursor: string | null;
  limit: number;
}

import { isDuplicateKeyError } from "../utils/is-duplicate-key-error.util";

function serializeConversation(doc: ChatConversationDoc): ChatConversation {
  const unreadCounts =
    doc.unreadCounts instanceof Map
      ? Object.fromEntries(doc.unreadCounts)
      : doc.unreadCounts || {};
  return {
    _id: String(doc._id),
    familyId: doc.familyId,
    type: doc.type,
    title: doc.title ?? null,
    participants: doc.participants.map(String),
    lastMessage: doc.lastMessage ? { ...doc.lastMessage } : null,
    unreadCounts,
    isArchived: doc.isArchived,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function serializeMessage(doc: ChatMessageDoc): ChatMessage {
  return {
    _id: String(doc._id),
    conversationId: doc.conversationId,
    senderId: doc.senderId,
    content: doc.content,
    readBy: doc.readBy.map(String),
    deliveredBy: doc.deliveredBy.map(String),
    attachment: doc.attachment
      ? {
          url: doc.attachment.url,
          fileName: doc.attachment.fileName,
          fileSize: doc.attachment.fileSize,
          mimeType: doc.attachment.mimeType,
        }
      : null,
    deletedAt: doc.deletedAt ?? null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

/** "Delete for me": hides one message from this user's history only. */
export async function hideMessageForUser(
  conversationId: string,
  messageId: string,
  userId: string
): Promise<boolean> {
  if (!mongoose.Types.ObjectId.isValid(messageId)) {
    return false;
  }
  const result = await ChatMessageModel.updateOne(
    { _id: messageId, conversationId },
    { $addToSet: { hiddenFor: userId } }
  );
  return result.matchedCount > 0;
}

/**
 * Soft-deletes a message the caller sent: the text and attachment are wiped and
 * a "deleted" marker is kept so both sides see "This message was deleted".
 */
export async function softDeleteOwnMessage(
  conversationId: string,
  messageId: string,
  senderId: string
): Promise<ChatMessage | null> {
  if (!mongoose.Types.ObjectId.isValid(messageId)) {
    return null;
  }
  const updated = await ChatMessageModel.findOneAndUpdate(
    { _id: messageId, conversationId, senderId },
    { $set: { content: "", attachment: null, deletedAt: new Date() } },
    { new: true }
  ).lean<ChatMessageDoc>();
  if (!updated) {
    return null;
  }
  const latest = await ChatMessageModel.findOne({ conversationId })
    .sort({ _id: -1 })
    .lean<ChatMessageDoc>();
  if (latest && String(latest._id) === String(updated._id)) {
    await ChatConversationModel.updateOne(
      { _id: conversationId },
      {
        $set: {
          lastMessage: {
            content: "Message deleted",
            senderId: updated.senderId,
            createdAt: updated.createdAt,
            attachment: null,
          },
        },
      }
    );
  }
  return serializeMessage(updated);
}

function buildParticipantsKey(participants: string[]): string {
  return [...participants].sort().join("|");
}

export async function createConversation(
  familyId: string,
  participants: string[],
  type: "direct" | "group" = "direct",
  title: string | null = null
): Promise<ChatConversation> {
  const sorted = [...participants].sort();
  const doc = await ChatConversationModel.create({
    familyId,
    type,
    title,
    participants: sorted,
    participantsKey: buildParticipantsKey(sorted),
    unreadCounts: Object.fromEntries(sorted.map((p) => [p, 0])),
    isArchived: false,
  });
  return serializeConversation(doc.toObject());
}

export async function findOrCreateDirect(
  familyId: string,
  userIdA: string,
  userIdB: string
): Promise<ChatConversation> {
  const sorted = [userIdA, userIdB].sort();
  const key = buildParticipantsKey(sorted);

  const doc = await ChatConversationModel.findOneAndUpdate(
    { familyId, participantsKey: key },
    {
      $setOnInsert: {
        familyId,
        type: "direct",
        title: null,
        participants: sorted,
        unreadCounts: Object.fromEntries(sorted.map((p) => [p, 0])),
        isArchived: false,
      },
    },
    { new: true, upsert: true, lean: true }
  ).then(
    (upserted) => upserted,
    (error: unknown) => {
      if (isDuplicateKeyError(error)) {
        return ChatConversationModel.findOne(
          {
            familyId,
            participantsKey: key,
          },
          null,
          { lean: true }
        );
      }
      return Promise.reject(error);
    }
  );

  const ensured =
    doc ??
    (await ChatConversationModel.findOne({
      familyId,
      participantsKey: key,
    })
      .lean()
      .orFail());
  return serializeConversation(ensured);
}

export async function getConversation(
  id: string
): Promise<ChatConversation | null> {
  if (!toObjectIdOrNull(id)) {
    return null;
  }
  const doc = await ChatConversationModel.findById(id, null, { lean: true });
  return doc ? serializeConversation(doc) : null;
}

async function getConversationOrFail(id: string): Promise<ChatConversation> {
  const objectId = toObjectIdOrNull(id);
  const doc = await ChatConversationModel.findById(objectId).lean().orFail();
  return serializeConversation(doc);
}

export async function findConversationForParticipant(
  conversationId: string,
  userId: string
): Promise<ChatConversation> {
  const objectId = toObjectIdOrNull(conversationId);
  const doc = await ChatConversationModel.findOne({
    _id: objectId,
    participants: userId,
  })
    .lean()
    .orFail();
  return serializeConversation(doc);
}

export async function findConversationForParticipantNullable(
  conversationId: string,
  userId: string
): Promise<ChatConversation | null> {
  const objectId = toObjectIdOrNull(conversationId);
  const doc = await ChatConversationModel.findOne({
    _id: objectId,
    participants: userId,
  }).lean();
  return doc ? serializeConversation(doc) : null;
}

export async function deleteConversation(
  id: string,
  userId: string
): Promise<boolean> {
  if (!toObjectIdOrNull(id)) {
    return false;
  }
  const res = await ChatConversationModel.deleteOne({
    _id: id,
    participants: userId,
  });
  if (res.deletedCount === 0) {
    return false;
  }
  await ChatMessageModel.deleteMany({ conversationId: id });
  return true;
}

export async function getConversationsForUser(
  userId: string,
  familyId: string
): Promise<ChatConversation[]> {
  const docs = await ChatConversationModel.find(
    {
      familyId,
      participants: userId,
      isArchived: false,
    },
    null,
    { sort: { updatedAt: -1 }, lean: true }
  );
  return docs.map(serializeConversation);
}

export async function addMessage(input: AddMessageInput): Promise<ChatMessage> {
  const conv = await getConversationOrFail(input.conversationId);

  const created = await ChatMessageModel.create({
    conversationId: input.conversationId,
    senderId: input.senderId,
    content: input.content,
    readBy: [input.senderId],
    deliveredBy: [input.senderId],
    attachment: input.attachment ?? null,
  });
  const message = serializeMessage(created.toObject());

  const inc: Record<string, number> = {};
  for (const pid of conv.participants) {
    if (pid !== input.senderId) {
      inc[`unreadCounts.${pid}`] = 1;
    }
  }

  await ChatConversationModel.updateOne(
    { _id: input.conversationId },
    {
      $set: {
        lastMessage: {
          content: message.content,
          senderId: message.senderId,
          createdAt: message.createdAt,
          attachment: message.attachment,
        },
        updatedAt: message.createdAt,
      },
      $inc: inc,
    }
  );

  return message;
}

export async function getMessages(
  conversationId: string,
  options: GetMessagesOptions = {}
): Promise<ConversationMessagePage> {
  const limit = Math.min(Math.max(options.limit ?? 50, 1), 100);
  const filter: FilterQuery<ChatMessageDoc> = { conversationId };
  if (options.viewerId) {
    filter.hiddenFor = { $ne: options.viewerId };
  }

  if (options.before) {
    const beforeId = toObjectIdOrNull(options.before);
    if (beforeId) {
      filter._id = { $lt: beforeId };
    }
  }

  const docs = await ChatMessageModel.find(filter, null, {
    sort: { _id: -1 },
    limit: limit + 1,
    lean: true,
  });

  const hasMore = docs.length > limit;
  const page = docs.slice(0, limit).reverse();
  const messages = page.map(serializeMessage);
  const nextCursor = hasMore && messages.length > 0 ? messages[0]._id : null;

  return { messages, hasMore, nextCursor, limit };
}

export async function getUnreadCount(
  conversationId: string,
  userId: string
): Promise<number> {
  const conv = await getConversation(conversationId);
  return conv?.unreadCounts[userId] || 0;
}
export async function markAllRead(
  conversationId: string,
  userId: string
): Promise<number> {
  if (!toObjectIdOrNull(conversationId)) {
    return 0;
  }

  await ChatConversationModel.updateOne(
    { _id: conversationId },
    { $set: { [`unreadCounts.${userId}`]: 0 } }
  );

  const res = await ChatMessageModel.updateMany(
    { conversationId, readBy: { $ne: userId } },
    { $addToSet: { readBy: userId } }
  );
  return res.modifiedCount ?? 0;
}

export async function markAllDelivered(
  conversationId: string,
  userId: string
): Promise<number> {
  if (!toObjectIdOrNull(conversationId)) {
    return 0;
  }
  const res = await ChatMessageModel.updateMany(
    { conversationId, deliveredBy: { $ne: userId } },
    { $addToSet: { deliveredBy: userId } }
  );
  return res.modifiedCount ?? 0;
}
