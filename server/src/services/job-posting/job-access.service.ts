import { deleteNotificationsForApplications } from "@queries/engagement-notifications.queries";
import {
  deleteManyJobApplications,
  findApplicationIdsByJobId,
} from "@queries/job-application.queries";
import { verifyJobUpdateAccess } from "@queries/job-description-job-posting.queries";
export async function deleteJobForUser(
  jobId: string,
  userId: string
): Promise<void> {
  const { existingJob } = await verifyJobUpdateAccess(jobId, userId);
  const applications = await findApplicationIdsByJobId(existingJob._id);
  await deleteNotificationsForApplications(
    applications.map((application) => application._id)
  );
  await deleteManyJobApplications({ jobId: existingJob._id });
  await existingJob.deleteOne();
}
