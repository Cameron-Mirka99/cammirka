import { useState } from "react";
import { TagInput } from "@/components/ui/TagInput";
import { selectWithRange } from "@/lib/upload/tagSelection";
import type { QueuedPhoto } from "./useUploadQueue";

type ReviewGridProps = {
  photos: QueuedPhoto[];
  selected: Set<string>;
  labels: string[];
  onSelect: (selected: Set<string>) => void;
  onRemove: (id: string) => void;
  onTagsChange: (id: string, tags: string[]) => void;
  onPendingChange: (id: string, text: string) => void;
};

type PhotoCardProps = Pick<ReviewGridProps, "labels" | "onRemove" | "onTagsChange" | "onPendingChange"> & {
  photo: QueuedPhoto;
  isSelected: boolean;
  onClick: (shift: boolean) => void;
};

/** One queued file: thumbnail to select it, and its own tag search. */
function PhotoCard({ photo, isSelected, onClick, ...props }: PhotoCardProps) {
  const name = photo.file.name;
  return (
    <li className="relative space-y-1">
      <button
        type="button"
        aria-pressed={isSelected}
        aria-label={name}
        onClick={(e) => onClick(e.shiftKey)}
        className={`block w-full overflow-hidden rounded-md border-2 ${
          isSelected ? "border-accent" : "border-transparent opacity-60"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo.previewUrl} alt="" className="aspect-[3/2] w-full object-cover" />
      </button>
      <button
        type="button"
        onClick={() => props.onRemove(photo.id)}
        aria-label={`Remove ${name}`}
        className="absolute right-1 top-0 rounded-full bg-black/60 px-2 text-sm text-white"
      >
        ×
      </button>
      <p className="truncate text-xs text-muted">{name}</p>
      <TagInput
        label={`Tags for ${name}`}
        value={photo.tags}
        onChange={(tags) => props.onTagsChange(photo.id, tags)}
        onPendingChange={(text) => props.onPendingChange(photo.id, text)}
        suggestions={props.labels}
        placeholder="Search tags…"
      />
      {photo.error && <p className="text-xs text-red-500">{photo.error}</p>}
    </li>
  );
}

/** Queued files. Click selects for bulk tagging; Shift-click selects a range. */
export function ReviewGrid({ photos, selected, onSelect, ...props }: ReviewGridProps) {
  const [anchor, setAnchor] = useState<string | null>(null);

  const click = (id: string, shift: boolean) => {
    const ids = photos.map((p) => p.id);
    onSelect(selectWithRange(ids, selected, id, shift ? anchor : null));
    if (!shift) setAnchor(id);
  };

  return (
    <ul className="grid min-w-0 grid-cols-1 content-start gap-4 sm:grid-cols-2">
      {photos.map((photo) => (
        <PhotoCard
          key={photo.id}
          {...props}
          photo={photo}
          isSelected={selected.has(photo.id)}
          onClick={(shift) => click(photo.id, shift)}
        />
      ))}
    </ul>
  );
}
