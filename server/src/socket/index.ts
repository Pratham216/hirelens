import type { Server as HttpServer } from "node:http";
import { CHAT_SOCKET_EVENTS } from "@hirelens/contracts/chat-events";
import { resolveConversationIdPayload } from "@hirelens/contracts/chat-socket-schema";
import {
  conversationRoom,
  familyRoom,
  userRoom,
} from "@hirelens/contracts/realtime-rooms";
import { findUserHrOrgId } from "@queries/user-hr.queries";
import { isLocalEnv } from "@utils/app-env";
import { getCorsOrigins } from "@utils/cors.config";
import type { Redis } from "ioredis";
import { Server } from "socket.io";
import { getConversation, markAllDelivered } from "../queries/chat.queries";
import { verifyAccessToken } from "../services/auth/verify-access-token.util";
import { logger } from "../utils/logger";
import { attachSocketRedisAdapter } from "./attach-socket-redis-adapter.util";
import { registerChatReceiptHandlers } from "./chat-receipts-handlers";
import { handleSendChatMessage } from "./handle-send-chat-message.util";
import { setIoInstance } from "./io-registry";
import { registerJobTaskRoomHandlers } from "./job-task-rooms.util";

interface AuthenticatedSocket {
  data: {
    user: {
      _id: string;
      email: string;
      familyId: string | null;
    };
  };
}

export interface NewMessagePayload {
  conversationId: string;
  content: string;
  participantIds: string[];
  attachment?: {
    url: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
  } | null;
}

export interface JoinConversationPayload {
  conversationId: string;
}

let socketIo: Server | null = null;
let socketPubClient: Redis | null = null;
let socketSubClient: Redis | null = null;

export async function closeSocketRedis(): Promise<void> {
  const io = socketIo;
  const pubClient = socketPubClient;
  const subClient = socketSubClient;
  socketIo = null;
  socketPubClient = null;
  socketSubClient = null;
  if (io) {
    await io.close();
  }
  if (pubClient) {
    await pubClient.quit();
  }
  if (subClient) {
    await subClient.quit();
  }
}

export function initializeSocket(httpServer: HttpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: getCorsOrigins(),
      credentials: true,
    },
  });

  setIoInstance(io);
  socketIo = io;

  if (isLocalEnv) {
    logger.info(
      "[Socket] Skipping Redis adapter in local — frees Redis Cloud clients for BullMQ"
    );
  } else {
    const { pubClient, subClient } = attachSocketRedisAdapter(io);
    socketPubClient = pubClient;
    socketSubClient = subClient;
  }

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token || typeof token !== "string") {
      return next(new Error("Missing socket auth token"));
    }

    try {
      const verified = await verifyAccessToken(token);
      const tenantOrgId = await findUserHrOrgId(verified._id);
      const familyId = tenantOrgId ? String(tenantOrgId) : null;
      (socket as AuthenticatedSocket).data.user = {
        _id: verified._id,
        email: verified.email,
        familyId,
      };
      next();
    } catch (error) {
      logger.error("Socket auth failed:", (error as Error)?.message);
      next(error as Error);
    }
  });

  io.on("connection", (socket) => {
    const user = (socket as AuthenticatedSocket).data.user;

    socket.join(userRoom(user._id));
    if (user.familyId) {
      socket.join(familyRoom(user.familyId));
    }

    registerJobTaskRoomHandlers(socket, user);

    socket.on(
      CHAT_SOCKET_EVENTS.JOIN_CONVERSATION,
      async (payload: JoinConversationPayload | string) => {
        const conversationId = resolveConversationIdPayload(payload);
        if (!conversationId) {
          return;
        }

        const conv = await getConversation(conversationId);
        if (
          conv &&
          (!user.familyId || conv.familyId === user.familyId) &&
          conv.participants.includes(user._id)
        ) {
          socket.join(conversationRoom(conversationId));
          await markAllDelivered(conversationId, user._id);
        }
      }
    );

    socket.on(
      CHAT_SOCKET_EVENTS.LEAVE_CONVERSATION,
      (payload: JoinConversationPayload | string) => {
        const conversationId = resolveConversationIdPayload(payload);
        if (!conversationId) {
          return;
        }
        socket.leave(conversationRoom(conversationId));
      }
    );

    socket.on(
      CHAT_SOCKET_EVENTS.SEND_MESSAGE,
      async (payload: NewMessagePayload) => {
        await handleSendChatMessage({ socket, user, payload });
      }
    );

    registerChatReceiptHandlers(socket, user);
    socket.on("disconnect", (_reason: string) => undefined);
  });

  return io;
}
