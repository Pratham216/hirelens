import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { logger } from "../../logger";

const MAX_PDF_BYTES = 15 * 1024 * 1024;

const MAX_PDF_PAGES = 50;

const PDF_EXTRACT_TIMEOUT_MS = 30_000;

/**
 * pdf.js is read in a separate plain-Node process (scripts/pdf-extract-worker.cjs).
 * The server runs under the tsx loader, which makes loading pdf.js cost ~450 MB
 * and crashed the 512 MB Render instance on every JD or resume upload.
 */
const PDF_WORKER_PATH = path.join(
  process.cwd(),
  "scripts",
  "pdf-extract-worker.cjs"
);

export interface PdfExtractOptions {
  timeoutMs?: number;
}

function isPdfByteSizeAllowed(sizeBytes: number): boolean {
  return sizeBytes <= MAX_PDF_BYTES;
}

interface PdfPageLink {
  url: string;
  label?: string;
}

interface PdfWorkerResult {
  ok: boolean;
  text?: string;
  links?: PdfPageLink[];
  pages?: number;
  error?: string;
}

function appendLinksSection(text: string, uniqueLinks: PdfPageLink[]): string {
  if (uniqueLinks.length === 0) {
    return text;
  }
  return (
    `${text}\n\n--- EXTRACTED HYPERLINKS ---\n` +
    uniqueLinks
      .map((item) =>
        item.label ? `- ${item.label}: ${item.url}` : `- ${item.url}`
      )
      .join("\n")
  );
}

function runPdfWorker(
  pdfPath: string,
  timeoutMs: number
): Promise<PdfWorkerResult> {
  const env = { ...process.env };
  // The child must not inherit the tsx loader (that is the whole point).
  delete env.NODE_OPTIONS;
  return new Promise((resolve, reject) => {
    execFile(
      process.execPath,
      [PDF_WORKER_PATH, pdfPath, String(MAX_PDF_PAGES)],
      { timeout: timeoutMs, maxBuffer: 32 * 1024 * 1024, env },
      (error, stdout) => {
        let parsed: PdfWorkerResult | null = null;
        try {
          parsed = JSON.parse(stdout) as PdfWorkerResult;
        } catch {
          parsed = null;
        }
        if (parsed) {
          resolve(parsed);
          return;
        }
        reject(error ?? new Error("PDF worker returned no result"));
      }
    );
  });
}

export const extractTextFromPDF = async (
  pdfPath: string,
  options: PdfExtractOptions = {}
): Promise<string> => {
  const { size } = fs.statSync(pdfPath);
  if (!isPdfByteSizeAllowed(size)) {
    return "";
  }
  const result = await runPdfWorker(
    pdfPath,
    options.timeoutMs ?? PDF_EXTRACT_TIMEOUT_MS
  );
  if (!result.ok) {
    logger.warn(`[extractTextFromPDF] could not read PDF: ${result.error}`);
    return Promise.reject(new Error("Internal error"));
  }
  return appendLinksSection(result.text ?? "", result.links ?? []);
};
