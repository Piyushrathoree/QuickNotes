"use client";

import { Bold, Check, ChevronDown, Code, Heading1, Heading2, Heading3, Italic, Link2, List, ListChecks, ListOrdered, Pilcrow, Quote, Strikethrough, Table2, Type } from "lucide-react";
import { useRef, useState, type RefObject } from "react";

import { noteActionClass } from "@/components/styles";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { blockFormats, inlineFormats, type MarkdownFormat } from "@/lib/markdownEditing";

import type { NoteEditorHandle } from "./NoteEditor";

export const inlineFormatIcons = { bold: Bold, italic: Italic, strike: Strikethrough, code: Code, link: Link2 };
export const blockFormatIcons = {
  heading: Heading1,
  subheading: Heading2,
  smallHeading: Heading3,
  paragraph: Pilcrow,
  bullet: List,
  ordered: ListOrdered,
  task: ListChecks,
  quote: Quote,
  table: Table2,
};

export function FormatPopover({ editor, disabled }: { editor: RefObject<NoteEditorHandle | null>; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<ReturnType<NoteEditorHandle["blockFormat"]>>(null);
  const actionRef = useRef<MarkdownFormat | null>(null);

  function toggle(next: boolean) {
    if (next) {
      actionRef.current = null;
      setActive(editor.current?.blockFormat() ?? null);
    }
    setOpen(next);
  }

  function choose(format: MarkdownFormat) {
    actionRef.current = format;
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={toggle}>
      <PopoverTrigger
        type="button" disabled={disabled} aria-label="Format note" title="Format note"
        className={cn(noteActionClass, "border border-border bg-canvas text-foreground hover:bg-selected data-[state=open]:bg-selected disabled:opacity-50")}
        onMouseDown={(event) => { if (event.button === 0) event.preventDefault(); }}
      >
        <Type aria-hidden="true" size={16} />
        <span>Format</span>
        <ChevronDown aria-hidden="true" size={12} />
      </PopoverTrigger>
      <PopoverContent
        align="end" side="bottom" sideOffset={7} collisionPadding={12}
        aria-label="Format note body"
        className="note-format-popover motion-reduce:animate-none"
        onCloseAutoFocus={(event) => {
          const format = actionRef.current;
          if (!format) return;
          event.preventDefault();
          actionRef.current = null;
          editor.current?.format(format);
        }}
      >
        <div className="note-format-inline" role="group" aria-label="Inline formatting">
          {inlineFormats.map(({ format, label }) => {
            const Glyph = inlineFormatIcons[format];
            return (
              <button key={format} type="button" aria-label={label} title={label} onClick={() => choose(format)}>
                <Glyph aria-hidden="true" size={17} />
              </button>
            );
          })}
        </div>
        <div className="note-format-block" role="group" aria-label="Paragraph formatting">
          {blockFormats.map(({ format, label }) => {
            const Glyph = blockFormatIcons[format];
            const selected = active === format;
            return (
              <button key={format} type="button" data-format={format}
                aria-pressed={format === "table" ? undefined : selected} onClick={() => choose(format)}>
                <span aria-hidden="true" className="note-format-mark">
                  {selected ? <Check size={16} /> : Glyph ? <Glyph size={16} /> : null}
                </span>
                {label}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
