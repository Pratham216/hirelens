import { applyJobStatusAction } from "@queries/jobs-reads-stage.queries";

export async function takeActionOnJob(input: {
  jobId: unknown;
  action: "closed" | "draft" | "active";
  actorUserId: string;
}): Promise<string> {
  const status = await applyJobStatusAction(input);

  return status;
}
