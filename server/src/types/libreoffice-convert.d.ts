/**
 * Type definitions for libreoffice-convert
 * This library doesn't have official types, so we declare them here
 */

declare module "libreoffice-convert" {
  /**
   * Convert a document using LibreOffice
   * @param document - Buffer containing the document to convert
   * @param format - Target format (e.g., '.pdf', '.docx', '.txt')
   * @param filter - Optional filter parameter
   * @param callback - Callback function receiving error and result buffer
   */
  export function convert(
    document: Buffer,
    format: string,
    filter: unknown,
    callback: (error: Error | null, result: Buffer) => void
  ): void;
}
