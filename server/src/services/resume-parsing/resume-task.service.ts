import { findResumeParsingTaskStatus } from "@queries/resume-parsing-task.queries";

export async function getResumeParsingTaskStatusFlow(
  taskId: string
): Promise<Awaited<ReturnType<typeof findResumeParsingTaskStatus>>> {
  return await findResumeParsingTaskStatus(taskId);
}
