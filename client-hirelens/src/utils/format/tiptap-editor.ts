import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";
import { Image } from "@tiptap/extension-image";
import { Link } from "@tiptap/extension-link";
import { Table } from "@tiptap/extension-table";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { TableRow } from "@tiptap/extension-table-row";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Underline } from "@tiptap/extension-underline";
import { StarterKit } from "@tiptap/starter-kit";
import {
  getHeadingStyles,
  getSpacingValues,
} from "@/utils/format/tiptap-editor-styles";

export function generateTiptapEditorStyleContent(
  content: string,
  compactJDPreview: boolean,
  compactSpacing: boolean
): string {
  const isOldFormat =
    content?.includes("<p>•") &&
    !content.includes("<ul>") &&
    !content.includes("<li>");

  const headingStyles = getHeadingStyles(
    isOldFormat,
    compactJDPreview,
    compactSpacing
  );
  const spacing = getSpacingValues(
    isOldFormat,
    compactJDPreview,
    compactSpacing
  );

  return `
      .ProseMirror {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        line-height: 1.6;
        color: #111827;
      }

      
      .ProseMirror p {
        margin: ${spacing.paragraphMargin} 0;
        padding: 0;
      }
      
      ${headingStyles}
      
      .ProseMirror ul, .ProseMirror ol {
        margin: ${spacing.listMargin} 0;
        padding-left: ${spacing.listPaddingLeft};
        list-style-position: outside;
      }
      
      .ProseMirror ul {
        list-style-type: disc;
        list-style-position: outside;
      }
      
      .ProseMirror ol {
        list-style-type: decimal;
      }
      
      .ProseMirror li {
        margin: ${spacing.listItemMargin} 0;
        display: list-item;
        padding-left: 0.5em;
      }
      
      .ProseMirror blockquote {
        margin: 1em 0;
        padding: 0.5em 1em;
        border-left: 4px solid #e5e7eb;
        background-color: #f9fafb;
        font-style: italic;
      }
      
      .ProseMirror code {
        background-color: #f9fafb;
        padding: 0.2em 0.4em;
        border-radius: 3px;
        font-family: 'Courier New', monospace;
        font-size: 0.9em;
      }
      
      .ProseMirror pre {
        background-color: #f9fafb;
        padding: 1em;
        border-radius: 5px;
        overflow-x: auto;
        margin: 1em 0;
      }
      
      .ProseMirror table {
        border-collapse: collapse;
        margin: 1em 0;
        width: 100%;
      }
      
      .ProseMirror th, .ProseMirror td {
        border: 1px solid #e5e7eb;
        padding: 0.5em;
        text-align: left;
      }
      
      .ProseMirror th {
        background-color: #f9fafb;
        font-weight: 600;
      }
      
      .ProseMirror a {
        color: #1160c4;
        text-decoration: underline;
        cursor: pointer;
        word-break: break-word;
      }
      
      .ProseMirror a:hover {
        color: #0d4a97;
        text-decoration: underline;
      }
      
      .ProseMirror a:visited {
        color: #551a8b;
      }
      
      .ProseMirror img {
        max-width: 100%;
        height: auto;
        margin: 0.5em 0;
      }
      
      .ProseMirror [style*="font-weight: bold"] {
        font-weight: bold !important;
      }
      
      .ProseMirror [style*="font-style: italic"] {
        font-style: italic !important;
      }
      
      .ProseMirror [style*="text-decoration: underline"] {
        text-decoration: underline !important;
      }
      
      .ProseMirror [style*="text-align: center"] {
        text-align: center !important;
      }
      
      .ProseMirror [style*="text-align: right"] {
        text-align: right !important;
      }
      
      .ProseMirror [style*="color:"] {
        color: inherit !important;
      }
      
      .ProseMirror [style*="background-color:"] {
        background-color: inherit !important;
      }
    `;
}
export function createTiptapEditorExtensions() {
  return [
    StarterKit.configure({
      link: false,
      underline: false,
    }),
    Link.configure({
      openOnClick: false,
      HTMLAttributes: {
        target: "_blank",
        rel: "noopener noreferrer",
      },
    }),
    Image,
    TextAlign.configure({
      types: ["heading", "paragraph"],
    }),
    Underline,
    TextStyle,
    Color,
    Highlight,
    Table.configure({
      resizable: true,
    }),
    TableRow,
    TableHeader,
    TableCell,
  ];
}
