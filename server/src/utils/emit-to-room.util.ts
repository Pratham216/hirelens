import {
  processingCompletedPayloadSchema,
  processingFailedPayloadSchema,
  processingProgressPayloadSchema,
} from "@hirelens/contracts/processing-progress";
import { REALTIME_EVENTS } from "@hirelens/contracts/realtime-events";
import { jobRoom, taskRoom, userRoom } from "@hirelens/contracts/realtime-rooms";
import { Emitter } from "@socket.io/redis-emitter";
import type { Socket } from "socket.io";
import { getIoInstance } from "../socket/io-registry";

import { createRedisClient } from "./redis.config";

interface EmitTarget {
  to: (room: string) => { emit: (event: string, payload: unknown) => void };
}

let redisEmitter: Emitter | null = null;

export async function closeRedisEmitter(): Promise<void> {
  const emitter = redisEmitter;
  redisEmitter = null;
  if (emitter) {
    await emitter.redisClient.quit();
  }
}

function getEmitTarget(): EmitTarget {
  const io = getIoInstance();
  if (io) {
    return io;
  }

  if (!redisEmitter) {
    redisEmitter = new Emitter(createRedisClient());
  }
  return redisEmitter;
}

export function emitToRoom<T>(room: string, event: string, payload: T): void {
  const target = getEmitTarget();
  target.to(room).emit(event, payload);
}

export function emitToSender(
  socket: Pick<Socket, "emit">,
  event: string,
  payload: unknown
): void {
  socket.emit(event, payload);
}

export function emitToRoomOthers(
  socket: Pick<Socket, "to">,
  room: string,
  event: string,
  payload: unknown
): void {
  socket.to(room).emit(event, payload);
}

export function emitNotificationNew(
  recipientUserId: string,
  payload: Parameters<typeof emitToRoom>[2]
): void {
  emitToRoom(
    userRoom(recipientUserId),
    REALTIME_EVENTS.NOTIFICATION_NEW,
    payload
  );
}

export function emitNotificationUnreadCount(
  recipientUserId: string,
  unreadCount: number
): void {
  emitToRoom(
    userRoom(recipientUserId),
    REALTIME_EVENTS.NOTIFICATION_UNREAD_COUNT,
    {
      recipientUserId,
      unreadCount,
    }
  );
}

export function emitProcessingEvent(
  event:
    | typeof REALTIME_EVENTS.PROCESSING_PROGRESS
    | typeof REALTIME_EVENTS.PROCESSING_COMPLETED
    | typeof REALTIME_EVENTS.PROCESSING_FAILED,
  userId: string,
  taskId: string,
  payload: Record<string, unknown>
): void {
  const schemaByEvent: Record<
    string,
    | typeof processingCompletedPayloadSchema
    | typeof processingFailedPayloadSchema
    | typeof processingProgressPayloadSchema
  > = {
    [REALTIME_EVENTS.PROCESSING_COMPLETED]: processingCompletedPayloadSchema,
    [REALTIME_EVENTS.PROCESSING_FAILED]: processingFailedPayloadSchema,
    [REALTIME_EVENTS.PROCESSING_PROGRESS]: processingProgressPayloadSchema,
  };
  const schema = schemaByEvent[event] ?? processingProgressPayloadSchema;
  const parsed = schema.safeParse({ taskId, userId, ...payload });
  const safePayload = parsed.success
    ? parsed.data
    : { taskId, userId, ...payload };

  if (userId) {
    emitToRoom(userRoom(userId), event, safePayload);
  }
  emitToRoom(taskRoom(taskId), event, safePayload);
  if (typeof payload.jobId === "string" && payload.jobId) {
    emitToRoom(jobRoom(payload.jobId), event, safePayload);
  }
}
