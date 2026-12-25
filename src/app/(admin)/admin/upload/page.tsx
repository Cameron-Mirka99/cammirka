"use client";

import { useRef, useState } from "react";
import { useAdminFolders } from "@/lib/query/useAdminFolders";
import { usePopularTagLabels } from "@/lib/query/useTags";
import { buildTagKey } from "@/lib/tagUtils";
import type { PhotoCategory } from "@/lib/api/types";
import { ReviewGrid } from "./ReviewGrid";
import { TagPanel } from "./TagPanel";
import { useRecentTags } from "./useRecentTags";
import { useUploadQueue } from "./useUploadQueue";

const SMALL_BUTTON =
  "rounded-full border border-border px-3 py-1 text-xs uppercase tracking-wide hover:bg-background";

export default function UploadPage() {
  const { data: folders } = useAdminFolders();
  const { labels: popularLabels, counts } = usePopularTagLabels();
  const queue = useUploadQueue();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [folderId, setFolderId] = useState("");
  const [category, setCategory] = useState<PhotoCategory>("final");
  // Typed but not yet added text, by photo id.
  const [pending, setPending] = useState<Record<string, string>>({});
  const { recent, remember } = useRecentTags();

  const { photos, selected, progress } = queue;
  const uploading = progress !== null;
  // Tags created on one photo aren't in the catalog yet; offer them to the rest.
  const known = new Map(popularLabels.map((label) => [buildTagKey(label), label]));
  for (const label of photos.flatMap((p) => p.tags)) {
    if (!known.has(buildTagKey(label))) known.set(buildTagKey(label), label);
  }
  const labels = [...known.values()];
  const pendingTag = photos.map((p) => pending[p.id]).find(Boolean);

  const startUpload = async () => remember(await queue.upload(folderId, category));
  const blocker = !folderId
    ? "Choose a folder."
    : pendingTag
      ? `“${pendingTag}” is typed but not added. Add or clear it.`
      : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl italic">Upload photos</h1>
        <p className="mt-1 text-sm text-muted">
          Use the panel to tag every selected photo at once. Use the box under a
          photo for tags only that photo needs.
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
          {/* inert: no tag edits while the batch is being sent */}
          <div inert={uploading} className="grid gap-4 md:grid-cols-[14rem_minmax(0,1fr)] md:items-start">
            <TagPanel
              photos={photos}
              selected={selected}
              labels={labels}
              counts={counts}
              recent={recent}
              onToggle={queue.toggle}
            />
            <ReviewGrid
              photos={photos}
              selected={selected}
              labels={labels}
              onSelect={queue.setSelected}
              onRemove={queue.drop}
              onTagsChange={queue.setTags}
              onPendingChange={(id, text) => setPending((prev) => ({ ...prev, [id]: text }))}
            />
          </div>
          {blocker && <p className="text-sm text-red-500">{blocker}</p>}
          <button
            onClick={startUpload}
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
