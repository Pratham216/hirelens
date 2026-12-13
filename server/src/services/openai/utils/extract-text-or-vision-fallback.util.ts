import { extractTextFromDOCX } from "../../../utils/document-parser/utils/extract-text-from-docx.util";
import { extractTextFromPDF } from "../../../utils/document-parser/utils/extract-text-from-pdf.util";
import type { OCRResult } from "./pdf-ocr.util";

async function extractText(
  filePath: string,
  ext: string
): Promise<string | null> {
  if (ext === ".pdf") {
    return await extractTextFromPDF(filePath);
  }
  if (ext === ".docx") {
    return await extractTextFromDOCX(filePath);
  }
  return null;
}

export async function extractTextOrVisionFallback(
  tempFilePath: string,
  ext: string
): Promise<{ rawText: string; ocrOverride: OCRResult | null }> {
  const rawText = await extractText(tempFilePath, ext);
  if (rawText === null) {
    return { rawText: "", ocrOverride: null };
  }
  return { rawText, ocrOverride: null };
}
