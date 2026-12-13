import fs from "node:fs";
import mammoth from "mammoth";

const MAX_DOCX_BYTES = 15 * 1024 * 1024;

const DOCX_EXTRACT_TIMEOUT_MS = 30_000;

export interface DocxExtractOptions {
  timeoutMs?: number;
}

function isDocxByteSizeAllowed(sizeBytes: number): boolean {
  return sizeBytes <= MAX_DOCX_BYTES;
}

function withDocxTimeout<T>(task: Promise<T>, timeoutMs: number): Promise<T> {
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

interface DocxMarkdownConverter {
  convertToMarkdown: (options: {
    buffer: Buffer;
  }) => Promise<{ value: string }>;
}

function isDocxMarkdownConverter(
  value: unknown
): value is DocxMarkdownConverter {
  if (value === null || typeof value !== "object") {
    return false;
  }
  if ("convertToMarkdown" in value) {
    return typeof value.convertToMarkdown === "function";
  }
  return false;
}

function convertDocxBuffer(buffer: Buffer): Promise<{ value: string }> {
  const source: unknown = mammoth;
  if (isDocxMarkdownConverter(source)) {
    return source.convertToMarkdown({ buffer });
  }
  return Promise.resolve({ value: "" });
}

export const extractTextFromDOCX = (
  docxPath: string,
  options: DocxExtractOptions = {}
): Promise<string> =>
  new Promise((resolve, reject) => {
    const size = fs.statSync(docxPath).size;
    if (isDocxByteSizeAllowed(size) === false) {
      resolve("");
      return;
    }
    fs.readFile(docxPath, (error, data) => {
      if (error) {
        reject();
        return;
      }
      const timeoutMs = options.timeoutMs ?? DOCX_EXTRACT_TIMEOUT_MS;
      withDocxTimeout(convertDocxBuffer(data), timeoutMs).then(
        (result: { value: string }) => {
          resolve(result.value);
        },
        (err: unknown) => {
          reject(err);
        }
      );
    });
  });
