"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import Youtube from "@tiptap/extension-youtube";
import StarterKit from "@tiptap/starter-kit";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Eye,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  ImagePlus,
  Info,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo,
  Strikethrough,
  Table2,
  Underline as UnderlineIcon,
  Undo,
  Upload,
  Video,
} from "lucide-react";

interface TiptapStudioEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function TiptapStudioEditor({
  value,
  onChange,
  placeholder = "Write authoritative tax guidance, include section numbers, examples, and official circulars...",
}: TiptapStudioEditorProps) {
  const [previewMode, setPreviewMode] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: {
          openOnClick: false,
          HTMLAttributes: { class: "text-[var(--brand-royal)] underline" },
        },
      }),
      Placeholder.configure({ placeholder }),
      Image.configure({
        HTMLAttributes: { class: "rounded-xl max-w-full h-auto my-4" },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Highlight.configure({ multicolor: false }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Youtube.configure({
        width: 640,
        height: 360,
      }),
    ],
    content: value || "<p></p>",
    onUpdate({ editor: ed }) {
      onChange(ed.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose-editorial min-h-[360px] max-w-none p-5 focus:outline-none text-sm leading-relaxed",
      },
    },
  });

  if (!editor) {
    return (
      <div className="h-[420px] animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)]" />
    );
  }

  const addLink = () => {
    const prev = editor.getAttributes("link").href || "";
    const url = window.prompt("Enter link URL (https://... or /path):", prev);
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor.chain().focus().setLink({ href: url.trim() }).run();
  };

  const addImageByUrl = () => {
    const url = window.prompt("Enter image HTTPS URL:");
    if (!url) return;
    const alt = window.prompt("Image alt text (important for SEO):", "") || "";
    editor.chain().focus().setImage({ src: url.trim(), alt }).run();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "public/blog-inline");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
      editor.chain().focus().setImage({ src: data.url, alt: file.name }).run();
      toast.success("Image inserted into article");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const addYoutube = () => {
    const url = window.prompt("Paste YouTube video URL:");
    if (!url) return;
    editor.commands.setYoutubeVideo({ src: url.trim() });
  };

  const insertCallout = (kind: "info" | "warning") => {
    const label =
      kind === "info" ? "Important Tax Note:" : "Compliance Warning:";
    const cls =
      kind === "info"
        ? "border-left: 4px solid #2563EB; padding: 12px 16px; background: rgba(37,99,235,0.08); border-radius: 8px; margin: 16px 0;"
        : "border-left: 4px solid #F59E0B; padding: 12px 16px; background: rgba(245,158,11,0.10); border-radius: 8px; margin: 16px 0;";
    editor
      .chain()
      .focus()
      .insertContent(
        `<blockquote style="${cls}"><p><strong>${label}</strong> Write key regulatory guidance here...</p></blockquote>`
      )
      .run();
  };

  const btnCls = (active?: boolean) =>
    `rounded-lg p-1.5 text-xs transition-colors ${
      active
        ? "bg-[var(--brand-royal)] text-white"
        : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
    }`;

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bg-secondary)] p-2.5">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            className={btnCls(editor.isActive("heading", { level: 1 }))}
            title="H1"
          >
            <Heading1 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={btnCls(editor.isActive("heading", { level: 2 }))}
            title="H2"
          >
            <Heading2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            className={btnCls(editor.isActive("heading", { level: 3 }))}
            title="H3"
          >
            <Heading3 className="h-4 w-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-[var(--border)]" />

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={btnCls(editor.isActive("bold"))}
            title="Bold"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={btnCls(editor.isActive("italic"))}
            title="Italic"
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            className={btnCls(editor.isActive("underline"))}
            title="Underline"
          >
            <UnderlineIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleStrike().run()}
            className={btnCls(editor.isActive("strike"))}
            title="Strikethrough"
          >
            <Strikethrough className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHighlight().run()}
            className={btnCls(editor.isActive("highlight"))}
            title="Highlight"
          >
            <Highlighter className="h-4 w-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-[var(--border)]" />

          <button
            type="button"
            onClick={() => editor.chain().focus().setTextAlign("left").run()}
            className={btnCls(editor.isActive({ textAlign: "left" }))}
            title="Align Left"
          >
            <AlignLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().setTextAlign("center").run()}
            className={btnCls(editor.isActive({ textAlign: "center" }))}
            title="Align Center"
          >
            <AlignCenter className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().setTextAlign("right").run()}
            className={btnCls(editor.isActive({ textAlign: "right" }))}
            title="Align Right"
          >
            <AlignRight className="h-4 w-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-[var(--border)]" />

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={btnCls(editor.isActive("bulletList"))}
            title="Bullet List"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={btnCls(editor.isActive("orderedList"))}
            title="Numbered List"
          >
            <ListOrdered className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={btnCls(editor.isActive("blockquote"))}
            title="Blockquote"
          >
            <Quote className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            className={btnCls(editor.isActive("codeBlock"))}
            title="Code Block"
          >
            <Code className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              editor
                .chain()
                .focus()
                .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                .run()
            }
            className={btnCls(editor.isActive("table"))}
            title="Insert 3x3 Table"
          >
            <Table2 className="h-4 w-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-[var(--border)]" />

          <button type="button" onClick={addLink} className={btnCls()} title="Insert Link">
            <Link2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={addImageByUrl}
            className={btnCls()}
            title="Insert Image URL"
          >
            <ImagePlus className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={uploadingImage}
            onClick={() => fileInputRef.current?.click()}
            className={btnCls()}
            title="Upload Image to Storage"
          >
            <Upload className="h-4 w-4" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={addYoutube}
            className={btnCls()}
            title="Embed YouTube"
          >
            <Video className="h-4 w-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-[var(--border)]" />

          <button
            type="button"
            onClick={() => insertCallout("info")}
            className={btnCls()}
            title="Insert Info Callout"
          >
            <Info className="h-4 w-4 text-[var(--brand-royal)]" />
          </button>
          <button
            type="button"
            onClick={() => insertCallout("warning")}
            className={btnCls()}
            title="Insert Warning Callout"
          >
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </button>

          <span className="mx-1 h-4 w-px bg-[var(--border)]" />

          <button
            type="button"
            onClick={() => editor.chain().focus().undo().run()}
            className={btnCls()}
            title="Undo"
          >
            <Undo className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().redo().run()}
            className={btnCls()}
            title="Redo"
          >
            <Redo className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPreviewMode((p) => !p)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
            previewMode
              ? "border-[var(--brand-royal)] bg-[var(--brand-royal)] text-white"
              : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)]"
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          {previewMode ? "Back to Editor" : "Preview"}
        </button>
      </div>

      {previewMode ? (
        <div
          className="prose-editorial min-h-[360px] max-w-none p-6"
          dangerouslySetInnerHTML={{ __html: value }}
        />
      ) : (
        <EditorContent editor={editor} />
      )}
    </div>
  );
}
