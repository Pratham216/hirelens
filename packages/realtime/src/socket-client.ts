import type { QueryClient } from "@tanstack/react-query";
import type { Socket } from "socket.io-client";
import { createSocketNamespace } from "./create-socket-namespace";

let queryClientRef: QueryClient | null = null;
const statusListeners = new Set<(connected: boolean) => void>();

const namespace = createSocketNamespace({
  transports: ["websocket", "polling"],
  withCredentials: true,
  reconnection: true,
});

export function configureRealtimeSocket(config: { apiUrl: string }): void {
  namespace.configure(config);
}

function notifyConnectionStatus(connected: boolean): void {
  for (const listener of statusListeners) {
    listener(connected);
  }
}

function bindConnectionListeners(socket: Socket): void {
  const onConnect = () => {
    notifyConnectionStatus(true);
  };
  const onDisconnect = () => {
    notifyConnectionStatus(false);
  };
  socket.off("connect", onConnect);
  socket.off("disconnect", onDisconnect);
  socket.on("connect", onConnect);
  socket.on("disconnect", onDisconnect);
}

export function subscribeSocketStatus(
  listener: (connected: boolean) => void
): () => void {
  statusListeners.add(listener);
  listener(namespace.get()?.connected ?? false);
  return () => {
    statusListeners.delete(listener);
  };
}

export function setRealtimeQueryClient(client: QueryClient): void {
  queryClientRef = client;
}

export function getRealtimeQueryClient(): QueryClient | null {
  return queryClientRef;
}

export function acquireSocket(): Socket | null {
  const hadSocket = namespace.get() !== null;
  const socket = namespace.acquire();
  if (socket && !hadSocket) {
    bindConnectionListeners(socket);
  }
  return socket;
}

export function releaseSocket(): void {
  namespace.release();
}

export function getSocket(): Socket | null {
  return namespace.get();
}

export function isSocketConnected(): boolean {
  return namespace.get()?.connected ?? false;
}
