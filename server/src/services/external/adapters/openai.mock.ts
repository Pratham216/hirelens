import { isLocalEnv } from "../../../utils/app-env";
import { getEnv } from "../../../utils/runtime-config.util";
import { type JsonSchema, mockValueForSchema } from "./openai-mock-schema";

const MOCK_EMBEDDING_DIMENSIONS = 512;

export function isOpenAiMockEnabled(): boolean {
  if (getEnv("OPENAI_MOCK") === "false") {
    return false;
  }
  if (getEnv("OPENAI_MOCK") === "true") {
    return true;
  }
  return isLocalEnv && !getEnv("OPENAI_API_KEY");
}

const readResponseSchema = (body: {
  response_format?: unknown;
}): JsonSchema | null => {
  const format = body.response_format as {
    json_schema?: { schema?: unknown };
  } | null;
  const schema = format?.json_schema?.schema;
  if (schema && typeof schema === "object") {
    return schema as JsonSchema;
  }
  return null;
};

const zeroUsage = () => ({
  prompt_tokens: 0,
  completion_tokens: 0,
  total_tokens: 0,
});

const assistantMessage = (content: string, parsed: unknown) => ({
  role: "assistant",
  content,
  parsed,
  refusal: null,
});

export const mockChatCompletions = {
  completions: {
    parse: (body: { response_format?: unknown }) => {
      const schema = readResponseSchema(body);
      const parsed = schema ? mockValueForSchema(schema) : null;
      return Promise.resolve({
        id: "mock-chatcmpl-parse",
        choices: [
          {
            index: 0,
            message: assistantMessage(JSON.stringify(parsed), parsed),
            finish_reason: "stop",
          },
        ],
        usage: zeroUsage(),
      });
    },
    create: (body: { response_format?: unknown }) => {
      const schema = readResponseSchema(body);
      const output = schema ? mockValueForSchema(schema) : {};
      const content = JSON.stringify(output);
      return Promise.resolve({
        id: "mock-chatcmpl-create",
        choices: [
          {
            index: 0,
            message: { role: "assistant", content, refusal: null },
            finish_reason: "stop",
          },
        ],
        usage: zeroUsage(),
      });
    },
  },
};

const hashText = (text: string): number => {
  let hash = 0;
  for (const char of text) {
    hash = (hash * 31 + char.charCodeAt(0)) % 1_000_000_007;
  }
  return Math.abs(hash);
};

const mockEmbeddingVector = (text: string, dimensions: number): number[] => {
  const seed = hashText(text);
  return Array.from({ length: dimensions }, (_, index) => {
    const shift = (index * 7) % 24;
    const byte = Math.floor(seed / 2 ** shift) % 256;
    return byte / 255 + 0.01;
  });
};

export const mockEmbeddings = {
  create: (body: { input?: string | string[]; dimensions?: number }) => {
    const inputs = Array.isArray(body.input) ? body.input : [body.input ?? ""];
    const dimensions = body.dimensions ?? MOCK_EMBEDDING_DIMENSIONS;
    return Promise.resolve({
      data: inputs.map((text, index) => ({
        object: "embedding",
        index,
        embedding: mockEmbeddingVector(text, dimensions),
      })),
      usage: { prompt_tokens: 0, total_tokens: 0 },
    });
  },
};
