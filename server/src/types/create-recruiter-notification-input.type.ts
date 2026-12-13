import type { NotificationType } from "./notification-type.type";

export interface CreateRecruiterNotificationInput {
  actorUserId: string;
  jobId: string;
  jobApplicationId: string;
  type: NotificationType;
  fromStage?: string | null;
  toStage?: string | null;
  commentPreview?: string | null;
  reason?: string | null;
  actorRoleRef?: string | null;
  jobRef?: {
    added_by?: { toString(): string } | null;
    job_title?: string | null;
    job_code?: string | null;
  } | null;
  applicationRef?: {
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
  } | null;
}
