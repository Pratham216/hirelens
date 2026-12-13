import type {
  NotificationsListResponse,
  NotificationsUnreadCountResponse,
} from "@hirelens/contracts/rest-engagement";
import { apiClient } from "@/api/client/api-client";
import type { RecruiterNotification } from "@/types/notifications";

export async function fetchRecruiterNotifications(
  limit = 50
): Promise<RecruiterNotification[]> {
  const response = await apiClient.get<NotificationsListResponse>(
    "/dashboard/notifications",
    {
      params: { limit },
    }
  );
  return (response.data.data || []).map(adaptNotificationRecord);
}

function adaptNotificationRecord(
  record: Record<string, unknown>
): RecruiterNotification {
  const text = (value: unknown, fallback = ""): string =>
    typeof value === "string" ? value : fallback;
  const textOrNull = (value: unknown): string | null =>
    typeof value === "string" ? value : null;
  const meta =
    record.meta && typeof record.meta === "object"
      ? (record.meta as Record<string, unknown>)
      : null;
  return {
    id: text(record.id ?? record._id),
    _id: text(record._id ?? record.id),
    recipientUserId: text(record.recipientUserId),
    actorUserId: text(record.actorUserId),
    jobId: text(record.jobId),
    jobApplicationId:
      typeof record.jobApplicationId === "string"
        ? record.jobApplicationId
        : null,
    type: text(record.type),
    title: text(record.title),
    body: text(record.body),
    meta: meta
      ? {
          fromStage: textOrNull(meta.fromStage),
          toStage: textOrNull(meta.toStage),
          candidateName: textOrNull(meta.candidateName),
          jobTitle: textOrNull(meta.jobTitle),
          jobCode: textOrNull(meta.jobCode),
          commentPreview: textOrNull(meta.commentPreview),
          reason: textOrNull(meta.reason),
        }
      : undefined,
    link: typeof record.link === "string" ? record.link : null,
    read: record.read === true,
    createdAt: text(record.createdAt),
  };
}

export async function fetchRecruiterUnreadCount(): Promise<number> {
  const response = await apiClient.get<NotificationsUnreadCountResponse>(
    "/dashboard/notifications/unread-count"
  );
  return response.data.data?.count ?? 0;
}

export async function markRecruiterNotificationsRead(
  ids?: string[]
): Promise<void> {
  await apiClient.post("/dashboard/notifications/mark-read", {
    ids: ids || [],
  });
}

export async function clearRecruiterNotifications(): Promise<void> {
  await apiClient.delete("/dashboard/notifications");
}
