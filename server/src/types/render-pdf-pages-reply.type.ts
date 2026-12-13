export type RenderPdfPagesReply =
  | { ok: true; pages: Uint8Array[] }
  | { ok: false; error: string };
