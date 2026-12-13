const DATE_RANGE_REGEX =
  /^(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}|\d{4}|\b(?:present|current|now)\b)(?:\s*[-–—]\s*(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}|\d{4}|\b(?:present|current|now)\b))?$/i;

export type PdfPrimaryVisionTrigger = "SCANNED_PDF" | "LAYOUT_SCRAMBLED";

function isLayoutScrambled(rawText: string): boolean {
  if (!rawText) {
    return false;
  }

  const lines = rawText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 15);

  let dateLineCount = 0;
  for (const line of lines) {
    if (DATE_RANGE_REGEX.test(line)) {
      dateLineCount++;
    }
  }

  return dateLineCount >= 3;
}

export function getPdfPrimaryVisionTrigger(
  ext: string,
  rawText: string
): PdfPrimaryVisionTrigger | null {
  if (ext !== ".pdf") {
    return null;
  }

  if (!rawText || rawText.trim().length < 100) {
    return "SCANNED_PDF";
  }
  if (isLayoutScrambled(rawText)) {
    return "LAYOUT_SCRAMBLED";
  }

  return null;
}
