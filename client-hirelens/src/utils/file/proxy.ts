import { getResumeViewUrl } from "@/pdf/candidate-profile/resume-fetch.util";
import { captureError } from "@/services/analytics";
import type { FileTypeVisual } from "@/types/chat";

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function extensionOf(fileName?: string): string {
  if (!fileName) {
    return "";
  }
  const i = fileName.lastIndexOf(".");
  return i >= 0 ? fileName.slice(i + 1).toLowerCase() : "";
}

function visual(
  badge: string,
  tileClass: string,
  textClass: string
): FileTypeVisual {
  return { badge, tileClass, textClass };
}

const IMAGE_EXTS = new Set(["png", "jpg", "jpeg", "gif", "webp", "svg"]);
const DOC_EXTS = new Set(["doc", "docx"]);
const SHEET_EXTS = new Set(["xls", "xlsx", "csv"]);
const PPT_EXTS = new Set(["ppt", "pptx"]);
const ARCHIVE_EXTS = new Set(["zip", "rar", "7z"]);
const AUDIO_EXTS = new Set(["mp3", "wav"]);
const VIDEO_EXTS = new Set(["mp4", "webm"]);

interface MatchRule {
  match: (mime: string, ext: string) => boolean;
  resolve: (ext: string) => FileTypeVisual;
}

const RULES: MatchRule[] = [
  {
    match: (mime, ext) => mime.startsWith("image/") || IMAGE_EXTS.has(ext),
    resolve: () => visual("IMG", "bg-success-100", "text-success-700"),
  },
  {
    match: (mime, ext) => mime.includes("pdf") || ext === "pdf",
    resolve: () => visual("PDF", "bg-danger-100", "text-danger-600"),
  },
  {
    match: (mime, ext) =>
      mime.includes("word") || mime.includes("msword") || DOC_EXTS.has(ext),
    resolve: () => visual("DOC", "bg-info-100", "text-info-700"),
  },
  {
    match: (mime, ext) =>
      mime.includes("sheet") || mime.includes("excel") || SHEET_EXTS.has(ext),
    resolve: (ext) =>
      visual(
        ext === "csv" ? "CSV" : "XLS",
        "bg-success-100",
        "text-success-700"
      ),
  },
  {
    match: (mime, ext) =>
      mime.includes("presentation") ||
      mime.includes("powerpoint") ||
      PPT_EXTS.has(ext),
    resolve: () => visual("PPT", "bg-warning-100", "text-warning-700"),
  },
  {
    match: (mime, ext) =>
      mime.includes("zip") ||
      mime.includes("rar") ||
      mime.includes("7z") ||
      mime.includes("compressed") ||
      ARCHIVE_EXTS.has(ext),
    resolve: () => visual("ZIP", "bg-warning-100", "text-warning-800"),
  },
  {
    match: (mime, ext) => mime.startsWith("audio/") || AUDIO_EXTS.has(ext),
    resolve: () => visual("AUD", "bg-brand-100", "text-brand-700"),
  },
  {
    match: (mime, ext) => mime.startsWith("video/") || VIDEO_EXTS.has(ext),
    resolve: () => visual("VID", "bg-brand-100", "text-brand-700"),
  },
  {
    match: (mime, ext) => mime.includes("text") || ext === "txt",
    resolve: () => visual("TXT", "bg-surface-muted", "text-fg-muted"),
  },
];

export function getFileTypeVisual(
  mimeType: string,
  fileName?: string
): FileTypeVisual {
  const mime = (mimeType || "").toLowerCase();
  const ext = extensionOf(fileName);
  const matched = RULES.find((rule) => rule.match(mime, ext));
  if (matched) {
    return matched.resolve(ext);
  }
  return visual(
    ext ? ext.slice(0, 3).toUpperCase() : "FILE",
    "bg-surface-muted",
    "text-fg-muted"
  );
}

async function openFileInNewTab(fileUrl: string): Promise<void> {
  const urlToOpen = await getResumeViewUrl(fileUrl);
  const opened = window.open(urlToOpen, "_blank", "noopener,noreferrer");

  if (!opened) {
    const link = document.createElement("a");
    link.href = urlToOpen;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export function safeOpenProxiedFileInNewTab(fileUrl: string): void {
  openFileInNewTab(fileUrl).catch((error) => {
    captureError(error, { message: "Failed to open file in new tab" });
  });
}

