import { CLIENT_NOT_SHORTLISTED_MARKER } from "@hirelens/contracts/hiring-stages";
import { createRecruiterNotificationFromClientAction } from "./create-recruiter-notification.util";

export async function notifyRecruiterOfClientStageChange(params: {
  actorUserId: string;
  jobId: string;
  jobApplicationId: string;
  previousStage: string | null;
  hiringStage: string;
  rejectReason: unknown;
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
}): Promise<void> {
  const {
    actorUserId,
    jobId,
    jobApplicationId,
    previousStage,
    hiringStage,
    rejectReason,
    actorRoleRef,
    jobRef,
    applicationRef,
  } = params;

  if (!actorUserId) {
    return;
  }

  const rejectReasons = Array.isArray(rejectReason)
    ? (rejectReason as string[])
    : [];
  const isNotShortlisted =
    hiringStage === "Rejected" &&
    rejectReasons.includes(CLIENT_NOT_SHORTLISTED_MARKER);

  await createRecruiterNotificationFromClientAction({
    actorUserId,
    jobId,
    jobApplicationId,
    type: isNotShortlisted ? "not_shortlisted" : "stage_change",
    fromStage: previousStage,
    toStage: isNotShortlisted ? "Not Shortlisted" : hiringStage,
    reason: isNotShortlisted
      ? rejectReasons
          .filter((r) => r && r !== CLIENT_NOT_SHORTLISTED_MARKER)
          .join(", ")
      : null,
    actorRoleRef,
    jobRef,
    applicationRef,
  });
}
