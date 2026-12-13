import type { RenderPdfPagesReply } from "../../../types/render-pdf-pages-reply.type";
import type { RenderPdfPagesRequest } from "../../../types/render-pdf-pages-request.type";

const originalEndsWith = String.prototype.endsWith;
String.prototype.endsWith = function (
  searchString: string,
  endPosition?: number
): boolean {
  if (searchString === "/") {
    const strVal = String(this);
    if (originalEndsWith.call(strVal, "\\", endPosition)) {
      return true;
    }
  }
  return originalEndsWith.call(this, searchString, endPosition);
};

function reply(message: RenderPdfPagesReply): void {
  if (!process.send) {
    process.exit(1);
  }
  process.send(message, () => {
    process.exit(0);
  });
}

async function renderPages(request: RenderPdfPagesRequest): Promise<void> {
  try {
    const { pdfToPng } = require("pdf-to-png-converter");
    const pages: { content: Buffer }[] = await pdfToPng(request.filePath, {
      viewportScale: request.viewportScale,
    });
    reply({ ok: true, pages: pages.map((page) => page.content) });
  } catch (error: unknown) {
    reply({
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

process.once("message", (request: RenderPdfPagesRequest) => {
  renderPages(request);
});
