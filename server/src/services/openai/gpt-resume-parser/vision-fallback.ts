import { getVisionRetryDiagnostics } from "../../../utils/get-vision-retry-diagnostics.util";
import type { VisionTrigger } from "../../../utils/get-vision-trigger-diagnostics.util";
import { VISION_SYSTEM_PROMPT } from "../constants/parser-prompt";
import type { ParsedResume } from "../utils/gpt-resume-post-processing/post-processor-types.util";
import { convertPdfToImages } from "../utils/pdf-ocr.util";
import { attemptModelParse, buildUserContent } from "./openai-call";
import type { ParseResumeWithGptOptions } from "./parser-types";
import { VISION_GPT_TIMEOUT_MS } from "./parser-types";
import { applyPostProcessing } from "./post-process";

export async function parsePdfWithVision(
  tempFilePath: string,
  rawText: string,
  _visionTrigger: VisionTrigger
): Promise<ParsedResume | null> {
  const vision = await convertPdfToImages(tempFilePath);
  if (!(vision.isImageFlow && vision.imageBuffers.length > 0)) {
    return null;
  }

  const userContent = buildUserContent(
    true,
    vision.imageBuffers,
    vision.mimeType,
    rawText
  );
  const resume = await attemptModelParse(
    VISION_SYSTEM_PROMPT,
    userContent,
    VISION_GPT_TIMEOUT_MS,
    "Vision"
  );
  return applyPostProcessing(resume, rawText);
}

export async function retryWithVisionIfNeeded(
  result: ParsedResume,
  rawText: string,
  tempFilePath: string,
  alreadyImageFlow: boolean,
  ext: string,
  parseOptions?: ParseResumeWithGptOptions
): Promise<{ result: ParsedResume; visionAttempted: boolean }> {
  if (alreadyImageFlow || ext !== ".pdf") {
    return { result, visionAttempted: false };
  }

  const diagnostics = getVisionRetryDiagnostics(
    result,
    rawText,
    "after_text_parse",
    {
      checkFabricatedParse: parseOptions?.checkFabricatedParse,
    }
  );

  if (!diagnostics.shouldRetry) {
    return { result, visionAttempted: false };
  }

  const visionTrigger = diagnostics.triggers[0] ?? "QUALITY_CONTACT";

  const visionResume = await parsePdfWithVision(
    tempFilePath,
    rawText,
    visionTrigger
  );

  return {
    result: visionResume ?? result,
    visionAttempted: true,
  };
}
