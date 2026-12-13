import { getPdfPrimaryVisionTrigger } from "../../../utils/get-pdf-primary-vision-trigger.util";
import type { VisionTrigger } from "../../../utils/get-vision-trigger-diagnostics.util";

import { extractTextOrVisionFallback } from "../utils/extract-text-or-vision-fallback.util";
import type { ParsedResume } from "../utils/gpt-resume-post-processing/post-processor-types.util";
import { handleScannedPdfOCR } from "../utils/pdf-ocr.util";
import { parsePdfWithVision } from "./vision-fallback";

export interface ResolvedParserInput {
  rawText: string;
  isImageFlow: boolean;
  imageBuffers: Buffer[];
  mimeType: string;
  routeTrigger: VisionTrigger | null;
}

export async function resolveTextAndOcr(
  tempFilePath: string,
  ext: string
): Promise<ResolvedParserInput> {
  const { rawText, ocrOverride } = await extractTextOrVisionFallback(
    tempFilePath,
    ext
  );

  const ocr =
    ocrOverride ?? (await handleScannedPdfOCR(tempFilePath, ext, rawText));

  let routeTrigger: VisionTrigger | null = null;
  if (ocrOverride) {
    routeTrigger = "EXTRACT_FAILED";
  } else if (ocr.isImageFlow) {
    routeTrigger = getPdfPrimaryVisionTrigger(ext, rawText) ?? "PRIMARY_VISION";
  }

  return {
    rawText,
    isImageFlow: ocr.isImageFlow,
    imageBuffers: ocr.imageBuffers,
    mimeType: ocr.mimeType,
    routeTrigger,
  };
}

export function ensureParsableContent(options: {
  tempFilePath: string;
  ext: string;
  rawText: string;
  isImageFlow: boolean;
}): Promise<ParsedResume | null> {
  const { tempFilePath, ext, rawText, isImageFlow } = options;
  if (isImageFlow || rawText?.trim()) {
    return Promise.resolve(null);
  }
  if (ext === ".pdf") {
    return parsePdfWithVision(tempFilePath, "", "EMPTY_TEXT_FORCED");
  }
  return Promise.resolve(null);
}
