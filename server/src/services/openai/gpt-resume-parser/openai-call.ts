import { logger } from "../../../utils/logger";
import { withAbortTimeout } from "../../../utils/with-timeout.util";
import {
  openai,
  zodResponseFormat,
} from "../../external/adapters/openai-external.adapter";
import { GPTResumeSchema } from "../../external/schemas/resume.schema";
import type { ParsedResume } from "../utils/gpt-resume-post-processing/post-processor-types.util";

export function buildUserContent(
  isImageFlow: boolean,
  imageBuffers: Buffer[],
  mimeType: string,
  rawText: string
):
  | string
  | Array<
      | { type: "text"; text: string }
      | { type: "image_url"; image_url: { url: string } }
    > {
  if (isImageFlow && imageBuffers.length > 0) {
    return [
      {
        type: "text",
        text: "Extract all structured details from the following resume page image(s).",
      },
      ...imageBuffers.map((imgBuf: Buffer) => ({
        type: "image_url" as const,
        image_url: {
          url: `data:${mimeType};base64,${imgBuf.toString("base64")}`,
        },
      })),
    ];
  }
  return rawText;
}

export async function callOpenAIResumeParser(
  systemPrompt: string,
  userContent:
    | string
    | Array<
        | { type: "text"; text: string }
        | { type: "image_url"; image_url: { url: string } }
      >,
  options?: { signal?: AbortSignal; label?: string }
): Promise<ParsedResume> {
  const label = options?.label ?? "resume-parse";
  logger.info(`[Resume Parse] OpenAI request start label=${label}`);
  const completion = await openai.chat.completions.parse(
    {
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userContent,
        },
      ],
      response_format: zodResponseFormat(GPTResumeSchema, "resume_parser"),
      temperature: 0.1,
    },
    ...(options?.signal ? [{ signal: options.signal }] : [])
  );

  const raw: unknown = completion.choices[0]?.message?.parsed;
  return GPTResumeSchema.parse(raw);
}

export async function attemptModelParse(
  systemPrompt: string,
  userContent: Parameters<typeof callOpenAIResumeParser>[1],
  timeoutMs: number,
  timeoutLabel: string
): Promise<ParsedResume> {
  return await withAbortTimeout(
    (signal) =>
      callOpenAIResumeParser(systemPrompt, userContent, {
        signal,
        label: timeoutLabel,
      }),
    timeoutMs,
    `${timeoutLabel} GPT parse timed out after ${timeoutMs / 1000}s`,
    { label: timeoutLabel }
  );
}
