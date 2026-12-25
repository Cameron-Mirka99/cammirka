import type { QueuedPhoto } from "./useUploadQueue";

type ReviewGridProps = {
  photos: QueuedPhoto[];
  selected: Set<string>;
  onSelect: (selected: Set<string>) => void;
  onRemove: (id: string) => void;
  disabled: boolean;
};

/** Thumbnails of the queued files. Click to select; tags show under each. */
export function ReviewGrid({ photos, selected, onSelect, onRemove, disabled }: ReviewGridProps) {
  const toggle = (id: string) => {
    const next = new Set(selected);
    if (!next.delete(id)) next.add(id);
    onSelect(next);
  };

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {photos.map((photo) => (
        <li key={photo.id} className="relative">
          <button
            type="button"
            aria-pressed={selected.has(photo.id)}
            aria-label={photo.file.name}
            onClick={() => toggle(photo.id)}
            className={`block w-full overflow-hidden rounded-md border-2 ${
              selected.has(photo.id) ? "border-accent" : "border-transparent opacity-60"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.previewUrl} alt="" className="aspect-[3/2] w-full object-cover" />
          </button>
          <button
            type="button"
            onClick={() => onRemove(photo.id)}
            disabled={disabled}
            aria-label={`Remove ${photo.file.name}`}
            className="absolute right-1 top-1 rounded-full bg-black/60 px-2 text-sm text-white disabled:hidden"
          >
            ×
          </button>
          <p className="mt-1 truncate text-xs text-muted">{photo.file.name}</p>
          <p className="text-xs">{photo.tags.join(", ") || <span className="text-muted">No tags</span>}</p>
          {photo.error && <p className="text-xs text-red-500">{photo.error}</p>}
        </li>
      ))}
    </ul>
  );
}
