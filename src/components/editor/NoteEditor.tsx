"use client";

import { defaultKeymap, history, historyKeymap, isolateHistory } from "@codemirror/commands";
import { Annotation, Compartment, EditorState, Transaction, type Extension } from "@codemirror/state";
import { drawSelection, EditorView, keymap, placeholder as placeholderExtension } from "@codemirror/view";
import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { activeBlockFormat, editMarkdown, type MarkdownFormat } from "@/lib/markdownEditing";
import { editorKeymap, fenceExitOnBacktick, type EditorBridge } from "./commands";
import { editorInteractions } from "./interactions";
import { livePreview } from "./livePreview";
import { markdownSupport } from "./markdown";
import { smartPaste } from "./smartPaste";
import { tablePipeInputHandler } from "./tableCommands";
import { tablePreview } from "./tables";
import { codeHighlight, editorBaseTheme } from "./theme";
import { SelectionToolbar, type SelectionToolbarPosition } from "./SelectionToolbar";
import "./editor.css";

export interface NoteEditorHandle {
  focusStart: () => void;
  focusEnd: () => void;
  focusAt: (pos: number) => void;
  /** Re-measures the viewport. The pad scrolls the editor, so the editor needs a nudge when it scrolls. */
  refresh: () => void;
  blockFormat: () => ReturnType<typeof activeBlockFormat>;
  format: (format: MarkdownFormat) => void;
}

interface FloatingSelectionPosition extends SelectionToolbarPosition {
  tail: number;
}

export interface NoteEditorProps {
  /** Changing id loads a fresh document with its own undo history. */
  noteId: string | null;
  /** The Markdown body: everything after the title line. */
  value: string;
  readOnly: boolean;
  placeholder: string;
  onChange: (body: string) => void;
  /** ArrowUp from the first line, or Backspace at the start, moves focus to the title. */
  onAtTop: () => void;
  onReady?: () => void;
  handleRef: RefObject<NoteEditorHandle | null>;
}

interface Wiring {
  compartments: { readOnly: Compartment; placeholder: Compartment };
  bridge: EditorBridge & {
    onChange: (body: string) => void;
    onSelectionChange: (view: EditorView) => void;
  };
}

/** Marks edits that copy the store into the editor, so they do not echo back as user changes. */
const externalSync = Annotation.define<boolean>();

function readOnlyExtension(readOnly: boolean): Extension {
  return readOnly ? [EditorState.readOnly.of(true), EditorView.editable.of(false)] : [];
}

function placeholderFor(text: string): Extension {
  return text ? placeholderExtension(text) : [];
}

function createState(doc: string, wiring: Wiring, readOnly: boolean, placeholder: string): EditorState {
  return EditorState.create({
    doc,
    extensions: [
      history(),
      drawSelection(),
      EditorView.lineWrapping,
      markdownSupport,
      livePreview,
      tablePreview,
      codeHighlight,
      editorBaseTheme,
      editorKeymap(wiring.bridge),
      fenceExitOnBacktick,
      tablePipeInputHandler,
      smartPaste(),
      editorInteractions,
      wiring.compartments.readOnly.of(readOnlyExtension(readOnly)),
      wiring.compartments.placeholder.of(placeholderFor(placeholder)),
      keymap.of([...historyKeymap, ...defaultKeymap]),
      EditorView.contentAttributes.of({ "aria-label": "Note body", spellcheck: "true" }),
      EditorView.updateListener.of((update) => {
        if (update.docChanged && !update.transactions.some((tr) => tr.annotation(externalSync))) {
          wiring.bridge.onChange(update.state.doc.toString());
        }
        if (update.docChanged || update.selectionSet || update.viewportChanged || update.geometryChanged) {
          wiring.bridge.onSelectionChange(update.view);
        }
      }),
    ],
  });
}

/**
 * The note body as a live Markdown editor. One CodeMirror view is created and kept for the life of the pad. It
 * only takes a new document when the note id changes, or when the store changes the text from outside.
 */
