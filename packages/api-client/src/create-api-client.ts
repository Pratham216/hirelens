import axios, {
  type AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import Cookies from "js-cookie";
import { createCookieTokenRefresh } from "./create-cookie-token-refresh.util";
import { isAuthRefreshRequest } from "./is-auth-refresh-request.util";

const DEFAULT_SESSION_REPLACED_CODE = "SESSION_REPLACED";
const DEFAULT_ACCESS_TOKEN_COOKIE = "access_token";
const DEFAULT_REQUEST_TIMEOUT_MS = 30_000;

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

export interface CreateApiClientOptions {
  baseUrl: string;

  onSessionReplaced?: () => void;

  onUnauthorized?: (error: AxiosError) => void;

  sessionReplacedCode?: string;

  accessTokenCookie?: string;

  refreshPath?: string;
}

function normalizeCode(code: unknown): string {
  return typeof code === "string" ? code.toLowerCase() : "";
}

function isSessionReplaced(
  error: unknown,
  sessionReplacedCode: string
): boolean {
  if (!axios.isAxiosError(error)) {
    return false;
  }
  const data = error.response?.data;
  if (!data || typeof data !== "object") {
    return false;
  }
  const record = data as { code?: string; error?: { code?: string } };
  const expected = normalizeCode(sessionReplacedCode);
  if (!expected) {
    return false;
  }
  return (
    normalizeCode(record.code) === expected ||
    normalizeCode(record.error?.code) === expected
  );
}

function bearerTokenOf(
  request: InternalAxiosRequestConfig
): string | undefined {
  const sent = String(request.headers.Authorization ?? "");
  return sent.startsWith("Bearer ") ? sent.slice(7) : undefined;
}

export function createApiClient(
  options: CreateApiClientOptions
): AxiosInstance {
  const {
    baseUrl,
    onSessionReplaced,
    onUnauthorized,
    sessionReplacedCode = DEFAULT_SESSION_REPLACED_CODE,
    accessTokenCookie = DEFAULT_ACCESS_TOKEN_COOKIE,
    refreshPath,
  } = options;

  const client = axios.create({
    baseURL: baseUrl,
    withCredentials: true,
    timeout: DEFAULT_REQUEST_TIMEOUT_MS,
  });

  const refreshAccessToken = refreshPath
    ? createCookieTokenRefresh({
        baseUrl,
        refreshPath,
        accessTokenCookie,
        isSessionReplacedError: (error) =>
          isSessionReplaced(error, sessionReplacedCode),
      })
    : null;

  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = Cookies.get(accessTokenCookie);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  client.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const status = error.response?.status;
      const originalRequest = error.config as
        | RetriableRequestConfig
        | undefined;

      if (status !== 401 || !originalRequest) {
        return Promise.reject(error);
      }

      if (isSessionReplaced(error, sessionReplacedCode)) {
        onSessionReplaced?.();
        return Promise.reject(error);
      }

      if (
        refreshPath &&
        refreshAccessToken &&
        !originalRequest._retry &&
        !isAuthRefreshRequest(originalRequest.url, refreshPath)
      ) {
        originalRequest._retry = true;
        const outcome = await refreshAccessToken(
          bearerTokenOf(originalRequest)
        );
        if (outcome.token) {
          originalRequest.headers.Authorization = `Bearer ${outcome.token}`;
          return client(originalRequest);
        }
        if (outcome.replaced) {
          onSessionReplaced?.();
          return Promise.reject(error);
        }
      }

      onUnauthorized?.(error);
      return Promise.reject(error);
    }
  );

  return client;
}
