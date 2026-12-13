import libre from "libreoffice-convert";
import { ensureSofficePath } from "../../utils/runtime-config.util";

ensureSofficePath();

export function convertAsync(
  document: Buffer,
  format: string
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    libre.convert(document, format, undefined, (error, result) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(result);
    });
  });
}
