import { cn } from "@hirelens/client-utils/cn";
import type { Editor } from "@tiptap/react";
import { EditorContent, useEditor } from "@tiptap/react";
import type { CSSProperties, RefObject } from "react";
import { useRef, useState } from "react";
import { useInterval } from "usehooks-ts";
import { createTiptapEditorExtensions } from "@/utils/format/tiptap-editor";
import "./tiptap-document.css";

interface JDPreviewProps {
  fullText: string;
  jobTitle?: string;
  containerRef?: RefObject<HTMLDivElement>;
  maxHeight?: number | null;
}

function JDPreview({ fullText, containerRef, maxHeight }: JDPreviewProps) {
  return (
    <JDTypewriterPreview
      containerRef={containerRef}
      fullText={fullText}
      key={fullText}
      maxHeight={maxHeight}
    />
  );
}

function JDTypewriterPreview({
  fullText,
  containerRef,
  maxHeight,
}: Pick<JDPreviewProps, "fullText" | "containerRef" | "maxHeight">) {
  const [displayedText, setDisplayedText] = useState("");
  const editorRef = useRef<Editor | null>(null);

  useInterval(
    () => {
      const next = fullText.slice(0, displayedText.length + 1);
      setDisplayedText(next);
      editorRef.current?.commands.setContent(next || "", {
        emitUpdate: false,
      });
    },
    !fullText || displayedText.length >= fullText.length ? null : 5
  );

  const constrained = typeof maxHeight === "number" && maxHeight > 0;
  const columnStyle: CSSProperties | undefined = constrained
    ? { height: maxHeight, maxHeight }
    : undefined;

  return (
    <div
      className="flex min-w-0 flex-col lg:sticky lg:top-22 lg:w-2/5"
      ref={containerRef}
      style={columnStyle}
    >
      <p className="mb-2 shrink-0 font-semibold text-fg-muted text-xs uppercase tracking-wide">
        Your job description
      </p>
      <div
        className={cn(
          "flex min-h-0 items-start overflow-hidden rounded-2xl border border-border bg-white text-fg shadow-2xs",
          constrained && "flex-1"
        )}
      >
        <div className="h-full min-h-0 w-full overflow-y-auto whitespace-pre-line p-5 text-sm">
          <JDTypewriterEditor editorRef={editorRef} />
        </div>
      </div>
    </div>
  );
}

function JDTypewriterEditor({
  editorRef,
}: {
  editorRef: RefObject<Editor | null>;
}) {
  const editor = useEditor({
    extensions: createTiptapEditorExtensions(),
    content: "",
    editable: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none",
      },
    },
    parseOptions: {
      preserveWhitespace: "full",
    },
    onCreate: ({ editor: editorInstance }) => {
      editorRef.current = editorInstance;
    },
    onDestroy: () => {
      editorRef.current = null;
    },
  });

  if (!editor) {
    return null;
  }

  return (
    <div
      className={cn(
        "tiptap-compact-jd rounded-lg border border-0 border-border bg-white shadow-sm"
      )}
    >
      <div className="relative max-h-full bg-white">
        <EditorContent className="bg-white p-4" editor={editor} />
      </div>
    </div>
  );
}

export { JDPreview };
