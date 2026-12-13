export interface NotificationLinkFields {
  link?: string | null;
  jobId?: string | null;
  jobApplicationId?: string | null;
}

import type {
  NotificationItem,
  NotificationType,
} from "@hirelens/contracts/notifications";

type RecruiterNotificationType = Exclude<
  NotificationType,
  "ai_interview_prompt"
>;

export type RecruiterNotification = NotificationItem & {
  type: RecruiterNotificationType | NotificationType | string;
};
