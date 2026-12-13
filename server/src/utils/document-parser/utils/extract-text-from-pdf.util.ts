import fs from "node:fs";
import { logger } from "../../logger";

interface PdfParserLike {
  getInfo(args: { parsePageInfo: boolean }): Promise<{
    pages?: { links?: { url?: string; text?: string }[] }[];
  }>;
  getText(): Promise<{ text?: unknown }>;
  destroy(): Promise<unknown>;
}

const MAX_PDF_BYTES = 15 * 1024 * 1024;

const MAX_PDF_PAGES = 50;

const PDF_EXTRACT_TIMEOUT_MS = 30_000;

export interface PdfExtractOptions {
  timeoutMs?: number;
}

function isPdfByteSizeAllowed(sizeBytes: number): boolean {
  return sizeBytes <= MAX_PDF_BYTES;
}

function isPdfPageCountAllowed(pageCount: number): boolean {
  return pageCount <= MAX_PDF_PAGES;
}

function withExtractTimeout<T>(
  task: Promise<T>,
  timeoutMs: number
): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error("Internal error"));
    }, timeoutMs);
    timer.unref?.();
  });
  const raced = Promise.race([task, timeout]);
  clearTimeout(timer);
  return raced;
}

interface PdfPageLink {
  url?: string;
  text?: string;
}

function collectUniqueLinks(
  pages: { links?: PdfPageLink[] }[] | undefined
): { url: string; label?: string }[] {
  const seen = new Set<string>();
  const uniqueLinks: { url: string; label?: string }[] = [];
  for (const page of pages ?? []) {
    for (const link of page.links ?? []) {
      if (!link.url || seen.has(link.url)) {
        continue;
      }
      seen.add(link.url);
      const label = link.text?.trim();
      uniqueLinks.push({ url: link.url, label: label || undefined });
    }
  }
  return uniqueLinks;
}

function appendLinksSection(
  text: string,
  uniqueLinks: { url: string; label?: string }[]
): string {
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

async function runPdfExtraction(parser: PdfParserLike): Promise<string> {
  const info = await parser.getInfo({ parsePageInfo: true });
  const pages = info.pages as { links?: PdfPageLink[] }[] | undefined;
  if (!isPdfPageCountAllowed(pages?.length ?? 0)) {
    return "";
  }

  const textResult = await parser.getText();
  const text = String(textResult.text || "").replace(/\0/g, "");
  return appendLinksSection(text, collectUniqueLinks(pages));
}

export const extractTextFromPDF = async (
  pdfPath: string,
  options: PdfExtractOptions = {}
): Promise<string> => {
  const { size } = fs.statSync(pdfPath);
  if (!isPdfByteSizeAllowed(size)) {
    return "";
  }
  const buffer = fs.readFileSync(pdfPath);
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });

  const timeoutMs = options.timeoutMs ?? PDF_EXTRACT_TIMEOUT_MS;
  const settled = await withExtractTimeout(
    runPdfExtraction(parser),
    timeoutMs
  ).then(
    (text) => ({ ok: true as const, text }),
    (error: unknown) => ({ ok: false as const, error })
  );
  await Promise.resolve()
    .then(() => parser.destroy())
    .catch((error: unknown) => {
      logger.warn(
        `[extractTextFromPDF] parser destroy failed: ${String(error)}`
      );
    });
  if (!settled.ok) {
    return Promise.reject(settled.error);
  }
  return settled.text;
};
