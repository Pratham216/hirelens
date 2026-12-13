import OpenAI from "openai";
import { zodResponseFormat as openAiZodResponseFormat } from "openai/helpers/zod";
import { isLocalEnv } from "../../../utils/app-env";
import { logVendorCall } from "../../../utils/request-verbose.util";
import { getEnv } from "../../../utils/runtime-config.util";
import { BaseExternalService } from "../base-external-service.service";
import { registerExternalService } from "../external-service-registry.service";

class OpenAIExternalService extends BaseExternalService {
  private client: OpenAI | undefined;

  constructor() {
    super("openai", { timeoutMs: 0, maxAttempts: 1 });
  }

  isConfigured(): boolean {
    return Boolean(
      getEnv("OPENAI_API_KEY") || (isLocalEnv ? "local-placeholder" : "")
    );
  }

  getClient(): OpenAI {
    if (!this.client) {
      const apiKey =
        getEnv("OPENAI_API_KEY") ||
        (isLocalEnv ? "local-placeholder" : undefined);
      this.client = new OpenAI({ apiKey });
    }
    logVendorCall({ vendor: "openai", operation: "get-client", status: "ok" });
    return this.client;
  }
}

const openAIService = new OpenAIExternalService();

registerExternalService(openAIService);

export type OpenAIClient = OpenAI;

export const zodResponseFormat = openAiZodResponseFormat;

import {
  isOpenAiMockEnabled,
  mockChatCompletions,
  mockEmbeddings,
} from "./openai.mock";

export const openai: OpenAI = new Proxy({} as OpenAI, {
  get(_target, prop, _receiver) {
    if (isOpenAiMockEnabled()) {
      if (prop === "chat") {
        return mockChatCompletions;
      }
      if (prop === "embeddings") {
        return mockEmbeddings;
      }
    }
    const client = openAIService.getClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function"
      ? (value as (...args: unknown[]) => unknown).bind(client)
      : value;
  },
});
