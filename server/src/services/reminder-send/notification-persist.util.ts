import {
  countUnreadNotifications,
  createUserNotification,
} from "@queries/engagement-notifications.queries";
import type { NotificationMeta } from "../../types/notification-meta.type";
import type { NotificationType } from "../../types/notification-type.type";
import {
  emitNotificationNew,
  emitNotificationUnreadCount,
} from "../../utils/emit-to-room.util";

export async function persistAndEmitNotification(input: {
  recipientUserId: unknown;
  actorUserId: unknown;
  jobId: unknown;
  jobApplicationId: unknown;
  type: NotificationType;
  title: string;
  body: string;
  meta: NotificationMeta;
  link: string;
}): Promise<void> {
  const notification = await createUserNotification({
    recipientUserId: input.recipientUserId,
    actorUserId: input.actorUserId,
    jobId: input.jobId,
    jobApplicationId: input.jobApplicationId,
    type: input.type,
    title: input.title,
    body: input.body,
    meta: input.meta,
    link: input.link,
  });

  const recipientUserId = String(input.recipientUserId);
  emitNotificationNew(recipientUserId, {
    id: notification._id.toString(),
    recipientUserId,
    type: input.type,
    title: input.title,
    body: input.body,
    link: input.link,
    read: false,
    createdAt: notification.createdAt.toISOString(),
  });

  const unreadCount = await countUnreadNotifications(recipientUserId);
  emitNotificationUnreadCount(recipientUserId, unreadCount);
}
