function getEnv(key: keyof ImportMetaEnv, defaultValue = ""): string {
  const value = import.meta.env[key];
  return typeof value === "string" && value.length > 0 ? value : defaultValue;
}

function parseBoolean(
  value: string | undefined,
  defaultValue = false
): boolean {
  if (value === undefined || value === "") {
    return defaultValue;
  }
  return value.toLowerCase() === "true";
}

// Cloudflare Pages Functions cannot proxy WebSockets, so with a same-origin
// API the live sockets (chat, job updates) connect to the API host directly.
const SAME_ORIGIN_SOCKET_URL = "https://hirelens-api-5xe7.onrender.com";
const isSameOriginApi = getEnv("VITE_API_URL") === "same-origin";

export const ENV = {
  MODE: import.meta.env.MODE,
  IS_DEV: import.meta.env.DEV,
  IS_PROD: import.meta.env.PROD,
  BASE_URL: import.meta.env.BASE_URL,

  APP_ENV: getEnv("VITE_APP_ENV", "local"),

  MAINTENANCE_MODE: parseBoolean(getEnv("VITE_MAINTENANCE_MODE"), false),

  API_URL: isSameOriginApi
    ? window.location.origin
    : getEnv("VITE_API_URL", "http://localhost:8000"),

  SOCKET_URL:
    getEnv("VITE_SOCKET_URL") ||
    (isSameOriginApi
      ? SAME_ORIGIN_SOCKET_URL
      : getEnv("VITE_API_URL", "http://localhost:8000")),

  POSTHOG: {
    KEY: getEnv("VITE_POSTHOG_KEY", ""),
    HOST: getEnv("VITE_POSTHOG_HOST", "https://us.i.posthog.com"),
    get ENABLED(): boolean {
      return getEnv("VITE_APP_ENV", "local") !== "local" && Boolean(this.KEY);
    },
  },
} as const;
