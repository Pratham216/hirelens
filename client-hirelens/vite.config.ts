import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// HG-0442 chunk rules in match order (first hit wins). See manualChunks
// comment for why the order matters.
const VENDOR_CHUNK_RULES: [string, string][] = [
  ["posthog", "posthog-vendor"],
  ["tiptap", "tiptap-vendor"],
  ["prosemirror", "tiptap-vendor"],
  ["linkifyjs", "tiptap-vendor"],
  ["country-state-city", "geo-vendor"],
  ["radix-ui", "radix-vendor"],
  ["/radix/", "radix-vendor"],
  ["@tanstack", "tanstack-vendor"],
  ["react-router", "router-vendor"],
  ["react-hook-form", "form-vendor"],
  ["@hookform", "form-vendor"],
  ["/zod/", "form-vendor"],
  ["company-email-validator", "email-vendor"],
  ["pdfjs-dist", "pdf-vendor"],
  ["react-pdf", "pdf-vendor"],
  ["pdf-lib", "pdf-vendor"],
  ["fontkit", "pdf-vendor"],
  ["yoga-layout", "pdf-vendor"],
  ["linebreak", "pdf-vendor"],
  ["hyphen/", "pdf-vendor"],
  ["bidi-js", "pdf-vendor"],
  ["/docx/", "doc-vendor"],
  ["mammoth", "doc-vendor"],
  ["framer-motion", "motion-vendor"],
  ["motion-dom", "motion-vendor"],
  ["date-fns", "date-vendor"],
  ["floating-ui", "floating-ui-vendor"],
  ["recharts", "charts-vendor"],
  ["/d3-", "charts-vendor"],
  ["swiper", "swiper-vendor"],
  ["/react/", "react-vendor"],
  ["/react-dom/", "react-vendor"],
  ["/scheduler/", "react-vendor"],
];

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true,
  },
  define: {
    global: "globalThis",
  },
  resolve: {
    dedupe: ["zod"],
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
      "pdfjs-dist/build/pdf.worker": "pdfjs-dist/build/pdf.worker.min.mjs",
    },
  },
  optimizeDeps: {
    include: ["@tanstack/react-table"],
  },
  build: {
    commonjsOptions: {
      include: [/node_modules/],
    },
    sourcemap: false,
    // Wipe the output folder so stale hashed chunks from old builds don't pile up.
    emptyOutDir: true,
    rollupOptions: {
      output: {
        // HG-0442: split the 8MB initial bundle into cacheable vendor
        // chunks. Granular groups (not one big vendor) so route-specific
        // giants (charts, carousels, editor, PDF) never share a chunk with
        // initial-route libs — sharing would promote the whole chunk to
        // initial. pnpm paths still contain package names, so substring
        // matching works.
        //
        // ORDER MATTERS twice: (1) specific groups before the generic
        // vendor fallback; (2) scoped @x/react packages (e.g.
        // @posthog/react, @tiptap/react, @floating-ui/react-dom) contain
        // "/react/" or "/react-dom/", so their groups MUST precede
        // react-vendor or they get misrouted and create chunk cycles.
        // Table-driven (not an if-chain) to stay under the complexity
        // budget. react-vendor holds ONLY leaf modules (react, react-dom,
        // scheduler import nothing external) so no chunk cycle can form;
        // react-router lives in vendor — it is initial anyway.
        manualChunks(id) {
          if (!id.includes("node_modules")) {
            return undefined;
          }
          for (const [match, chunk] of VENDOR_CHUNK_RULES) {
            if (id.includes(match)) {
              return chunk;
            }
          }
          return "vendor";
        },
      },
    },
  },
});
