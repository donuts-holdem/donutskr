"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** 활동 소개 위지윅 편집기. 결과 HTML을 hidden input(name)으로 폼에 실어 보낸다. 서버에서 다시 정리한다. */
export function RichTextEditor({ name, defaultValue, labelledBy }: { name: string; defaultValue: string; labelledBy: string }) {
  const [html, setHtml] = useState(defaultValue);
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true } })],
    content: defaultValue,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "rich-text min-h-60 px-4 py-3 outline-none",
        "aria-labelledby": labelledBy,
        "aria-multiline": "true",
        role: "textbox",
      },
    },
    onUpdate: ({ editor: current }) => setHtml(current.isEmpty ? "" : current.getHTML()),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => current ? {
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      underline: current.isActive("underline"),
      h2: current.isActive("heading", { level: 2 }),
      h3: current.isActive("heading", { level: 3 }),
      bullet: current.isActive("bulletList"),
      ordered: current.isActive("orderedList"),
      quote: current.isActive("blockquote"),
      link: current.isActive("link"),
    } : null,
  });

  // 링크 편집은 툴바 아래 입력칸에서 한다(브라우저 prompt 대신).
  const [linkDraft, setLinkDraft] = useState<string | null>(null);

  function openLink() {
    if (!editor) return;
    setLinkDraft((editor.getAttributes("link").href as string | undefined) ?? "https://");
  }

  function applyLink() {
    if (!editor || linkDraft === null) return;
    const url = linkDraft.trim();
    if (!url || url === "https://") editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else if (editor.state.selection.empty && !editor.isActive("link")) {
      // 선택한 글자가 없으면 주소 자체를 링크 글자로 넣는다.
      editor.chain().focus().insertContent({ type: "text", text: url, marks: [{ type: "link", attrs: { href: url } }] }).unsetMark("link").insertContent(" ").run();
    } else editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    setLinkDraft(null);
  }

  const tools: { label: string; active?: boolean; run: () => void }[] = editor ? [
    { label: "굵게", active: state?.bold, run: () => editor.chain().focus().toggleBold().run() },
    { label: "기울임", active: state?.italic, run: () => editor.chain().focus().toggleItalic().run() },
    { label: "밑줄", active: state?.underline, run: () => editor.chain().focus().toggleUnderline().run() },
    { label: "큰 제목", active: state?.h2, run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: "작은 제목", active: state?.h3, run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { label: "• 목록", active: state?.bullet, run: () => editor.chain().focus().toggleBulletList().run() },
    { label: "1. 목록", active: state?.ordered, run: () => editor.chain().focus().toggleOrderedList().run() },
    { label: "인용", active: state?.quote, run: () => editor.chain().focus().toggleBlockquote().run() },
    { label: "링크", active: state?.link, run: openLink },
    { label: "구분선", run: () => editor.chain().focus().setHorizontalRule().run() },
  ] : [];

  return (
    <div className="rounded-md border border-input focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
      <div role="toolbar" aria-label="서식" className="flex flex-wrap gap-1 border-b bg-muted/50 p-1.5">
        {tools.map(tool => (
          <Button
            key={tool.label}
            type="button"
            size="sm"
            variant="ghost"
            aria-pressed={tool.active}
            // 마우스로 눌러도 편집기 포커스와 선택 영역을 유지한다.
            onMouseDown={event => event.preventDefault()}
            onClick={tool.run}
            className={cn(tool.active && "bg-accent text-accent-foreground")}
          >
            {tool.label}
          </Button>
        ))}
      </div>
      {linkDraft !== null && (
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/30 p-2">
          <Input
            aria-label="링크 주소 (비우면 링크 해제)"
            value={linkDraft}
            autoFocus
            onChange={event => setLinkDraft(event.target.value)}
            onKeyDown={event => {
              if (event.code === "Enter" || event.code === "NumpadEnter") { event.preventDefault(); applyLink(); }
              if (event.code === "Escape") { event.preventDefault(); setLinkDraft(null); }
            }}
            className="h-8 min-w-0 flex-1"
          />
          <Button type="button" size="sm" onClick={applyLink}>적용</Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setLinkDraft(null)}>취소</Button>
        </div>
      )}
      <EditorContent editor={editor} />
      <input type="hidden" name={name} value={html} />
    </div>
  );
}