export function NoteEditor({
  noteId,
  value,
  readOnly,
  placeholder,
  onChange,
  onAtTop,
  onReady,
  handleRef,
}: NoteEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const loadedIdRef = useRef<string | null>(null);
  const [selectionToolbar, setSelectionToolbar] = useState<FloatingSelectionPosition | null>(null);
  const pendingSelectionViewRef = useRef<EditorView | null>(null);
  const selectionFrameRef = useRef<number | null>(null);
  const updateSelectionToolbar = useCallback((view: EditorView) => {
    pendingSelectionViewRef.current = view;
    if (selectionFrameRef.current !== null) return;
    selectionFrameRef.current = requestAnimationFrame(() => {
      selectionFrameRef.current = null;
      const currentView = pendingSelectionViewRef.current;
      pendingSelectionViewRef.current = null;
      if (!currentView || currentView.state.readOnly || currentView.state.selection.main.empty) {
        setSelectionToolbar(null);
        return;
      }

      const { main } = currentView.state.selection;
      const start = currentView.coordsAtPos(main.from);
      const end = currentView.coordsAtPos(main.to);
      if (!start || !end || typeof window === "undefined") {
        setSelectionToolbar(null);
        return;
      }

      const narrow = window.innerWidth <= 640;
      const toolbarWidth = Math.min(304, window.innerWidth - 16);
      const toolbarHeight = toolbarWidth < 296 ? (narrow ? 102 : 110) : (narrow ? 72 : 80);
      const centerX = (start.left + end.left) / 2;
      const editorBounds = hostRef.current?.getBoundingClientRect();
      const minLeft = Math.max(8, Math.min(editorBounds?.left ?? 8, window.innerWidth - toolbarWidth - 8));
      const maxLeft = Math.max(minLeft, Math.min(window.innerWidth - toolbarWidth - 8, (editorBounds?.right ?? window.innerWidth - 8) - toolbarWidth));
      const left = Math.max(minLeft, Math.min(centerX - toolbarWidth / 2, maxLeft));
      const tail = Math.max(14, Math.min(centerX - left, toolbarWidth - 14));
      const selectionTop = Math.min(start.top, end.top);
      const selectionBottom = Math.max(start.bottom, end.bottom);
      const aboveTop = selectionTop - toolbarHeight - 8;
      const belowTop = selectionBottom + 8;
      const editorTop = editorBounds?.top ?? 8;
      const roomAbove = aboveTop >= Math.max(8, editorTop + 4);
      const roomBelow = belowTop + toolbarHeight <= window.innerHeight - 8;
      const side = roomAbove || !roomBelow ? "top" : "bottom";
      const top = side === "top" ? Math.max(8, aboveTop) : belowTop;

      setSelectionToolbar((previous) => {
        if (previous && previous.side === side && Math.abs(previous.left - left) < 1 && Math.abs(previous.top - top) < 1 && Math.abs(previous.tail - tail) < 1) {
          return previous;
        }
        return { left, top, side, tail };
      });
    });
  }, []);
  // The latest props, read by the editor's callbacks. The callbacks themselves never change identity.
  const latest = useRef({ noteId, value, readOnly, placeholder, onChange, onAtTop, onReady, updateSelectionToolbar });
  const [wiring] = useState<Wiring>(() => ({
    compartments: { readOnly: new Compartment(), placeholder: new Compartment() },
    bridge: {
      onChange: (body: string) => latest.current.onChange(body),
      onAtTop: () => latest.current.onAtTop(),
      onSelectionChange: (view: EditorView) => latest.current.updateSelectionToolbar(view),
    },
  }));

  useLayoutEffect(() => {
    latest.current = { noteId, value, readOnly, placeholder, onChange, onAtTop, onReady, updateSelectionToolbar };
  }, [noteId, value, readOnly, placeholder, onChange, onAtTop, onReady, updateSelectionToolbar]);

  // Created once. The view then lives across every keystroke.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const current = latest.current;
    const view = new EditorView({
      parent: host,
      state: createState(current.value, wiring, current.readOnly, current.placeholder),
    });
    viewRef.current = view;
    loadedIdRef.current = current.noteId;
    current.onReady?.();
    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [wiring]);

  useEffect(() => {
    const reposition = () => {
      const view = viewRef.current;
      if (view) updateSelectionToolbar(view);
    };
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
      if (selectionFrameRef.current !== null) cancelAnimationFrame(selectionFrameRef.current);
    };
  }, [updateSelectionToolbar]);

  // Syncs from the store only when the note changed, or the text differs from the editor's own document.
  // Typing already matches, so the caret never jumps.
  useLayoutEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    if (loadedIdRef.current !== noteId) {
      loadedIdRef.current = noteId;
      view.setState(createState(value, wiring, readOnly, placeholder));
      return;
    }
    if (view.composing || view.state.doc.toString() === value) return;
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: value },
      selection: { anchor: Math.min(view.state.selection.main.head, value.length) },
      annotations: [externalSync.of(true), Transaction.addToHistory.of(false)],
    });
  }, [noteId, value, readOnly, placeholder, wiring]);

  useLayoutEffect(() => {
    viewRef.current?.dispatch({
      effects: [
        wiring.compartments.readOnly.reconfigure(readOnlyExtension(readOnly)),
        wiring.compartments.placeholder.reconfigure(placeholderFor(placeholder)),
      ],
    });
  }, [readOnly, placeholder, wiring]);

  useImperativeHandle(
    handleRef,
    () => {
      const place = (pos: number) => {
        const view = viewRef.current;
        if (!view) return;
        const anchor = Math.min(Math.max(pos, 0), view.state.doc.length);
        view.dispatch({ selection: { anchor }, scrollIntoView: true });
        view.focus();
      };
      return {
        focusStart: () => place(0),
        focusEnd: () => place(Number.MAX_SAFE_INTEGER),
        focusAt: place,
        refresh: () => viewRef.current?.requestMeasure(),
        blockFormat: () => {
          const view = viewRef.current;
          if (!view) return null;
          const { from, to } = view.state.selection.main;
          return activeBlockFormat(view.state.doc.toString(), { start: from, end: to });
        },
        format: (format) => {
          const view = viewRef.current;
          if (!view || view.state.readOnly || view.composing) return;
          const { from, to } = view.state.selection.main;
          const body = view.state.doc.toString();
          const next = editMarkdown(body, { start: from, end: to }, format);
          if (body !== next.body) {
            // Keep edits local so CodeMirror can map the decorations and isolate this undo step.
            let start = 0;
            while (start < Math.min(body.length, next.body.length) && body[start] === next.body[start]) start++;
            let suffix = 0;
            while (suffix < Math.min(body.length, next.body.length) - start &&
              body[body.length - 1 - suffix] === next.body[next.body.length - 1 - suffix]) suffix++;
            view.dispatch({
              changes: { from: start, to: body.length - suffix, insert: next.body.slice(start, next.body.length - suffix) },
              selection: { anchor: next.selection.start, head: next.selection.end },
              annotations: isolateHistory.of("full"),
              scrollIntoView: true,
              userEvent: "input.format",
            });
          }
          view.focus();
        },
      };
    },
    [],
  );

  return (
    <>
      <div ref={hostRef} className="note-editor min-w-0 flex-1" />
      {selectionToolbar && (
        <SelectionToolbar
          position={selectionToolbar}
          onFormat={(format) => handleRef.current?.format(format)}
        />
      )}
    </>
  );
}
