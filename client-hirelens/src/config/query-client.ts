import type { AppQueryClientOptions } from "@hirelens/api-client/create-query-client";
import { createAppQueryClient as createSharedAppQueryClient } from "@hirelens/api-client/create-query-client";
import { captureError } from "@/services/analytics";

export function createAppQueryClient(options: AppQueryClientOptions = {}) {
  return createSharedAppQueryClient({ ...options, captureError });
}
