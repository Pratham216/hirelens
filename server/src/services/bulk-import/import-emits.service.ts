import { createCandidateNotification } from "../reminder-send/create-candidate-notification.util";

export interface SavedBulkImportApplication {
  _id: unknown;
  candidateUserId?: unknown;
}

export async function emitBulkImportStageEvents(
  savedApplications: SavedBulkImportApplication[],
  targetJobId: string,
  actorUserId: string
): Promise<void> {
  for (const app of savedApplications) {
    const candidateUserId = (
      app.candidateUserId as { toString?: () => string } | null
    )?.toString?.();
    if (candidateUserId) {
      await createCandidateNotification({
        recipientUserId: candidateUserId,
        actorUserId,
        jobId: String(targetJobId),
        jobApplicationId: String(app._id),
        type: "stage_change",
        fromStage: "",
        toStage: "Sourced",
      });
    }
  }
}
