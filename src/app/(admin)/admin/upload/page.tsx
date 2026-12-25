"use client";

import { useRef, useState } from "react";
import { useAdminFolders } from "@/lib/query/useAdminFolders";
import { usePopularTagLabels } from "@/lib/query/useTags";
import type { PhotoCategory } from "@/lib/api/types";
import { ReviewGrid } from "./ReviewGrid";
import { TagBar } from "./TagBar";
import { useUploadQueue } from "./useUploadQueue";

const SMALL_BUTTON =
  "rounded-full border border-border px-3 py-1 text-xs uppercase tracking-wide hover:bg-background";

export default function UploadPage() {
  const { data: folders } = useAdminFolders();
  const { labels: tagSuggestions } = usePopularTagLabels();
  const queue = useUploadQueue();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [folderId, setFolderId] = useState("");
  const [category, setCategory] = useState<PhotoCategory>("final");
  const [pendingTag, setPendingTag] = useState("");

  const { photos, selected, progress } = queue;
  const uploading = progress !== null;
  const blocker = !folderId
    ? "Choose a folder."
    : pendingTag
      ? `“${pendingTag}” is typed but not added. Add or clear it.`
      : null;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl italic">Upload photos</h1>
        <p className="mt-1 text-sm text-muted">
          Choose files, select thumbnails, click their tags, then upload once.
        </p>
      </div>

      <label className="block">
        <span className="mb-1 block text-xs text-muted">Folder</span>
        <select
          value={folderId}
          onChange={(e) => setFolderId(e.target.value)}
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="">Choose a folder…</option>
          <option value="public">Public Gallery</option>
          {folders?.map((f) => (
            <option key={f.folderId} value={f.folderId}>
              {f.displayName ?? f.folderId}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1 block text-xs text-muted">Category</span>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as PhotoCategory)}
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="final">Final (delivered product)</option>
          <option value="bulk">Bulk (client review)</option>
        </select>
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => {
            queue.addFiles(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="rounded-md border border-border bg-background px-4 py-2 text-sm hover:bg-muted/10 disabled:opacity-50"
        >
          Choose files…
        </button>
        {photos.length > 0 && (
          <>
            <button type="button" onClick={() => queue.setSelected(new Set(photos.map((p) => p.id)))} className={SMALL_BUTTON}>
              Select all
            </button>
            <button type="button" onClick={() => queue.setSelected(new Set())} className={SMALL_BUTTON}>
              Clear selection
            </button>
            <span className="text-xs text-muted">
              {selected.size} of {photos.length} selected
            </span>
          </>
        )}
      </div>

      {photos.length > 0 && (
        <>
          <TagBar
            photos={photos}
            selected={selected}
            suggestions={tagSuggestions}
            onToggle={queue.toggle}
            onPendingChange={setPendingTag}
          />
          <ReviewGrid
            photos={photos}
            selected={selected}
            onSelect={queue.setSelected}
            onRemove={queue.drop}
            disabled={uploading}
          />
          {blocker && <p className="text-sm text-red-500">{blocker}</p>}
          <button
            onClick={() => queue.upload(folderId, category)}
            disabled={uploading || blocker !== null}
            className="rounded-full bg-accent px-6 py-2 text-sm text-white disabled:opacity-50"
          >
            {progress
              ? `Uploading ${progress.current} of ${progress.total}…`
              : `Upload ${photos.length} file${photos.length === 1 ? "" : "s"}`}
          </button>
        </>
      )}

      {queue.uploadedCount > 0 && (
        <p role="status" className="text-sm text-accent">
          Uploaded {queue.uploadedCount} file{queue.uploadedCount === 1 ? "" : "s"}.
        </p>
      )}
    </div>
  );
}
