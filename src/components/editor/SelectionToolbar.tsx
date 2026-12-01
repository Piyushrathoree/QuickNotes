"use client";

import { createPortal } from "react-dom";
import type { CSSProperties } from "react";

import { blockFormats, inlineFormats, type MarkdownFormat } from "@/lib/markdownEditing";
import { blockFormatIcons, inlineFormatIcons } from "./FormatPopover";

export interface SelectionToolbarPosition {
  left: number;
  top: number;
  tail: number;
  side: "top" | "bottom";
}

export function SelectionToolbar({
  position,
  onFormat,
}: {
  position: SelectionToolbarPosition;
  onFormat: (format: MarkdownFormat) => void;
}) {
  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="note-selection-toolbar"
      data-side={position.side}
      role="toolbar"
      aria-label="Quick formatting"
      style={{
        left: position.left,
        top: position.top,
        "--toolbar-tail-x": `${position.tail}px`,
      } as CSSProperties}
      onMouseDown={(event) => event.preventDefault()}
    >
      <div className="note-selection-toolbar__group" role="group" aria-label="Text formatting">
        {inlineFormats.map(({ format, label }) => {
          const Glyph = inlineFormatIcons[format];
          return (
            <button key={format} type="button" aria-label={label} title={label} onClick={() => onFormat(format)}>
              <Glyph aria-hidden="true" size={16} />
            </button>
          );
        })}
      </div>
      <span aria-hidden="true" className="note-selection-toolbar__divider" />
      <div className="note-selection-toolbar__group" role="group" aria-label="Paragraph formatting">
        {blockFormats.map(({ format, label }) => {
          const Glyph = blockFormatIcons[format];
          return (
            <button key={format} type="button" aria-label={label} title={label} onClick={() => onFormat(format)}>
              <Glyph aria-hidden="true" size={16} />
            </button>
          );
        })}
      </div>
    </div>,
    document.body,
  );
}
