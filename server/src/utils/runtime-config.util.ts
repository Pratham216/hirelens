import fs from "node:fs";

export function getEnv(key: string): string | undefined {
  return process.env[key];
}

export function ensureSofficePath(): void {
  if (process.platform !== "win32" && process.platform !== "darwin") {
    return;
  }
  if (process.env.SOFFICE_PATH) {
    return;
  }
  const candidates =
    process.platform === "win32"
      ? [
          "C:\\Program Files\\LibreOffice\\program\\soffice.exe",
          "C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe",
        ]
      : ["/Applications/LibreOffice.app/Contents/MacOS/soffice"];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      process.env.SOFFICE_PATH = candidate;
      return;
    }
  }
}
