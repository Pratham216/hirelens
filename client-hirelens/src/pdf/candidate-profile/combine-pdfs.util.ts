import { PDFDocument } from "pdf-lib";

export async function combinePDFs(
  pdf1Blob: Blob,
  pdf2Blob: Blob | null
): Promise<Blob> {
  if (!pdf2Blob) {
    return pdf1Blob;
  }

  const combinedPdf = await PDFDocument.create();
  const reportCardBytes = await pdf1Blob.arrayBuffer();
  const reportCardPdf = await PDFDocument.load(reportCardBytes);

  const reportCardPages = await combinedPdf.copyPages(
    reportCardPdf,
    reportCardPdf.getPageIndices()
  );
  for (const page of reportCardPages) {
    combinedPdf.addPage(page);
  }

  const resumeBytes = await pdf2Blob.arrayBuffer();
  const resumePdf = await PDFDocument.load(resumeBytes);
  const resumePageIndices = resumePdf.getPageIndices();

  const resumePages = await combinedPdf.copyPages(resumePdf, resumePageIndices);
  for (const page of resumePages) {
    combinedPdf.addPage(page);
  }

  const pdfBytes = await combinedPdf.save();
  return new Blob([new Uint8Array(pdfBytes)], {
    type: "application/pdf",
  });
}
