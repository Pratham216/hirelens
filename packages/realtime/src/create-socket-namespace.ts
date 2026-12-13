import Cookies from "js-cookie";
import { io, type Socket } from "socket.io-client";

const TRAILING_SLASH_REGEX = /\/+$/;

export interface SocketNamespaceOptions {
  transports?: ("websocket" | "polling")[];
  withCredentials?: boolean;
  reconnection?: boolean;
}

interface NamespaceState {
  url: string;
  socket: Socket | null;
  refCount: number;
}

export function createSocketNamespace(
  defaultOptions: SocketNamespaceOptions = {}
) {
  const state: NamespaceState = { url: "", socket: null, refCount: 0 };

  function configure(config: { apiUrl: string }): void {
    state.url = config.apiUrl.replace(TRAILING_SLASH_REGEX, "");
  }

  function acquire(options?: {
    apiUrl?: string;
    accessTokenCookie?: string;
  }): Socket | null {
    const accessToken = Cookies.get(
      options?.accessTokenCookie ?? "access_token"
    );
    const url = (options?.apiUrl ?? state.url).replace(
      TRAILING_SLASH_REGEX,
      ""
    );
    if (!(accessToken && url)) {
      return null;
    }
    if (state.socket) {
      state.socket.auth = { token: accessToken };
      if (!state.socket.connected) {
        state.socket.connect();
      }
    } else {
      state.socket = io(url, {
        auth: { token: accessToken },
        transports: defaultOptions.transports ?? ["websocket", "polling"],
        withCredentials: defaultOptions.withCredentials ?? true,
        autoConnect: true,
        reconnection: defaultOptions.reconnection ?? true,
        reconnectionAttempts: Number.POSITIVE_INFINITY,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
      });
    }
    state.refCount += 1;
    return state.socket;
  }

  function release(): void {
    state.refCount = Math.max(0, state.refCount - 1);
    if (state.refCount === 0 && state.socket) {
      state.socket.removeAllListeners();
      state.socket.disconnect();
      state.socket = null;
    }
  }

  function get(): Socket | null {
    return state.socket;
  }

  return { configure, acquire, release, get };
}
