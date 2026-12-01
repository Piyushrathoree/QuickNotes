"use client";

import { memo, useSyncExternalStore } from "react";
import { NoteEditIcon, SidebarLeftIcon } from "@hugeicons/core-free-icons";
import { AccountArea } from "@/components/AccountArea";
import { LogoMark } from "@/components/brand/LogoMark";
import { Icon } from "@/components/Icon";
import { NoteList } from "@/components/NoteList";
import { ThemeButton } from "@/components/ThemeButton";
import { WritingSettings } from "@/components/WritingSettings";
import { iconButtonClass } from "@/components/styles";
import { cn } from "@/lib/utils";
import type { NoteSummary } from "@/lib/types";

const noSubscribe = () => () => undefined;

// Platform-dependent, so it resolves on the client only. The server snapshot is null, which keeps the hydration match.
function getIsMac(): boolean {
  return /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
}

function useShortcutLabels(): { newNote: string; toggle: string } {
  const mac = useSyncExternalStore<boolean | null>(noSubscribe, getIsMac, () => null);
  if (mac === null) return { newNote: "", toggle: "" };
  return mac ? { newNote: "⌘⇧O", toggle: "⌘B" } : { newNote: "Ctrl+Shift+O", toggle: "Ctrl+B" };
}

interface NotesSidebarProps {
  notes: NoteSummary[];
  activeId: string | undefined;
  ready: boolean;
  onNewNote: () => void;
  onPick: (id: string) => void;
  onDelete: (id: string) => void;
  /** Desktop only. Passing it makes the sidebar collapsible: the same tree then shows its icon rail. */
  onToggle?: () => void;
  /** Desktop only: whether the sidebar is expanded. */
  open?: boolean;
}

/**
 * One tree for the desktop sidebar (both widths) and the mobile drawer. Collapsing never swaps components:
 * the parent's data-sidebar attribute drives the widths and the fades (see .sb-aside in globals.css).
 * Icons sit in a 40px column at the same x in both states, so they do not jump while the sidebar animates.
 */
export const NotesSidebar = memo(function NotesSidebar({
  notes,
  activeId,
  ready,
  onNewNote,
  onPick,
  onDelete,
  onToggle,
  open = true,
}: NotesSidebarProps) {
  const shortcuts = useShortcutLabels();
  const collapsible = onToggle !== undefined;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Desktop only. The mobile drawer draws its own header. */}
      {collapsible && (
        <div className="sb-inset flex h-12 shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onToggle}
            aria-label="Expand sidebar"
            aria-expanded={false}
            aria-controls="notes-sidebar"
            title={`Expand sidebar${shortcuts.toggle ? ` (${shortcuts.toggle})` : ""}`}
            className={cn(iconButtonClass, "sb-rail-only size-10 items-center justify-center")}
          >
            <Icon icon={SidebarLeftIcon} />
          </button>
          <span className="sb-fade ml-1.5 flex min-w-0 flex-1 items-center gap-2 select-none">
            <LogoMark size={24} tile="var(--logo-tile)" className="shrink-0" />
            <span
              className="truncate text-[16px] leading-none font-semibold tracking-[-0.01em] text-foreground"
            >
              Quick Notes
            </span>
          </span>
          <button
            type="button"
            onClick={onToggle}
            aria-label="Collapse sidebar"
            aria-expanded={open}
            aria-controls="notes-sidebar"
            title={`Collapse sidebar${shortcuts.toggle ? ` (${shortcuts.toggle})` : ""}`}
            className={cn(iconButtonClass, "sb-fade")}
          >
            <Icon icon={SidebarLeftIcon} />
          </button>
        </div>
      )}

      {collapsible && (
        <div className="sb-rail-only sb-inset shrink-0">
          <ThemeButton className="size-10" />
        </div>
      )}

      <div className="sb-inset shrink-0 pt-2">
        <button
          type="button"
          onClick={onNewNote}
          aria-label="New note"
          title={shortcuts.newNote ? `New note (${shortcuts.newNote})` : "New note"}
          className="sb-new control-label flex h-9 shadow-(--control-shadow) items-center overflow-hidden rounded-lg border border-border bg-pad text-left text-sm font-semibold whitespace-nowrap text-foreground outline-none hover:bg-canvas focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar pointer-coarse:h-11"
        >
          <span className="grid size-9 shrink-0 place-items-center">
            <Icon icon={NoteEditIcon} />
          </span>
          <span className="sb-fade min-w-0 flex-1 truncate">New note</span>
        </button>
      </div>

      <div className="sb-fade sb-inset mt-4 shrink-0">
        <p className="px-2.5 pb-1.5 text-xs font-medium whitespace-nowrap text-muted-foreground">Recents</p>
      </div>

      <div className="sb-fade sb-inset min-h-0 flex-1 overflow-y-auto pb-2">
        <NoteList notes={notes} activeId={activeId} ready={ready} onPick={onPick} onDelete={onDelete} />
      </div>

      <div className="sb-fade sb-appearance sb-inset shrink-0 border-t border-border">
        <WritingSettings />
      </div>

      {/* One profile row pinned to the bottom, with a hairline above and an 8px inset. Expanded: the account row.
          Collapsed: the avatar alone in the icon column. Both share one grid cell, so the footer keeps its height. */}
      <div className="grid shrink-0 grid-cols-1 items-center border-t border-border px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <div className="sb-fade col-start-1 row-start-1 min-w-0">
          <AccountArea />
        </div>
        {collapsible && (
          <div className="sb-rail-only col-start-1 row-start-1 items-center">
            <AccountArea variant="rail" />
          </div>
        )}
      </div>
    </div>
  );
});
