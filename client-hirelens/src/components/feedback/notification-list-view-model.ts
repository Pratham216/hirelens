import { paths } from "@/routes/route-paths";
import type { NotificationLinkFields } from "@/types/notifications";

export function buildNotificationHref(
  notification: NotificationLinkFields
): string | null {
  const target =
    notification.link ||
    (notification.jobId
      ? paths.jobDetailPage(
          notification.jobId,
          0,
          notification.jobApplicationId ?? undefined
        )
      : null);
  if (!target) {
    return null;
  }

  if (notification.jobApplicationId && !target.includes("candidateId=")) {
    const join = target.includes("?") ? "&" : "?";
    return `${target}${join}candidateId=${notification.jobApplicationId}`;
  }
  return target;
}
