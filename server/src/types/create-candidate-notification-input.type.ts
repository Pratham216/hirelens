import type { NotificationType } from "./notification-type.type";

export interface CreateCandidateNotificationInput {
  recipientUserId: string;
  actorUserId: string;
  jobId: string;
  jobApplicationId?: string | null;
  type: NotificationType;
  fromStage?: string | null;
  toStage?: string | null;
  title?: string;
  body?: string;
  link?: string;
  jobRef?: { job_title?: string | null; job_code?: string | null } | null;
  applicationRef?: {
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
  } | null;
}
