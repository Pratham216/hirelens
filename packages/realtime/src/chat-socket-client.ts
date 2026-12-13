import type { Socket } from "socket.io-client";
import { createSocketNamespace } from "./create-socket-namespace";

const chatNamespace = createSocketNamespace({
  transports: ["websocket"],
  withCredentials: false,
  reconnection: true,
});

export function configureChatSocket(config: { apiUrl: string }): void {
  chatNamespace.configure(config);
}

export function acquireChatSocketConnection(options?: {
  apiUrl?: string;
  accessTokenCookie?: string;
}): Socket | null {
  return chatNamespace.acquire(options);
}

export function releaseChatSocketConnection(): void {
  chatNamespace.release();
}

export function getChatSocketConnection(): Socket | null {
  return chatNamespace.get();
}
