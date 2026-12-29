"use client";

/** A searchable dropdown for swapping between many galleries. */

import { useState, type ComponentProps } from "react";
import * as Popover from "@radix-ui/react-popover";
import clsx from "clsx";
import { folderName, type GalleryPickerProps } from "./galleryPicker";

type TriggerProps = ComponentProps<"button"> & { label: string; name: string };

/** The closed control: which gallery is showing, and an obvious way to change it. */
function SelectorTrigger({ label, name, ...button }: TriggerProps) {
  return (
    <button
      {...button}
      type="button"
      className="group flex w-full max-w-sm items-center gap-4 rounded-xl border border-accent! bg-surface py-2 pl-4 pr-2.5 text-left transition-colors hover:bg-background"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-muted">{label}</span>
        <span className="block truncate font-medium">{name}</span>
      </span>
      <span className="shrink-0 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-background">
        Change{" "}
        <span aria-hidden className="inline-block transition-transform group-data-[state=open]:rotate-180">
          ⌄
        </span>
      </span>
    </button>
  );
}

/** The open panel: a search box over the galleries that match it. */
function SelectorList({ folders, selectedFolderId, onSelect }: GalleryPickerProps) {
  const [query, setQuery] = useState("");
  const matches = folders.filter((f) => folderName(f).toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <input
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search folders…"
        className="mb-2 w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent"
      />
      <ul className="max-h-72 space-y-0.5 overflow-y-auto">
        {matches.map((f) => (
          <li key={f.folderId}>
            <button
              type="button"
              onClick={() => onSelect(f.folderId)}
              className={clsx(
                "block w-full rounded-md px-3 py-1.5 text-left text-sm",
                f.folderId === selectedFolderId ? "bg-accent text-background" : "hover:bg-background"
              )}
            >
              {folderName(f)}
            </button>
          </li>
        ))}
        {matches.length === 0 && <p className="px-3 py-2 text-sm text-muted">No matching folders.</p>}
      </ul>
    </>
  );
}

/**
 * Single combobox for picking a folder. It scales from a few folders to as many
 * as an admin has without a tab row growing unbounded. Radix Popover portals
 * the panel to document.body, and unmounting it on close clears the search.
 */
export function FolderSelector({ folders, selectedFolderId, onSelect }: GalleryPickerProps) {
  const [open, setOpen] = useState(false);
  const index = folders.findIndex((f) => f.folderId === selectedFolderId);
  const choose = (folderId: string) => {
    onSelect(folderId);
    setOpen(false);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <SelectorTrigger
          label={index < 0 ? `${folders.length} galleries` : `Gallery ${index + 1} of ${folders.length}`}
          name={index < 0 ? "Select a folder" : folderName(folders[index])}
        />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={8}
          className="z-40 w-72 rounded-lg border border-accent! bg-surface p-3 shadow-lg"
        >
          <SelectorList folders={folders} selectedFolderId={selectedFolderId} onSelect={choose} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
