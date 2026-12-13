import { isLocalEnv } from "./app-env";
import { getEnv } from "./runtime-config.util";

export function getBaseServerUrl(): string {
  const backendUrl = getEnv("BACKEND_URL");
  if (backendUrl) {
    return backendUrl;
  }
  const apiUrl = getEnv("API_URL");
  if (apiUrl) {
    return apiUrl;
  }
  const serverUrl = getEnv("SERVER_URL");
  if (serverUrl) {
    return serverUrl;
  }
  if (isLocalEnv) {
    const port = getEnv("PORT") || 8000;
    return `http://localhost:${port}`;
  }
  return "";
}
