export type NotificationType =
  | "stage_change"
  | "not_shortlisted"
  | "comment_added"
  | "comment_deleted"
  | "ai_interview_prompt"
  | "job_created"
  | "job_edited"
  | "job_duplicated"
  | "job_status_changed"
  | "candidates_uploaded"
  | "candidates_imported";

export interface NotificationMeta {
  fromStage?: string | null;
  toStage?: string | null;
  candidateName?: string | null;
  jobTitle?: string | null;
  jobCode?: string | null;
  commentPreview?: string | null;
  reason?: string | null;
}

export interface NotificationItem {
  id?: string;

  _id?: string;
  recipientUserId: string;
  actorUserId: string;
  jobId: string;
  jobApplicationId?: string | null;
  type: NotificationType | string;
  title: string;
  body: string;
  meta?: NotificationMeta;
  link?: string | null;
  read: boolean;
  createdAt: string;
}

export function resolveNotificationId(
  item: Pick<NotificationItem, "id" | "_id">
): string {
  return item.id || item._id || "";
}
