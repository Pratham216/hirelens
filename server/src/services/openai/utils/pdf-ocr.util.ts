import { getPdfPrimaryVisionTrigger } from "../../../utils/get-pdf-primary-vision-trigger.util";
import { logger } from "../../../utils/logger";

import { renderPdfPagesIsolated } from "./render-pdf-pages-isolated.util";

const PDF_RENDER_VIEWPORT_SCALE = 2.0;

export interface OCRResult {
  isImageFlow: boolean;
  imageBuffers: Buffer[];
  mimeType: string;
}

export async function convertPdfToImages(
  tempFilePath: string
): Promise<OCRResult> {
  const result: OCRResult = {
    isImageFlow: false,
    imageBuffers: [],
    mimeType: "image/png",
  };

  try {
    logger.info("[GPT Parser] Converting PDF pages to images...");
    const imageBuffers = await renderPdfPagesIsolated(
      tempFilePath,
      PDF_RENDER_VIEWPORT_SCALE
    );

    if (imageBuffers.length > 0) {
      result.imageBuffers = imageBuffers;
      result.isImageFlow = true;
      logger.info(
        `[GPT Parser] Successfully converted ${result.imageBuffers.length} page(s) to images.`
      );
    }
  } catch (ocrErr) {
    logger.warn(
      "[GPT Parser Warning] Failed to convert PDF to images:",
      ocrErr instanceof Error ? ocrErr.message : ocrErr
    );
  }

  return result;
}

export async function handleScannedPdfOCR(
  tempFilePath: string,
  ext: string,
  rawText: string
): Promise<OCRResult> {
  const emptyResult: OCRResult = {
    isImageFlow: false,
    imageBuffers: [],
    mimeType: "image/png",
  };

  const trigger = getPdfPrimaryVisionTrigger(ext, rawText);
  if (!trigger) {
    return emptyResult;
  }

  return await convertPdfToImages(tempFilePath);
}
