import {
  findActiveGradingTaskIdsByJob,
  findGradingTaskIdsByJob,
  gradingTaskExists,
} from "@queries/cv-grading.queries";
import mongoose from "mongoose";
import { redisCancelStore } from "../../utils/cancellation.redis";

export async function resetGradingCancellation(jobId: string): Promise<void> {
  if (!mongoose.Types.ObjectId.isValid(jobId)) {
    return;
  }

  const isTask = await gradingTaskExists(jobId);
  if (isTask) {
    await redisCancelStore.clearCancel(jobId);
    return;
  }

  const tasks = await findGradingTaskIdsByJob(jobId);
  for (const task of tasks) {
    await redisCancelStore.clearCancel(task._id.toString());
  }
}

export async function requestGradingCancellation(jobId: string): Promise<void> {
  if (!mongoose.Types.ObjectId.isValid(jobId)) {
    return;
  }

  const isTask = await gradingTaskExists(jobId);
  if (isTask) {
    await redisCancelStore.cancelTask(jobId);
    return;
  }

  const tasks = await findActiveGradingTaskIdsByJob(jobId);

  for (const task of tasks) {
    await redisCancelStore.cancelTask(task._id.toString());
  }
}
