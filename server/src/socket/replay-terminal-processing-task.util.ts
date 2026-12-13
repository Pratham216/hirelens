import { REALTIME_EVENTS } from "@hirelens/contracts/realtime-events";
import { findGradingTaskForReplay } from "@queries/cv-grading.queries";
import { findParsingTaskStatusFields } from "@queries/resume-parsing-task.queries";
import type { Socket } from "socket.io";
import { emitToSender } from "../utils/emit-to-room.util";

export async function replayTerminalProcessingTask(
  socket: Socket,
  taskId: string,
  userId: string
): Promise<void> {
  const [parseTask, gradeTask] = await Promise.all([
    findParsingTaskStatusFields(taskId),
    findGradingTaskForReplay(taskId),
  ]);

  const task = parseTask ?? gradeTask;
  if (!task) {
    return;
  }

  if (task.status === "completed") {
    emitToSender(socket, REALTIME_EVENTS.PROCESSING_COMPLETED, {
      taskId,
      userId,
      result: task.result,
      ...("jobId" in task && task.jobId ? { jobId: String(task.jobId) } : {}),
    });
    return;
  }

  if (task.status === "failed") {
    emitToSender(socket, REALTIME_EVENTS.PROCESSING_FAILED, {
      taskId,
      userId,
      error:
        typeof task.error === "string" && task.error.length > 0
          ? task.error
          : "Processing failed",
      ...("jobId" in task && task.jobId ? { jobId: String(task.jobId) } : {}),
    });
  }
}
