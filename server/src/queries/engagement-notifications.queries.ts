import mongoose from "mongoose";
import { Notification } from "../model/notification.model";
import type { NotificationMeta } from "../types/notification-meta.type";
import type { NotificationType } from "../types/notification-type.type";
import { parsePagination } from "../utils/pagination.util";

function selectValidNotificationIds(rawIds: unknown): string[] {
  const candidates = Array.isArray(rawIds) ? rawIds : [];
  return candidates
    .filter((id): id is string => typeof id === "string")
    .filter((id) => mongoose.Types.ObjectId.isValid(id));
}

export async function findNotificationsForUser(
  userId: string,
  limitRaw: unknown
): Promise<Record<string, unknown>[]> {
  const { limit } = parsePagination(
    { limit: limitRaw },
    { limit: 50, maxLimit: 100 }
  );
  const docs = await Notification.find(
    {
      recipientUserId: userId,
    },
    null,
    { sort: { createdAt: -1 }, limit }
  ).lean<Record<string, unknown>[]>();
  return docs;
}

export async function countUnreadNotifications(
  userId: string
): Promise<number> {
  return await Notification.countDocuments({
    recipientUserId: userId,
    read: false,
  });
}

export async function markNotificationsReadForUser(
  userId: string,
  rawIds: unknown
): Promise<{ modifiedCount: number; unreadCount: number }> {
  const ids = selectValidNotificationIds(rawIds);

  const filter: Record<string, unknown> = {
    recipientUserId: userId,
    read: false,
  };
  if (ids.length > 0) {
    filter._id = { $in: ids };
  }

  const result = await Notification.updateMany(filter, {
    $set: { read: true },
  });

  const unreadCount = await countUnreadNotifications(userId);
  return { modifiedCount: result.modifiedCount, unreadCount };
}

export async function clearNotificationsForUser(
  userId: string
): Promise<{ deletedCount: number }> {
  const result = await Notification.deleteMany({
    recipientUserId: userId,
  });
  return { deletedCount: result.deletedCount };
}

export function createUserNotification(input: {
  recipientUserId: unknown;
  actorUserId: unknown;
  jobId: unknown;
  jobApplicationId: unknown;
  type: NotificationType;
  title: string;
  body: string;
  meta: NotificationMeta;
  link: string;
}): Promise<InstanceType<typeof Notification>> {
  return Notification.create({
    recipientUserId: input.recipientUserId,
    actorUserId: input.actorUserId,
    jobId: input.jobId,
    jobApplicationId: input.jobApplicationId,
    type: input.type,
    title: input.title,
    body: input.body,
    meta: input.meta,
    link: input.link,
    read: false,
  });
}

export async function deleteNotificationsForApplications(
  applicationIds: Array<string | mongoose.Types.ObjectId>
): Promise<{ deletedCount: number }> {
  const result = await Notification.deleteMany({
    jobApplicationId: { $in: applicationIds },
  });
  return { deletedCount: result.deletedCount };
}
