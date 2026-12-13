import { deleteNotificationsForApplications } from "@queries/engagement-notifications.queries";
import { updateManyJobDescriptions } from "@queries/job-description.queries";
import mongoose from "mongoose";

export async function cleanupDeletedApplications(
  applicationIds: Array<string | mongoose.Types.ObjectId>
): Promise<void> {
  const ids = applicationIds.map((id) =>
    typeof id === "string" && mongoose.Types.ObjectId.isValid(id)
      ? new mongoose.Types.ObjectId(id)
      : id
  );
  if (ids.length === 0) {
    return;
  }

  await Promise.all([
    updateManyJobDescriptions(
      { applied_applications: { $in: ids } },
      { $pull: { applied_applications: { $in: ids } } }
    ),
    deleteNotificationsForApplications(ids),
  ]);
}
