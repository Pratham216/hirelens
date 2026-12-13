import type { VisionTrigger } from "../../../utils/get-vision-trigger-diagnostics.util";
import {
  STANDARD_SYSTEM_PROMPT,
  VISION_SYSTEM_PROMPT,
} from "../constants/parser-prompt";
import type { ParsedResume } from "../utils/gpt-resume-post-processing/post-processor-types.util";
import { attemptModelParse, buildUserContent } from "./openai-call";
import type { ParseResumeWithGptOptions } from "./parser-types";
import { TEXT_GPT_TIMEOUT_MS, VISION_GPT_TIMEOUT_MS } from "./parser-types";
import { applyPostProcessing, isParseFabricated } from "./post-process";
import { ensureParsableContent } from "./resolve-input";
import { parsePdfWithVision, retryWithVisionIfNeeded } from "./vision-fallback";

interface PrimarySection {
  tempFilePath: string;
  ext: string;
  rawText: string;
  isImageFlow: boolean;
  imageBuffers: Buffer[];
  mimeType: string;
  parseOptions?: ParseResumeWithGptOptions;
  checkFabricatedParse: boolean;
}

function rejectIfFabricated(
  result: ParsedResume,
  rawText: string,
  checkFabricatedParse: boolean,
  message: string
): Promise<void> {
  if (isParseFabricated(result, rawText, checkFabricatedParse)) {
    return Promise.reject(new Error(message));
  }
  return Promise.resolve();
}

async function runPrimarySection(
  options: PrimarySection
): Promise<ParsedResume> {
  const {
    tempFilePath,
    ext,
    rawText,
    isImageFlow,
    imageBuffers,
    mimeType,
    parseOptions,
    checkFabricatedParse,
  } = options;
  const userContent = buildUserContent(
    isImageFlow,
    imageBuffers,
    mimeType,
    rawText
  );
  const systemPrompt = isImageFlow
    ? VISION_SYSTEM_PROMPT
    : STANDARD_SYSTEM_PROMPT;
  const primaryTimeoutMs = isImageFlow
    ? VISION_GPT_TIMEOUT_MS
    : TEXT_GPT_TIMEOUT_MS;
  const timeoutLabel = isImageFlow ? "Vision" : "Text";

  const resume = await attemptModelParse(
    systemPrompt,
    userContent,
    primaryTimeoutMs,
    timeoutLabel
  );
  const result = applyPostProcessing(resume, rawText);
  await rejectIfFabricated(
    result,
    rawText,
    checkFabricatedParse,
    "Primary parse rejected as fabricated/placeholder profile"
  );

  const retryOutcome = await retryWithVisionIfNeeded(
    result,
    rawText,
    tempFilePath,
    isImageFlow,
    ext,
    parseOptions
  );
  if (retryOutcome.visionAttempted) {
    await rejectIfFabricated(
      retryOutcome.result,
      rawText,
      checkFabricatedParse,
      "Vision parse rejected as fabricated/placeholder profile"
    );
  }
  return retryOutcome.result;
}

export async function parsePrimaryOrVisionFallback(options: {
  fileUrl: string;
  tempFilePath: string;
  ext: string;
  rawText: string;
  isImageFlow: boolean;
  imageBuffers: Buffer[];
  mimeType: string;
  routeTrigger: VisionTrigger | null;
  parseOptions?: ParseResumeWithGptOptions;
}): Promise<ParsedResume> {
  const {
    tempFilePath,
    ext,
    rawText,
    isImageFlow,
    imageBuffers,
    mimeType,
    parseOptions,
  } = options;
  const checkFabricatedParse = parseOptions?.checkFabricatedParse === true;

  const forced = await ensureParsableContent({
    tempFilePath,
    ext,
    rawText,
    isImageFlow,
  });
  if (forced) {
    await rejectIfFabricated(
      forced,
      rawText,
      checkFabricatedParse,
      "Forced vision parse rejected as fabricated/placeholder profile"
    );
    return forced;
  }

  try {
    return await runPrimarySection({
      tempFilePath,
      ext,
      rawText,
      isImageFlow,
      imageBuffers,
      mimeType,
      parseOptions,
      checkFabricatedParse,
    });
  } catch (primaryError) {
    if (isImageFlow || ext !== ".pdf") {
      return Promise.reject(primaryError);
    }

    const escalation = await parsePdfWithVision(
      tempFilePath,
      rawText,
      "TEXT_GPT_FAILED"
    );
    if (!escalation) {
      return Promise.reject(primaryError);
    }
    await rejectIfFabricated(
      escalation,
      rawText,
      checkFabricatedParse,
      "Vision escalation parse rejected as fabricated/placeholder profile"
    );
    return escalation;
  }
}
