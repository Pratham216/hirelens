import { readFile } from "node:fs/promises";
import { StatusCodes } from "../constants/status-codes";
import { extractTextFromDOCX } from "./document-parser/utils/extract-text-from-docx.util";
import { extractTextFromPDF } from "./document-parser/utils/extract-text-from-pdf.util";

const PLAIN_TEXT_EXTENSIONS = new Set([
  "txt",
  "text",
  "md",
  "markdown",
  "csv",
  "log",
]);

export const extractTextFromFile = async (
  filePath: string
): Promise<string> => {
  const fileExtension = filePath.split(".").pop()?.toLowerCase();

  if (fileExtension === "pdf") {
    return await extractTextFromPDF(filePath);
  }
  if (fileExtension === "docx") {
    return await extractTextFromDOCX(filePath);
  }
  if (fileExtension && PLAIN_TEXT_EXTENSIONS.has(fileExtension)) {
    return (await readFile(filePath, "utf8")).trim();
  }
  return Promise.reject(
    Object.assign(
      new Error(
        `Unsupported file type${fileExtension ? ` (.${fileExtension})` : ""}. Please upload a PDF, DOCX, or plain text file.`
      ),
      { statusCode: StatusCodes.BAD_REQUEST }
    )
  );
};
