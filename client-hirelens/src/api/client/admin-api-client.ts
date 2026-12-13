import { createApiClient } from "@hirelens/api-client/create-api-client";
import { API_BASE_URL } from "@/api/url";

export const adminApiClient = createApiClient({
  baseUrl: API_BASE_URL,
  accessTokenCookie: "system_admin_header_only",
});
