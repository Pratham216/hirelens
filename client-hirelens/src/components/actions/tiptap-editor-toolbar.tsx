import type { Editor } from "@tiptap/react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Table,
  Underline,
  Undo2,
} from "lucide-react";
import { ToolbarButton } from "./toolbar-button";

export interface TiptapEditorToolbarProps {
  editor: Editor;
  onAddLink: () => void;
  onAddImage: () => void;
}

export function TiptapEditorToolbar({
  editor,
  onAddLink,
  onAddImage,
}: TiptapEditorToolbarProps) {
  const addTable = () => {
    editor
      .chain()
      .focus()
      .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
      .run();
  };

  return (
    <div className="flex flex-wrap gap-2 border-border border-b bg-white p-3">
      <ToolbarButton
        isActive={editor.isActive("bold")}
        onClick={() => editor.chain().focus().toggleBold().run()}
        title="Bold"
      >
        <Bold aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        isActive={editor.isActive("italic")}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        title="Italic"
      >
        <Italic aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        isActive={editor.isActive("underline")}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        title="Underline"
      >
        <Underline aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        isActive={editor.isActive("strike")}
        onClick={() => editor.chain().focus().toggleStrike().run()}
        title="Strike"
      >
        <Strikethrough aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>

      <ToolbarButton
        isActive={editor.isActive("heading", { level: 1 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        title="Heading 1"
      >
        <Heading1 aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        isActive={editor.isActive("heading", { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        title="Heading 2"
      >
        <Heading2 aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        isActive={editor.isActive("heading", { level: 3 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        title="Heading 3"
      >
        <Heading3 aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>

      <ToolbarButton
        isActive={editor.isActive("bulletList")}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        title="Bullet List"
      >
        <List aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        isActive={editor.isActive("orderedList")}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        title="Ordered List"
      >
        <ListOrdered aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>

      <ToolbarButton
        isActive={editor.isActive({ textAlign: "left" })}
        onClick={() => editor.chain().focus().setTextAlign("left").run()}
        title="Align Left"
      >
        <AlignLeft aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        isActive={editor.isActive({ textAlign: "center" })}
        onClick={() => editor.chain().focus().setTextAlign("center").run()}
        title="Align Center"
      >
        <AlignCenter aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        isActive={editor.isActive({ textAlign: "right" })}
        onClick={() => editor.chain().focus().setTextAlign("right").run()}
        title="Align Right"
      >
        <AlignRight aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>

      <ToolbarButton
        isActive={editor.isActive("link")}
        onClick={onAddLink}
        title="Add Link"
      >
        <Link2 aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton onClick={onAddImage} title="Add Image">
        <ImagePlus aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton onClick={addTable} title="Add Table">
        <Table aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>

      <ToolbarButton
        isActive={editor.isActive("code")}
        onClick={() => editor.chain().focus().toggleCode().run()}
        title="Code"
      >
        <Code aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        isActive={editor.isActive("blockquote")}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        title="Blockquote"
      >
        <Quote aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>

      <ToolbarButton
        disabled={!editor.can().undo()}
        onClick={() => editor.chain().focus().undo().run()}
        title="Undo"
      >
        <Undo2 aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        disabled={!editor.can().redo()}
        onClick={() => editor.chain().focus().redo().run()}
        title="Redo"
      >
        <Redo2 aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
    </div>
  );
}
