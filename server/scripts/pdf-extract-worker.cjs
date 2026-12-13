/**
 * Reads the text of one PDF and prints it as JSON on stdout.
 *
 * Runs as its own short-lived `node` process, without the tsx loader the
 * server starts with: under tsx, loading pdf.js takes ~450 MB, which crashes
 * the 512 MB Render instance. Plain Node needs ~55 MB, freed on exit.
 *
 * Usage: node scripts/pdf-extract-worker.cjs <file.pdf> <maxPages>
 * Output: {"ok":true,"text":"…","links":[{url,label}],"pages":n}
 *      or {"ok":false,"error":"…"}
 */
const fs = require("node:fs");

async function main() {
  const [pdfPath, maxPagesArg] = process.argv.slice(2);
  const maxPages = Number(maxPagesArg) || 50;
  const { PDFParse } = require("pdf-parse");
  const parser = new PDFParse({ data: fs.readFileSync(pdfPath) });
  const info = await parser.getInfo({ parsePageInfo: true });
  const pages = info.pages ?? [];
  if (pages.length > maxPages) {
    return { ok: true, text: "", links: [], pages: pages.length };
  }
  const textResult = await parser.getText();
  const seen = new Set();
  const links = [];
  for (const page of pages) {
    for (const link of page.links ?? []) {
      if (!link.url || seen.has(link.url)) continue;
      seen.add(link.url);
      const label = link.text ? String(link.text).trim() : "";
      links.push({ url: link.url, label: label || undefined });
    }
  }
  return {
    ok: true,
    text: String(textResult.text || "").replace(/\0/g, ""),
    links,
    pages: pages.length,
  };
}

main().then(
  (result) => {
    process.stdout.write(JSON.stringify(result));
  },
  (error) => {
    process.stdout.write(
      JSON.stringify({ ok: false, error: String(error?.message || error) })
    );
    process.exitCode = 1;
  }
);
