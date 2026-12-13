import type { Response } from "express";
import { StatusCodes } from "../constants/status-codes";

export interface CsvDownloadPayload {
  filename: string;
  headerLine: string;
  rowLines: string[];
  metadataLines?: string[];
}

export function sendCsvDownload(
  res: Response,
  payload: CsvDownloadPayload
): void {
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${payload.filename}"`
  );
  res.setHeader("Cache-Control", "no-store");
  res.status(StatusCodes.OK);
  res.write("\ufeff");
  for (const line of payload.metadataLines ?? []) {
    res.write(line);
  }
  res.write(payload.headerLine);
  for (const line of payload.rowLines) {
    res.write(line);
  }
  res.end();
}
