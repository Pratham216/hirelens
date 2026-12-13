import { CHAT_SOCKET_EVENTS } from "@hirelens/contracts/chat-events";
import {
  extractJobId,
  extractTaskId,
  joinJobPayloadSchema,
  joinTaskPayloadSchema,
} from "@hirelens/contracts/chat-socket-schema";
import { jobRoom, taskRoom } from "@hirelens/contracts/realtime-rooms";
import type { Socket } from "socket.io";
import { canJoinJobRoom } from "../services/jobs-reads/can-join-job-room.util";
import { replayTerminalProcessingTask } from "./replay-terminal-processing-task.util";

export interface JobTaskRoomUser {
  _id: string;
  email: string;
  familyId: string | null;
}

interface JoinJobPayload {
  jobId: string;
}

export function registerJobTaskRoomHandlers(
  socket: Socket,
  user: JobTaskRoomUser
): void {
  socket.on(
    CHAT_SOCKET_EVENTS.JOIN_JOB,
    async (payload: JoinJobPayload | string) => {
      const parsed = joinJobPayloadSchema.safeParse(payload);
      if (!parsed.success) {
        return;
      }
      const jobId = extractJobId(parsed.data);
      if (!jobId) {
        return;
      }

      const allowed = await canJoinJobRoom(user._id, jobId);
      if (!allowed) {
        return;
      }

      socket.join(jobRoom(jobId));
    }
  );

  socket.on(
    CHAT_SOCKET_EVENTS.LEAVE_JOB,
    (payload: JoinJobPayload | string) => {
      const parsed = joinJobPayloadSchema.safeParse(payload);
      if (!parsed.success) {
        return;
      }
      const jobId = extractJobId(parsed.data);
      if (!jobId) {
        return;
      }
      socket.leave(jobRoom(jobId));
    }
  );

  socket.on(
    CHAT_SOCKET_EVENTS.JOIN_TASK,
    (payload: { taskId?: string } | string) => {
      const parsed = joinTaskPayloadSchema.safeParse(payload);
      if (!parsed.success) {
        return;
      }
      const taskId = extractTaskId(parsed.data);
      if (!taskId) {
        return;
      }
      socket.join(taskRoom(taskId));

      replayTerminalProcessingTask(socket, taskId, user._id);
    }
  );

  socket.on(
    CHAT_SOCKET_EVENTS.LEAVE_TASK,
    (payload: { taskId?: string } | string) => {
      const parsed = joinTaskPayloadSchema.safeParse(payload);
      if (!parsed.success) {
        return;
      }
      const taskId = extractTaskId(parsed.data);
      if (!taskId) {
        return;
      }
      socket.leave(taskRoom(taskId));
    }
  );
}
